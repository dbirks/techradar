# Talos Linux — storyboard v2

This is a working draft for iteration, not the final slides. It's a five-minute lightning talk for a mixed audience, and it's deliberately overfull: slides are dense, and David talks over them in his own words instead of reading them out. There are no speaker notes. The look copies the VictoriaMetrics deck (see [../victoriametrics/design/README.md](../victoriametrics/design/README.md)) in a warm palette. The clickable first draft is in [slides/index.html](slides/index.html).

Rules carried over from VISUALS.md: all examples are fictional, and commands use placeholders (`NODE_IP`, `CP_IP`, `<schematic-id>`). Nothing comes from the home cluster.

Navigation: → / space / click advances one reveal step, ← goes back. **P** cycles the palette. Clicking the title subtitle cycles the subtitle options.

**Options to riff on.** Wherever a line says *Options*, the first one is in the draft and the rest are swaps.

---

### 01 — Title (10s)

On slide:
- Kicker: TECH RADAR 2026 · TRIAL
- **Talos Linux**
- Box: subtitle + "Lightning talk · 5 min"
- *Options for the subtitle:* Kubernetes as an appliance · The OS that only runs Kubernetes · Your nodes, as YAML · Delete SSH · Kubernetes all the way down
- No verdict yet. ADOPT is revealed on slide 13.

Motion: a small isometric rack of three node slabs, with container cubes landing on the top one.

### 02 — One API, many machines (20s)

On slide:
- Heading: **One API to run containers across many machines**
- *Options:* One API, many machines · A computer made of computers · Stop picking servers

Motion, in click reveals:
1. Five node slabs sit on the dot floor, with the Kubernetes API block raised above them.
2. A laptop appears, and current pulses along its wire to the API.
3. Pulses run from the API down to every node.
4. Container cubes pop onto the nodes, each node with a different mix.

### 03 — Declare it, and controllers make it so (40s · hero)

On slide:
- Heading: **You declare what you want. Kubernetes makes it so, and keeps it so.**
- Left: a short Deployment YAML (`replicas: 3`)
- Box: "Controllers each watch one kind of object, compare desired to actual, and write the next object back to the API. Nobody calls anybody directly."

Motion, in click reveals. Every write goes through the API, and etcd sits behind it:
1. The YAML folds into an envelope → API server → stored in etcd.
2. The **Deployment controller** sees the Deployment → writes a **ReplicaSet**.
3. The **ReplicaSet controller** sees the ReplicaSet → writes **3 Pod objects** (dashed outlines, no node yet).
4. The **scheduler** sees the unassigned Pods → picks a node for each (filters, then scores) → writes the binding.
5. The **kubelet** on each chosen node sees its Pod → containerd via CRI → pulls the image → the containers run (solid).
6. Status flows back: desired 3 / ready 3. Then delete one pod and a replacement appears with a new identity.

Answer to "do the nodes say yes?": no. The **scheduler** decides where a pod goes, then the **kubelet** on that node makes it real.

### 04 — Why go that complex? (25s)

On slide:
- Heading: **Why not just SSH and Docker Compose?**
- A pipeline: repo + Dockerfile → GitHub Actions → registry (ghcr.io) → `ssh vm` + `docker compose up -d`

Click reveals on the right, in a box titled "But what if you need…":
- 2+ copies of the app, and a rolling deploy with no downtime?
- a second app on the same box?
- the box dies at 3 a.m.?
- a second box?
- secrets that aren't in a `.env` on disk?
- TLS and routing for every app?

### 05 — Compose → Kubernetes, line for line (35s)

On slide:
- Heading: **Everything in your Compose file has a Kubernetes object**
- A mapping table. Each click highlights one row, and its object's YAML expands in the side panel (that's the collapsible):
  - `image:` + `deploy.replicas:` → **Deployment**
  - service name → container DNS → **Service** (stable name + virtual IP)
  - `VIRTUAL_HOST=` (nginx-proxy) → **Ingress** / Gateway API
  - `environment:` / `.env` → **ConfigMap** / **Secret**
  - `volumes:` → **PersistentVolumeClaim**
  - `restart: unless-stopped` → built in: kubelet restarts, controllers replace
- Footnote: the community ingress-nginx controller was retired in March 2026. Ingress still exists, but Gateway API is the newer path.

### 06 — Great for apps. Now look at the nodes. (30s)

On slide:
- Heading: **Great for app developers. Now be the person running the nodes.**
- *Options:* Who runs the machines? · Kubernetes still needs Linux · The bill comes due at the node
- Three columns that reveal one per click, for a kubeadm cluster on Ubuntu:
  - **Build a node:** install and harden the OS · swap off · `overlay` + `br_netfilter` + sysctls · containerd with the systemd cgroup driver · kubelet, kubeadm, kubectl + `apt-mark hold` · GPU: driver + DKMS + container toolkit
  - **Join it:** `kubeadm init` / `join` + tokens · install the CNI (Flannel, Cilium…) · certificates · SSH keys
  - **Upgrade it:** unhold → kubeadm → `upgrade plan/apply` → drain → kubelet + containerd *in lockstep* → kernel → rebuild the GPU driver → uncordon
- Footer, revealed last: **× every node. Forever. And each one drifts a little.**

### 07 — Talos Linux (25s, dense)

On slide:
- Heading: **Talos Linux: an OS whose only job is running Kubernetes**
- *Options:* Delete everything that isn't Kubernetes · Linux, minus the parts you SSH into · The node is an appliance
- Struck through: SSH · shell · package manager · systemd · coreutils · user accounts · cron
- What's left: a read-only SquashFS root · PID 1 is `machined` (Go) · a fixed set of services (apid, trustd, containerd, kubelet, etcd on control-plane nodes, udevd) · an mTLS gRPC API on port 50000 · machine config as YAML · MPL-2.0 · runs on bare metal, VMs, cloud and SBCs
- Figure: one isometric node slab with a thin Talos layer.

### 08 — talosctl replaces SSH (20s)

On slide: a two-column table, Ubuntu habit → Talos:
- `ssh` → `talosctl -n NODE_IP`
- `journalctl -u kubelet` → `logs kubelet`
- `dmesg` → `dmesg`
- `top` → `dashboard`
- `ps` → `processes`
- `systemctl status` → `services`
- `cat /proc/…` → `read /proc/…`
- `vim /etc/…` → edit YAML + `apply-config`
- `apt install` → Image Factory
- need a shell? → `kubectl debug node/…`

Banner: **This replaces SSH. Debugging still works, through the API.**

### 09 — Each machine is a YAML file (20s)

On slide:
- An excerpt of `worker.yaml`: type, install disk, install image, control-plane endpoint
- Commands: `gen config` → `apply-config` → `bootstrap` (once)
- A callout arrow on `install.image`: **where does this image come from? →**

### 10 — Image Factory → 🖥 LIVE (15s + ~40s in the browser)

On slide:
- Heading: **Image Factory: an installer built on the fly**
- Flow: pick version + architecture + extensions → schematic ID (a hash of your choices) → ISO · installer image · PXE · cloud images
- Extension chips: nvidia-open-gpu-kernel-modules · nonfree-kmod-nvidia · nvidia-container-toolkit · amdgpu · tailscale · zfs · btrfs · iscsi-tools · gvisor · qemu-guest-agent
- Box: Host-level things live in the image. Everything else, including **Cilium**, runs as pods.
- Big **factory.talos.dev**, then switch to the browser: Bare metal → v1.14 → amd64 → tick the NVIDIA extensions → get the ID and links.

### 11 — Upgrades (25s)

On slide:
- `talosctl upgrade -n NODE_IP --image factory.talos.dev/metal-installer/<schematic-id>:v1.14.7`
- Figure: A/B image slabs. B lights up, and if it fails to boot, the node rolls back to A.
- Strip: cordon + drain → write image B → reboot → healthy? uncordon : roll back
- `talosctl upgrade-k8s --to 1.37.x` is a **separate**, cluster-wide step
- Box: **No lockstep dance.** Kernel, containerd, kubelet and GPU driver ship as one tested image.

### 12 — Who it's for (25s)

On slide, in two columns:
- **Great fit:** homelab · that rack of old hardware at work · GPU boxes · mixed fleets (mini PC + GPU tower + VM + Pi) · edge sites · skipping the managed control-plane fee (EKS ≈ $73/month per cluster, ≈ $438 on extended support)
- **Maybe not:** you're happy on managed Kubernetes
- Strip, "How much managed Kubernetes does for you": GKE (most) → AKS → EKS (least, but catching up with Auto Mode). David's take: Talos makes the most sense on EC2 or bare metal.
- Footnote: on AWS, Talos works with the VPC CNI (set the CNI to `none`, then Helm-install `aws-vpc-cni`). Bottlerocket is AWS's own take on the same idea.

### 13 — Verdict (15s)

On slide:
- Thoughtworks: **TRIAL**
- (click) Me: **ADOPT** (the accent colour, used here for the first time at this size)
- *Options for a closing line:* Kubernetes lets you describe your apps; Talos lets you describe the machines · Stop SSHing into your nodes · Your nodes are cattle now
- Link: dbirks.github.io/techradar

## Palette options (press P)

| Name | Background | Figures | Accent ("the thing that just happened") |
|---|---|---|---|
| Clay & ink | warm black `#14100D` | clay `#E7B79F` / `#C9805F` / `#9A5940` | sage `#A9C7A0` |
| Clay & sage | green-black `#0F1310` | sage `#CFDCC8` / `#9FB596` / `#728A6A` | clay `#E08A62` |
| Ink & red | black `#0C0A0A` | bone `#ECE4DA` / `#C7BDB0` / `#958B80` | red `#F0473A` |
| Bone & ember | charcoal `#161412` | sand `#E9DCC8` / `#C9B79C` / `#9C8A71` | ember `#F08A3C` |

## Open questions

- Pick a palette and subtitle.
- Slide 5 is the densest. Keep all six rows, or trim to four?
- Is the live browser demo (slide 10) in or out? A recorded clip is the fallback.
- Should slide 3's step 6 (delete a pod, a replacement appears) stay, or be cut for time?
- Next: 3D versions of slides 1, 2, 3 and 11 using the `vmrender.js` approach.
