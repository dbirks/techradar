# Talos Linux — storyboard v3

This storyboard matches [slides/index.html](slides/index.html). It is a five-minute lightning talk for a mixed audience, with dense slides. David talks over them and does not read them out. There are no speaker notes.

The look comes from the VictoriaMetrics deck: IBM Plex Mono, boxes with 3 px borders, and live 3D figures (drag to rotate) drawn with ink outlines on a dot floor. `talosrender.js` is a copy of `vmrender.js` that adds a palette option and the `rack` and `talosnode` scenes. The palette is clay and ink with a sage accent. Press **P** to try the other palettes.

Writing style: about 60–70% of the way to ASD-STE100 Simplified Technical English. That means short sentences, active voice and plain verbs, while keeping the technical terms. All examples are fictional, and commands use placeholders such as `NODE_IP`, `CP_IP` and `<schematic-id>`.

Navigation: → / Space / a click advances one step, and ← goes back. The dots at the bottom right show the steps on a slide. Clicking the subtitle on the title slide cycles the subtitle options.

| # | Slide | Steps | Figure |
|---|---|---|---|
| 1 | Title: Talos Linux · *Kubernetes as an appliance* · Thoughtworks Radar: Trial · 5 min | – | 3D rack of nodes; containers drop on top |
| 2 | One API runs containers on many machines | – | 3D, left to right: laptop → Kubernetes API → 4 nodes, with packets on rails |
| 3 | You declare what you want. Kubernetes makes it so and keeps it so. | 7 | Deployment YAML → API server; each controller lights up as it writes the next object; one pod is deleted and replaced |
| 4 | Why not SSH and Docker Compose? | 6 | Pipeline (repo → Actions → registry → one server) and six "what if you need" questions; the last step: "Kubernetes is that orchestrator" |
| 5 | Each part of a Compose file has a Kubernetes object | 6 | Compose file on the left (the lines in use are lit, the rest are dimmed) · step list in the middle · Kubernetes YAML on the right. The Ingress step also shows the nginx config the controller writes |
| 6 | From the ops side | 4 | Build it / Join it / Upgrade it for a kubeadm node; "Do this on every node. Config drifts easily." |
| 7 | Talos Linux: an OS whose only job is running Kubernetes | – | Struck-out list, "What is left" box, 3D node: hardware · Talos · kubelet + containerd · pods |
| 8 | talosctl instead of SSH | – | Ubuntu habit → talosctl table; "You can still debug. You do it through the API." |
| 9 | Each machine is a YAML file | – | worker.yaml excerpt and the gen config / apply-config / bootstrap commands |
| 10 | An installation image, built on the fly | – | You select → schematic ID → you get; extension chips; factory.talos.dev (David switches to the browser) |
| 11 | Upgrades: point to a new image | 3 | cordon → drain → write image → reboot → health check → uncordon, all done by `talosctl upgrade`; upgrade-k8s is a separate step; "No lockstep dance" |
| 12 | Who it's for | – | Good fit / maybe not; EKS control plane fee; GKE → AKS → EKS scale |
| 13 | Verdict | 1 | HOLD / ASSESS / TRIAL / ADOPT bar. Thoughtworks: Trial, then Me: Adopt; closing line; dbirks.github.io/techradar/2026/talos/ |

## Facts checked for this version (2026-12-04)

- `talosctl upgrade` cordons and drains the node itself (`--drain` is on by default), then uncordons it after the health check. If the new image does not boot, the node boots the old one again.
- The subcommand is `talosctl service`, not `services`. `logs`, `dmesg`, `dashboard`, `processes`, `read`, `apply-config`, `gen config`, `bootstrap`, `kubeconfig`, `upgrade` and `upgrade-k8s` all exist.
- The Ubuntu package is `nvidia-driver-580` (Ubuntu 24.04, restricted repository).
- The factory extension is `siderolabs/amdgpu`.

## Options to choose from

- **Subtitle:** Kubernetes as an appliance · The OS that only runs Kubernetes · Your nodes, as YAML · Delete SSH · Kubernetes all the way down
- **Slide 6 footer:** Do this on every node. Config drifts easily. · Multiply this by every node. · Now do it 40 more times. · Every node, every upgrade, by hand.
- **Slide 8 banner:** You can still debug. You do it through the API. · Debugging still works, through the API. · No shell, but you can still debug.
- **Closing line:** Kubernetes lets you describe your apps. Talos lets you describe the machines. · Stop SSHing into your nodes. · Your nodes are cattle now.
