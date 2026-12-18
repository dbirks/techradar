# What to do now — research for slides 03, 15–19 (December 16–17, 2026)

Companion to [NOTES.md](NOTES.md) and the [December 11 field notes](2026-12-11-FIELD-NOTES.md). Web research only; nothing here was tested on live hosts except where the field notes say so. Recheck close to the talk.

## December statements

- **Dec 2, eight companies.** Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle signed a two-sentence statement that they "strongly support" the US guidance to move to the NIST post-quantum standards as soon as possible. No algorithms, no deadline. ([AP via WFSB](https://wfsb.com/2026/12/03/tech-companies-back-us-call-upgrade-encryption-systems-cybersecurity-fears-mount?outputType=amp), [AI Policy Desk](https://www.aipolicydesk.com/blog/eight-tech-companies-post-quantum-statement-what-it-asks-2026))
- **Test of 20 public hosts of the signers, Dec 3:** all 60 connections chose X25519MLKEM768; none of the 20 presented a post-quantum certificate. ([AI Policy Desk](https://www.aipolicydesk.com/blog/eight-tech-companies-post-quantum-statement-what-it-asks-2026))
- **Dec 5, OpenAI and Anthropic** is a different statement (the undisclosed weaknesses). See [2026-12-05-CRYPTO-NEWS.md](2026-12-05-CRYPTO-NEWS.md).
- **Nov 30 lattice papers:** "galactic" per CIRG; > 2^1000 quantum operations even for ML-KEM-512 / ML-DSA-44. Operations, not qubits. One outlet attributes the discovery to Claude Mythos Preview ([techjacksolutions](https://techjacksolutions.com/ai-brief/anthropics-lattice-cryptography-papers-mean-ml-kem-ml-dsa/)); secondary, attribute if used.

## Chrome P-256 CA distrust

- From March 15, 2027, Chrome intends to stop trusting CA keys using ECDSA P-256 in chains to a Chrome Root Store root. Roots, intermediates and cross-certificates count; the leaf key does not. Private PKI is not affected. ([Chrome](https://blog.google/security/keeping-https-connections-safe-in-chrome/))
- As of Dec 2: about 330 P-256 subordinate CAs and 3 roots, 8 CA owners, about 25% of unexpired certificates Chrome trusts. ([hwbusters](https://hwbusters.com/zh/news/chrome-will-block-certificates-from-p-256-cas-on-march-15-and-googles-own-we1-is-caught-in-it/))
- github.com: P-256 issuing CA under a P-384 root, so it is flagged. ([computingforgeeks](https://computingforgeeks.com/?p=203657))

## Laptops and Git hosts

- OpenSSH: PQ key exchange default since 9.0 (2022, sntrup761x25519); mlkem768x25519 added in 9.9, default in 10.0 (April 2025); 10.1 warns. ([openssh.com/pq.html](https://www.openssh.com/pq.html))
- **macOS 27.2.1 ships OpenSSH 10.5p1 but `/etc/ssh/crypto.conf` has `KexAlgorithms ^ecdh-sha2-nistp256`**, so classical goes first. Fix in `~/.ssh/config`: `KexAlgorithms ^mlkem768x25519-sha256,sntrup761x25519-sha512@openssh.com`. ([Flavio Copes](https://flaviocopes.com/macos-ssh-post-quantum/), [Michael Tsai / Rich Trouton](https://mjtsai.com/blog/2026/12/10/enabling-post-quantum-key-exchange-for-ssh/)) Not yet tested on a Mac by David.
- Windows built-in OpenSSH version: **not checked**. Run `ssh -V`.
- GitLab: gitlab-sshd can't use `ssh-mldsa44-ed25519` keys (Go x/crypto/ssh doesn't know the type). ([gitlab-shell #895](https://gitlab.com/gitlab-org/gitlab-shell/-/issues/895))
- Azure DevOps SSH: classical key exchange only, per a May 2026 Q&A. ([Microsoft Q&A](https://learn.microsoft.com/en-us/answers/a/12788653))

## Cloud load balancers and edges

| Service | Status | Source |
|---|---|---|
| CloudFront | Hybrid PQ in all existing TLS policies, Sep 5, 2025 | [AWS](https://aws.amazon.com/about-aws/whats-new/2025/09/amazon-cloudfront-TLS-policy-post-quantum-support) |
| ALB / NLB | Opt-in PQ-TLS policies, Nov 21, 2025; e.g. `ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09` | [AWS](https://aws.amazon.com/about-aws/whats-new/2025/11/network-load-balancers-post-quantum-key-exchange-tls), [ALB docs](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html) |
| Azure Front Door | Key exchange policies GA Nov 2026; hybrid by default client → edge, not edge → origin | [Azure update](https://mc.merill.net/message/AZ577668), [windowsmode](https://www.windowsmode.com/?p=49727) |
| App Service / Functions | GA Dec 7, 2026, still rolling out by region; no config | [Azure update](https://mc.merill.net/message/AZ582748) |
| GCP Application / Proxy Network LB | X25519MLKEM768 supported (date not checked) | [Google](https://discuss.google.dev/t/announcing-quantum-safe-key-exchange-for-application-network-proxy-load-balancers/368669) |

## Runtimes and images

- Java: JEP 527 (hybrid TLS 1.3 key exchange) is in **JDK 27**, X25519MLKEM768 first by default, unless the app overrides named groups. JDK 24 only added the ML-KEM API. JDK 25 LTS: not by default; check vendor backports. ([JEP 527](https://openjdk.org/jeps/527), [inside.java](https://inside.java/2026/05/17/quality-heads-up/))
- Windows Schannel (so .NET on Windows): PQ groups ship disabled until an admin enables them. ([postquantum.com](https://postquantum.com/security-pqc/windows-post-quantum-tls/))
- Base images: Debian 13, Alpine 3.22+ and Ubuntu 26.04 ship OpenSSL 3.5 (hybrid on by default); Debian 12 and Ubuntu 24.04 ship 3.0. ([NGINX blog](https://blog.nginx.org/blog/pqc-nginx), [Docker docs](https://docs.docker.com/reference/post-quantum-cryptography/))

## Certificates

- No publicly trusted PQ certificates yet. Merkle Tree Certificates: Google Trust Services test endpoint Jan 2027, Let's Encrypt aiming for early Feb 2027. See [MERKLE-TREE-CERTIFICATES.md](MERKLE-TREE-CERTIFICATES.md).
- Let's Encrypt's ECDSA roots and intermediates are already P-384.

## Thoughtworks blip (Vol. 35, Nov 4, 2026)

Adopt. Key exchange is the most urgent part because of harvest now, decrypt later. Three NIST standards final. Support is often present but needs upgrades or config changes. Key phrase: "mandate quantum-resilient cryptography for greenfield projects". ([Radar](https://www.thoughtworks.com/en-us/radar/techniques/post-quantum-cryptography))

## Added Dec 18 for storyboard v3

- **OpenSSH timeline:** PQ key agreement default since 9.0 (April 2022, sntrup761x25519-sha512); mlkem768x25519-sha256 added in 9.9 and default in 10.0 (April 2025). ([openssh.org/pq.html](https://www.openssh.org/pq.html)) 10.1 released Oct 6, 2025, and warns on non-PQ key agreement; `WarnWeakCrypto` turns it off per host. ([release notes](https://www.openssh.com/txt/release-10.1))
- **Exact 10.1 warning** (from [gitlab#568265](https://gitlab.com/gitlab-org/gitlab/-/issues/568265) and openssh.org/pq.html):
  ```
  ** WARNING: connection is not using a post-quantum key exchange algorithm.
  ** This session may be vulnerable to "store now, decrypt later" attacks.
  ** The server may need to be upgraded. See https://openssh.com/pq.html
  ```
- **Self-hosted TLS defaults:** Caddy 2.10+ uses X25519MLKEM768 by default ([Cloudflare PQ support list](https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/)); Traefik negotiates PQ hybrids by default unless TLS options override curves ([Traefik docs](https://doc.traefik.io/traefik/security/tls-algorithms/)); nginx follows OpenSSL 3.5 defaults unless `ssl_ecdh_curve` is set.
- **Ed25519 host key + hybrid key exchange (David's question):** the session key comes only from the key exchange. The host key signs the handshake to prove the server's identity; it does not hide anything. So recorded traffic stays safe even if Ed25519 is broken later. A classical host or user key is a risk only for an attacker who has a working quantum computer during the connection (impersonate the server, or compute your private key from your public key, which is often public, for example `github.com/<user>.keys`, and log in as you). OpenSSH's FAQ makes the same point: signatures have no "store now, decrypt later" risk; they must be replaced before quantum computers are practical.
- **ML-DSA-44:** the 44 is the matrix shape (4 × 4 polynomials); ML-DSA-65 is 6 × 5, ML-DSA-87 is 8 × 7. ML-KEM-768: module rank 3 × 256 coefficients.
