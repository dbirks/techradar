# Post-quantum cryptography — draft storyboard v1

Five-minute lightning talk for a mixed audience. Draft, not a deck that exists yet. Follow the Talos/VictoriaMetrics style: IBM Plex Mono, ink outlines, 3 px boxes, dot floor, short active sentences. No speaker notes required in the finished deck. Use technical terms where they carry meaning. All examples fictional.

Visual direction: midnight blue / ink with pale cyan for hybrid KEX and warm amber for classical authentication. Use color plus text labels, not color alone. Animation should clarify protocol stages rather than imply that cryptography is physically transported as a key. A simple diagram is better than decorative 3D if the extra depth obscures the handshake.

| # | Slide | Steps | Figure / on-screen content |
|---|---|---|---|
| 1 | Post-quantum cryptography | – | Winter 2026 · Tech Radar · Thoughtworks: Adopt · 5 min. Subtitle: “Change how we establish trust.” Two linked mechanisms (KEX and signature), one encrypted channel. |
| 2 | Why now? | 3 | Nov 4 Radar Adopt → Dec 2 NSA → Dec 5 joint statement. Harvest-now-decrypt-later archive. Footer: “Exact weaknesses not disclosed.” |
| 3 | Encryption has three jobs | 3 | Establish a secret (ML-KEM), prove identity (ML-DSA), encrypt bytes (AES/ChaCha20). Highlight each job in sequence. |
| 4 | Your browser already offers it | 3 | ClientHello with X25519MLKEM768 → ServerHello selecting it → certificate proof → encrypted HTTP. Certificate remains amber if classical. |
| 5 | TLS 1.3 is not enough | 2 | Compare TLS 1.3 + X25519 with TLS 1.3 + X25519MLKEM768. Identical symmetric cipher. Then show Chrome's March 15, 2027 P-256 CA deadline as a separate authentication issue. |
| 6 | Your SSH key is not your session key | 3 | Laptop ↔ SSH server. KEX, host key, user key. Show the actual algorithm names in a small terminal panel. |
| 7 | Upgrade OpenSSH. Then rotate keys. | 2 | 9.9 supports ML-KEM → 10.0 prefers it → 10.6 supports hybrid authentication. Terminal shows ssh -Q kex, ssh -v, ssh-keygen -t mldsa44-ed25519. |
| 8 | Every hop needs its own check | 3 | Browser → CDN → origin/ingress → app → database. Separate TLS handshakes, one by one. |
| 9 | What else do we sign? | 2 | JWT, Git releases, container images, certificates, firmware. ML-DSA and trust anchors. |
| 10 | What developers can do this week | 4 | Upgrade · Verify · Rotate · Enforce. Thoughtworks: Adopt. Proposed takeaway: adopt hybrid KEX now, accelerate PQ identity migration. |

## Example slide text

Slide 3:
- Establish a secret. ML-KEM + X25519.
- Prove identity. ML-DSA + classical signature (where supported).
- Encrypt data. AES-GCM or ChaCha20-Poly1305.
- “ML-KEM does not encrypt the HTTP body.”

Slide 6:
- KEX: mlkem768x25519-sha256
- Host key: ssh-ed25519
- User key: ssh-ed25519
- “One handshake, three distinct jobs. A modern KEX does not replace your identity keys.”

Slide 7:
- ssh -V
- ssh -Q kex
- ssh -v user@server.example.com
- ssh-keygen -t mldsa44-ed25519
- “Both ends must support the algorithm. Verify the actual connection.”

Slide 10:
- Update browsers, runtimes, proxies and OpenSSH.
- Check negotiated groups, not just protocol versions.
- Replace user, host, CA and application signing keys.
- Keep a migration path for legacy systems.

## Design-agent handoff

Use the existing decks as visual references; do not modify them. A potential title figure is two public endpoint blocks connected by a channel, with paired paths merging into one shared-secret symbol and a distinct signature marker. In the TLS/SSH figures, animate the key agreement before highlighting identity proof and data. Avoid drawing a private key leaving its endpoint or equating two separately accepted keys with one composite signature.

Follow the existing navigation (arrow keys / Space / click, F for fullscreen). Future implementation belongs in slides/; see ../../PUBLISHING.md. No unfinished slides are published with this research commit.

## Facts to recheck before the deck

- OpenSSH 10.6p2 and vendor versions; actual keygen and negotiation output.
- Chrome date and CA-versus-leaf distinction.
- Current browser test, supported TLS library and cloud policies.
- December 5 joint statement: no publicly identified affected curves, no claim of a practical break.
- Rehearse to five minutes. If over time, cut runtime matrices and vendor detail rather than the KEX/signature distinction.
