# Talos Linux — working research notes

Updated: 2026-12-03. Working material, not finished slides or an independent adoption verdict. Audience: mixed software/infrastructure engineers, some unfamiliar with Kubernetes. All examples fictional; no home-cluster addresses, topology, credentials, manifests, or other configuration values. Personal anecdote only: repurposed an idle laptop as a worker.

## Contents

- [Lightning talk](#lightning-talk)
- [Kubernetes mental model](#kubernetes-mental-model)
- [Networking](#networking)
- [Talos architecture](#talos-architecture)
- [Joining a node](#joining-a-node)
- [Day-two operations](#day-two-operations)
- [Trade-offs](#trade-offs)
- [Radar and commercial ecosystem](#radar-and-commercial-ecosystem)
- [References and follow-up](#references-and-follow-up)

## Lightning talk

Thesis: Kubernetes makes applications declarative; Talos brings that philosophy down to the operating system. Two APIs, two responsibilities. Not every machine lifecycle operation is declarative or automatically reconciled across a fleet.

| Time | Beat | What to convey |
|---|---|---|
| 0:00–0:35 | Containers to clusters | Next.js packaged as an OCI image. Rather than choosing a host, ask one logical Kubernetes API to run it. |
| 0:35–1:25 | Declare, reconcile, schedule | Two replicas requested; Deployment -> ReplicaSet -> Pods; scheduler selects nodes; kubelets start containers. Objects are not processes. |
| 1:25–2:00 | Reconciliation beyond startup | Brief HTTP routing example; controllers turn a rule into network behavior. |
| 2:00–3:00 | Meet Talos | Kubernetes needs Linux machines. Talos is a purpose-built immutable OS; no SSH, shell, package manager or systemd; manage via API. |
| 3:00–3:55 | Add an old laptop | Boot, supply existing-cluster worker config, Ready node, new schedulable capacity. Show a replacement pod after a node fails, with a time jump. |
| 3:55–4:35 | Day two | talosctl for machines; kubectl for workloads. Image-based per-node OS upgrade; separate Kubernetes upgrade. |
| 4:35–5:00 | Verdict | Trial. Attractive for dedicated repeatable hosts; different diagnostics, hardware constraints, ownership of lifecycle. |

Budget ~550–650 spoken words. Rehearse to 4:45. If over time, cut Ingress down to one sentence rather than cut Talos. Opening alternative: “I had a laptop sitting idle. I turned it into capacity for my applications.” Closing: “Kubernetes lets me describe my applications; Talos lets me describe the machines they run on.” Personal experience: machines generally chug along; avoid presenting that as a measured universal productivity claim.

## Kubernetes mental model

Kubernetes orchestrates containerized workloads across machines, not just Docker containers. Docker can build OCI images; Docker Engine is not required on nodes. A logical API endpoint fronts kube-apiserver(s). Control plane includes API server, etcd (persistent cluster state), scheduler and controller manager; optional cloud controller manager. Nodes host kubelet, container runtime and networking components, and may also run control-plane components.

Illustrative Next.js manifest (fictional image, not a runnable demo):
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example.com/web:1.0
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
```

1. kubectl apply submits desired state to API server; authentication, authorization, admission and validation occur; API server persists the object in etcd.
2. Deployment controller observes Deployment via API and creates/adjusts ReplicaSet. ReplicaSet controller observes ReplicaSet and creates Pod objects. Controllers use list/watch, caches, work queues and retries; not a synchronous function chain. Controllers never need direct etcd access.
3. Scheduler watches unassigned Pods, filters and scores nodes (requests vs allocatable resources, taints/tolerations, affinity, volumes etc.) and binds Pod to a node via API. Nodes report status/capacity; they do not volunteer or bid. Without explicit placement constraints, replicas need not land on different machines.
4. Kubelet observes assigned Pod specs and drives container lifecycle through CRI. containerd typically invokes an OCI runtime such as runc; Linux namespaces/cgroups isolate and constrain processes. CNI handles Pod networking; CSI may provide storage.
5. Kubelet reports status/readiness. Controllers continue reconciling asynchronously. API acceptance is not proof of successful startup. A Pod can contain multiple containers.

Desired vs actual: spec is intent, status is observation. Controller loops compare and act repeatedly. Kubelet restarts failed containers according to restartPolicy; ReplicaSet replaces deleted/evicted Pods. Node failure: missed heartbeats/leases lead to NotReady/Unknown and eviction after applicable tolerations (often 300s for unreachable/not-ready), then replacement if resources/placement permit. Not live migration: new Pod identity and IP, possible interruption; storage/replicas/readiness/quorum matter. New Ready node expands capacity, but existing healthy Pods do not automatically rebalance; new Pods or replacements may land there. Descheduler or deliberate rollout can redistribute.

## Networking

Service selector app:web, port 80 -> targetPort 3000 defines stable logical endpoint and ClusterIP. EndpointSlice controller tracks matching backend addresses/readiness. CoreDNS watches Kubernetes API and answers service DNS (web.<namespace>.svc.cluster.local for default domain); no per-Service manual DNS config rewrite. kube-proxy (iptables/nftables/IPVS depending on release/config) or alternative dataplane such as Cilium eBPF realizes packet forwarding. NetworkPolicy is separate and needs CNI enforcement. Service alone does not mean public internet access.

Ingress host/path rule refers to Service. Installed ingress controller observes Ingress, Service, EndpointSlices, TLS secrets and programs HTTP routing. Historically community ingress-nginx generated NGINX configuration; implementation-specific. Some proxies target Pod IPs directly, so Service is not always a physical hop. External address, DNS and TLS may require separate provisioning. No “IngressSlice”; EndpointSlice is correct. Kubernetes community ingress-nginx retired March 24, 2026 (not every NGINX-based product). Ingress API remains; Gateway API is newer (GatewayClass, Gateway, HTTPRoute). Use generic ingress controller or a verified supported implementation.

Main slide: rule card -> controller -> proxy config/forwarding -> request reaches app. Optional backup: separate control-plane changes from data-plane traffic; never depict Ingress creating Service, Deployment or firewall rules by itself.

## Talos architecture

Talos is a Linux distribution, not a Kubernetes fork, hypervisor-only system, container runtime or scheduler. Linux kernel plus minimal userspace, system services, kubelet and containerd; custom Go-based init/system management instead of systemd. No traditional host interactive shell, SSH daemon or package manager. Avoid “one binary total” or “no Linux userspace”: machined/system management, API services, containerd, kubelet, Linux kernel, libraries and supporting userspace/processes exist. Talos has a controller runtime/resource model for reconciling machine state. Kubernetes control plane runs on control-plane nodes; not every machine runs every component.

Immutable/read-only OS image, not all storage read-only; machine state, workloads, etcd etc. persist where required. Image Factory and system extensions provide supported customization for drivers, kernel modules, firmware and tools; no apt install. Application containers can include shells and normal Linux userland. Reduced surface and drift are design goals, not immunity to attack; API credentials, privileged workloads, patching and recovery matter.

Two management planes:
- kubectl -> Kubernetes API: Deployments, Pods, Services, workload logs.
- talosctl -> Talos API: machine config, disks, services, system logs, upgrades, reboot. Authenticated mTLS after configuration; limited maintenance-mode API before setup. Control-plane endpoints can proxy requests to target nodes; endpoint and node flags differ. No real addresses in examples.
- Machine config includes role, installation disk, networking, trust, kubelet/cluster settings. Some changes require reboot or explicit lifecycle operations. Talos alone does not automatically poll Git. GitOps machine tooling can render/apply configs; Flux/Argo CD reconcile Kubernetes workloads separately.

Version snapshot Dec 3, 2026: latest stable found v1.14.7 (Nov 24), prerelease v1.15.0-beta.1 (Nov 26). Stable release notes report Linux 6.18.65, Go 1.26.11 and Kubernetes images v1.37.1; don't mistake bundled images for every supported version. See upstream support matrix. Talos originated as Kubernetes-only; new edge standalone containers and native VM capabilities announced September 2026. Hypervisor beta announced Nov 19; not GA as verified here. Keep this in backup notes.

## Joining a node

Existing healthy cluster: choose supported architecture/hardware and compatible Talos image (Image Factory if extensions needed); boot installation media; identify unconfigured machine and intended install disk. Apply worker config derived from EXISTING cluster trust/secrets/API endpoint, with suitable node-specific network/storage settings. Kubelet authenticates/registers, networking becomes ready; confirm Ready and allocatable resources. Never regenerate unrelated cluster credentials or bootstrap etcd when adding an existing cluster worker. Laptop hardware may require wired NIC/firmware, compatible disks, power/suspend planning; no guarantee Wi-Fi works.

Commands are illustrative; verify version-specific syntax on disposable hardware. Apply-config can install to disk and destroy data; verify disk and backups.

```sh
# NEW_NODE_IP and NODE_IP are placeholders, not real addresses.
talosctl --nodes NEW_NODE_IP get disks --insecure
talosctl --nodes NEW_NODE_IP apply-config --insecure --file worker.yaml
# After enrollment, authenticated:
talosctl --nodes NEW_NODE_IP version
kubectl get nodes -o wide
kubectl get pods -A -o wide
```

Initial cluster only: generate configs (talosctl gen config), apply configs, bootstrap etcd once on one control-plane node, retrieve kubeconfig. Do not repeat bootstrap when joining workers. Never display generated config contents with secrets.

Narrative: laptop becomes capacity when Ready; new workload or replacement Pod can land there. If single control plane or local-only storage, recovery may be limited. Existing replicas do not migrate simply because a new node appeared.

## Day-two operations

```sh
talosctl --nodes NODE_IP services
talosctl --nodes NODE_IP logs kubelet
talosctl --nodes NODE_IP dmesg
talosctl --nodes NODE_IP get members
talosctl --nodes NODE_IP apply-config --file worker.yaml
kubectl get nodes
kubectl logs deployment/web
```

Other diagnostics: talosctl health, get resources, support bundles. Avoid displaying machineconfig output, which can contain secrets. No host SSH; use structured remote API, workload/ephemeral container debugging under appropriate authorization. Offline recovery matters.

OS upgrade is per selected node, not automatic fleet cascade:
```sh
talosctl --nodes NODE_IP upgrade --image INSTALLER_IMAGE
```
Use official installer image matching desired version/platform/schematic and extension set. Plan backups, supported upgrade path, quorum, capacity, disruption budgets, local storage, drain behavior and maintenance. Verify health between nodes; sequential control-plane upgrades then workers as appropriate. Image-based rollback exists but does not roll back all persistent data or Kubernetes schemas. No blanket zero-downtime claim. Omni or automation can orchestrate across fleet.

Kubernetes separately:
```sh
talosctl --nodes CONTROL_PLANE_IP upgrade-k8s --to KUBERNETES_VERSION
```
Upgrade-k8s coordinates Kubernetes component changes across the cluster; unlike normal per-node Talos OS upgrade. Verify supported skew/version and add-ons, etcd backups and health. Commands are illustrative, not tested against live cluster.

## Trade-offs

Benefits: reproducible dedicated hosts; fewer ad hoc modifications; reduced host surface; image lifecycle; remote structured diagnostics; bare-metal/edge and heterogeneous hardware use. Limits: different troubleshooting model, constrained host customization and driver compatibility, network/credential dependence, self-managed cluster lifecycle, stateful recovery. Managed Kubernetes may be a better fit if team doesn't want to own infrastructure. Alternatives: Ubuntu/Debian + kubeadm/automation; Flatcar, Bottlerocket, Fedora CoreOS (different container OS models); k3s is a Kubernetes distribution, not an OS. Don't confuse categories.

## Radar and commercial ecosystem

Thoughtworks Trial, Volume 35 (Nov 4, 2026). Their blip describes bare-metal AI cloud experience and straightforward provisioning; Trial is not universal Adopt. See https://www.thoughtworks.com/en-us/radar/platforms/talos-linux.

Dec 3 pricing snapshot (vendor page; minimum commitments and terms apply):
- Community Talos Linux MPL-2.0, free, unlimited nodes and clusters; does not require Omni.
- Omni central cluster/fleet enrollment and lifecycle; Hobby free up to 10 nodes/2 users; Startup $25/node/month up to 50 nodes. Omni code is BuSL, production requires license. Self-hosted/on-prem available under applicable terms; do not assume Hobby includes unrestricted self-hosted commercial use.
- Talos Enterprise Linux $25/physical core/year including Omni, security/compliance builds, CVE SLAs and support; minimum commitments apply.
- Talos Director $50/core/year and Director Plus $100/core/year for virtualization/private cloud management; six-month trial advertised; GA planned Jan 2027. Talos Hypervisor itself is open source, beta, with GA planned Dec 2026, not verified as shipped. Talos Cupar for AI lifecycle is also announced. Not core to talk.
- Yardi acquired Sidero Labs in July 2026 per Yardi Oct announcement; public acquisition announcement Sep 14. Vendor promises Talos remains MPL-2.0 and free. Do not infer future ownership/pricing guarantees. 

## References and follow-up

Primary references (version selector where needed):
- https://www.thoughtworks.com/en-us/radar/platforms/talos-linux
- https://www.talos.dev/
- https://docs.siderolabs.com/talos/
- https://github.com/siderolabs/talos/releases
- https://github.com/siderolabs/talos/releases/tag/v1.14.7
- https://factory.talos.dev/
- https://kubernetes.io/docs/concepts/overview/components/
- https://kubernetes.io/docs/concepts/architecture/controller/
- https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/
- https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
- https://kubernetes.io/docs/concepts/architecture/nodes/
- https://kubernetes.io/docs/concepts/services-networking/service/
- https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/
- https://kubernetes.io/docs/concepts/services-networking/ingress/
- https://kubernetes.io/docs/concepts/services-networking/network-policies/
- https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/
- https://kubernetes.io/blog/2026/04/22/kubernetes-v1-36-release/
- https://gateway-api.sigs.k8s.io/
- https://www.siderolabs.com/pricing
- https://www.siderolabs.com/faq
- https://github.com/siderolabs/omni
- https://docs.siderolabs.com/omni/
- https://www.siderolabs.com/blog/sidero-labs-joins-yardi
- https://www.yardi.com/news/press-releases/sidero-labs-launches-talos-enterprise-linux/
- https://www.yardi.com/news/press-releases/sidero-labs-opens-talos-hypervisor-beta-free-six-month-trial-talos-director/
- https://www.yardi.com/talos-linux-native-hypervisor-edge-container-support/
- https://www.yardi.com/news/press-releases/sidero-labs-launches-talos-linux-ai-talos-cupar-sovereign-ai-private-infrastructure/

Recheck latest versions, commercial terms, support matrix, and CLI commands before slides; no live demo required. Detailed API mechanics draw on standard Kubernetes concepts; release-specific Talos commands not executed. See VISUALS.md for design guidance.
