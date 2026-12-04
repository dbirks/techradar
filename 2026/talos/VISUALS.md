# Talos — visual and animation handoff

Working direction, not a slide deck. Create a five-minute technical explanation, not a product commercial. Prefer presenter-controlled reveals, a shared isometric pixel/voxel vocabulary with readable flat typography, simple neutral backgrounds, restrained depth, high contrast. No screenshots or details from personal infrastructure, real addresses, names, tokens, endpoints, configuration dumps. All nodes and routes fictional. No choice of slide framework yet; follow repository PUBLISHING.md when slides are requested. Research-only folder intentionally unpublished.

## Visual grammar

- Node: physical server slab, tiny status light, visible capacity slots; laptop recognizable but same scale/metaphor.
- Pod: blue voxel containing one or more container blocks. Use a distinct outlined card for API Pod objects; runtime blocks solid. Do not conflate object with process.
- API desired state: document/card; controller: looping arrows or small gear; etcd: persistent state stack behind API. All controller/scheduler writes return via API, not directly to etcd.
- Dashed paths = observation/management, solid arrows = actual traffic; label these and avoid relying on color alone.
- Talos layer warm amber; conventional OS neutral gray; Kubernetes layer blue. Consistent camera and layout; use depth to distinguish stack, not obscure labels.
- Green Ready and a contrasting fault icon plus text; no excessive motion, decorative particles, or spinning 3D. 16:9, large labels, accessible contrast, reduced-motion static fallback and pause/step behavior.

## Main storyboards

### 1 — Container -> cluster (35s)
One app/OCI image pushed to registry, three machine slabs. Developer initially points at one host; zoom out to a logical Kubernetes API above a pool. Label “Run two copies of my app.” Avoid implying API server pulls images or serves app traffic.

### 2 — Declare -> reconcile -> schedule (50s, hero animation)
Use 5–7 presenter-clickable beats; total animation ~15–20s spread over narration.
1. YAML card with image and replicas: 2 appears; enters API server. etcd persistence pulse.
2. Deployment controller notices state; ReplicaSet card appears via API.
3. ReplicaSet controller creates two unscheduled Pod cards. Requested vs observed count 2 vs 0.
4. Scheduler highlights eligible nodes, chooses placements based on requests and constraints. Binding updates Pod cards, not actual physical transport. Illustrative different nodes; say scheduling may colocate.
5. Kubelets observe assignments. Small local inset kubelet -> CRI/containerd -> runtime; image pulled from registry as needed.
6. Solid runtime voxels materialize on nodes; readiness feedback returns; desired 2 / ready 2. Keep controllers alive with subtle reconciliation pulses.
7. Optional loop: remove a Pod; replacement gets a new card and runtime voxel. Not migration.
Narration: “No central process issues all these commands in order. Independent components observe and update API state until reality catches up.” Simplified diagram should not imply controller directly commands scheduler or kubelet.

### 3 — Networking reconciliation (35s)
Three preexisting object cards: Deployment, Service, Ingress/HTTP routing rule. Add routing rule, observe controller programming proxy. Optional quick reveal EndpointSlices list current Pod IPs (use names A/B or documentation-only addresses if needed); DNS label stable service name. Solid request packet traverses proxy toward one backend. Dashed control arrows distinct. Label Service logical mapping; proxy may use endpoint IPs directly, not always ClusterIP hop. No claim Ingress creates all other objects, firewall or external DNS. Generic proxy; community ingress-nginx retired March 2026. If time short cut to one animated routing rule and one sentence.

### 4 — Talos reveal (60s)
Retain same machines from previous slide. Exploded conceptual stack: hardware -> Linux kernel -> OS userspace/system services -> container runtime + Kubernetes components -> workloads. Conventional host shows package manager, SSH, systemd and individually changed config. Fade those out; replace with Talos OS layer and machine-config card entering Talos management API. Same apps and Kubernetes API remain. Two clear paths:
kubectl -> Kubernetes API -> workload state
talosctl -> Talos API -> machine state
Show read-only OS image and separate writable state region, not an entirely read-only machine. Do not say literally one binary or zero userspace; no SSH, traditional shell, package manager or systemd on host.

### 5 — Laptop joins / node failure (55s)
Fictional laptop enters existing scene, status “booting / maintenance”; generic config card arrives; state “configured”; kubelet registration at Kubernetes API; “Ready” and new capacity slots. A NEW requested replica lands there (not automatic redistribution). Optional separate failure beat: node goes dim; elapsed-time cue; original Pod marked unavailable; a new Pod appears on an eligible node, with new identity. No physical Pod teleport, no live migration or instant recovery. Explain storage/control-plane constraints in narration only. Personal anecdote without details.

### 6 — Day-two OS lifecycle (40s)
Two side-by-side terminals or simplified command cards: talosctl logs/services versus kubectl get pods. Show current OS image A -> staged image B -> reboot -> Ready; other healthy nodes stay in place. One node at a time, verify between nodes. Distinct Kubernetes upgrade command, not same operation. Never imply OS command automatically cascades or guarantees availability. Use literal placeholders NODE_IP and INSTALLER_IMAGE; no actual addresses. Keep commands readable (no scrolling walls of logs).

### 7 — Radar / close (25s)
Single sentence: Kubernetes manages desired application state; Talos manages the machines underneath. Trial, Volume 35 (Nov 2026); presenter personal verdict separate. Two concise benefits (repeatability, minimal host surface) and one trade-off (different debugging and lifecycle ownership). Free open-source OS, Omni optional. Pricing, acquisition and virtualization in backup notes.

## Implementation and QA

When slide phase is authorized, design agent can choose static-output technology; prefer deterministic code-driven animations using SVG/CSS or a lightweight 3D renderer with step controls, rather than rendering long text into generated imagery. Use image generation only for specific artwork if needed. Provide manual next/previous, pause and reduced-motion; narration timing should not depend on animation autoplay or network. Static export should preserve each beat's key state. Test at 1280x720 and 1920x1080, projector contrast, no tiny text, build under nested Pages base path per PUBLISHING.md. Avoid live demos and actual cluster connections. For each animated scene ask: what state changed, who changed it, how does that teach the mechanism? If motion doesn't answer, remove it.
