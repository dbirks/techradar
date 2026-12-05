# Post-quantum cryptography — working research notes

Updated: 2026-12-05. Working material, not finished slides or an independent adoption verdict. Audience: mixed software/infrastructure engineers. Examples use fictional hosts; do not include real keys, infrastructure or debug logs in the public repo. Feature versions are upstream milestones, not package recommendations.

## Contents

- [Lightning talk](#lightning-talk)
- [Why now](#why-now)
- [Three cryptographic jobs](#three-cryptographic-jobs)
- [HTTPS and browsers](#https-and-browsers)
- [SSH](#ssh)
- [Runtime and infrastructure dependencies](#runtime-and-infrastructure-dependencies)
- [Beyond the network](#beyond-the-network)
- [Migration plan](#migration-plan)
- [References and follow-up](#references-and-follow-up)

## Lightning talk

Thesis: the work is not a rewrite of encryption. Upgrade the exchange of keys, migrate digital identities, and verify what the software actually negotiates.

| Time | Beat | What to convey |
|---|---|---|
| 0:00–0:40 | Why now | Thoughtworks Adopt in November; NSA Dec 2; joint AI labs statement Dec 5. No claim that a quantum computer has broken ECC. |
| 0:40–1:30 | Three jobs | Establish a secret, prove identity, encrypt data. ML-KEM, ML-DSA, AES/ChaCha20. |
| 1:30–2:15 | HTTPS | Browser offers hybrid TLS 1.3 group; server selects it; certificate still separate. Chrome CA deadline. |
| 2:15–3:20 | SSH | Show version, negotiated KEX and classical host key. New personal key is not needed for KEX, but is needed for PQ public-key authentication. |
| 3:20–4:15 | Every hop and signature | CDN, origin, internal TLS, JWT, CA, Git and package signing. |
| 4:15–5:00 | What to do | Upgrade, verify, rotate, enforce. Start with hybrid KEX and prioritize trust migration too. |

Budget ~550–650 spoken words. Rehearse to 4:45; use captured demo output as fallback. Opening: “Your SSH key is not the key that encrypts your SSH session.” Closing: “Upgrade the libraries. Check the handshake. Replace the identities.”

## Why now

### Quantum threat

Shor's algorithm could solve the mathematical problems underlying RSA, finite-field DH and elliptic-curve public-key cryptography on a sufficiently capable quantum computer. This is not a claim that such a computer exists today. An adversary can record classical encrypted traffic now and decrypt it later if the relevant key agreement is broken. The useful lifetime of the data matters. Future signature forgery can undermine identities and signed artifacts, even though it does not by itself recover the secrets of previously recorded sessions.

### December 2026 developments

| Date | Source | What is confirmed |
|---|---|---|
| Nov 4 | [Thoughtworks Radar](https://www.thoughtworks.com/en-us/radar/techniques/post-quantum-cryptography) | Adopt; prioritize key exchange and accelerate legacy migration. |
| Dec 2 | [NSA advisory announcement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) | Urges National Security Systems to accelerate PQ migration. |
| Dec 2 | [Filippo Valsorda](https://words.filippo.io/nsa-advisory/) | Expert interpretation, not official disclosure: suspects significant weakening of 256-bit ECC. Suggests RSA and P-384 as possible stopgaps. |
| Dec 3 | [Chrome Security Team](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | Plans to distrust ECDSA P-256 CA keys on March 15, 2027; urges migration away from P-256 leaf keys and adoption of hybrid ML-KEM. |
| Dec 3 | [Mozilla](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) | Reports 52% of Firefox-initiated TLS handshakes already use PQ key exchange. |
| Dec 5 | [OpenAI and Anthropic](https://openai.com/index/joint-statement-recent-advances-cryptography/) | Independently discovered mathematical weaknesses during model testing; NIST PQ standards unaffected by those findings; internal migration target advanced to first half of 2027. |

The exact mathematical weaknesses, affected algorithms, attack costs and exploitation methods are not publicly disclosed. The labs do not describe an immediate public threat. Do not present Ed25519, X25519, P-256 or RSA as confirmed practically broken by these discoveries. Do not imply that the labs used a quantum computer. Valsorda's interpretation is a useful risk hypothesis. AI-assisted classical cryptanalysis and future quantum cryptanalysis are distinct reasons to accelerate the same migration.

## Three cryptographic jobs

| Job | Classical examples | PQ direction |
|---|---|---|
| Establish a shared secret (key exchange) | X25519, ECDH, DH | ML-KEM, generally hybrid today |
| Prove identity or authenticate artifacts (signatures) | RSA, ECDSA, Ed25519 | ML-DSA, SLH-DSA; composite signatures where supported |
| Encrypt bytes after key exchange (symmetric AEAD) | AES-GCM, ChaCha20-Poly1305 | Retain strong symmetric algorithms |

NIST FIPS 203 defines ML-KEM (formerly derived from Kyber), FIPS 204 defines ML-DSA (derived from Dilithium), FIPS 205 defines SLH-DSA (derived from SPHINCS+). ML-KEM is a key encapsulation mechanism, not a bulk data cipher. ML-DSA is a signature scheme, not a key exchange.

Hybrid KEX combines a classical mechanism with a PQ mechanism to derive shared secrets; it is designed to remain secure if either component stays secure, assuming the combiner and implementation are correct. Composite signatures require both components to verify. Two separate allowed keys in an authorization file are normally alternatives, not a composite signature.

RSA and larger curves such as P-384 may be transitional choices against a particular classical threat but remain vulnerable to Shor's algorithm. AES-256, ChaCha20, HMAC, secure hashes and password KDFs do not have the same asymmetric migration problem. Inspect how symmetric keys are established, wrapped, distributed and protected; a strong cipher cannot compensate for a broken key exchange.

## HTTPS and browsers

A simplified full TLS 1.3 handshake:

1. Browser sends ClientHello with supported groups and key shares, e.g. X25519MLKEM768.
2. Server selects a mutually supported group and returns its share. Both sides derive handshake secrets.
3. Server proves identity with its certificate chain and CertificateVerify signature. The browser validates both.
4. Both derive traffic keys. HTTP headers and bodies are encrypted using symmetric AEAD, not ML-KEM.

TLS 1.3 alone does not imply PQ KEX. A cipher suite such as TLS_AES_256_GCM_SHA384 describes the symmetric cipher and hash, not the negotiated group or certificate algorithm. A TLS 1.3 connection can use X25519MLKEM768 with an RSA certificate and AES-256-GCM; that provides hybrid key exchange but still depends on classical authentication. Passive capture resistance is distinct from resistance to active impersonation. PSK/resumed sessions need separate consideration (including whether fresh hybrid KEX is performed); do not use a resumed session as proof of a fresh key exchange.

Modern patched browsers already offer hybrid KEX. Chrome 131 and Firefox 132 are early standardized ML-KEM milestones; current releases are preferable. Browser support does not compel a server to select PQ. Test with [Cloudflare Radar](https://radar.cloudflare.com/post-quantum) and [OpenSSL](DEMO.md#https).

### Server certificates

The March 15, 2027 Chrome plan specifically concerns CA keys using ECDSA P-256, not a blanket ban on every P-256 leaf certificate. Chrome separately encourages replacing leaf keys. Inspect the validated chain (roots may not be sent by the server), certificate issuance and renewal automation, and any alternate chains. Coordinate replacement with the CA or hosting provider. RSA-3072/4096 or P-384 can be interim choices, subject to current ecosystem policies; not PQ signatures. The public Web PKI needs coordinated browser and CA deployment of PQ authentication. Chrome is pursuing [Merkle Tree Certificates](https://datatracker.ietf.org/doc/search/?name=merkle-tree-certs). A locally generated ML-DSA certificate is not automatically publicly trusted.

## SSH

Three different asymmetric jobs:

- KexAlgorithms establishes a fresh shared session secret. No persistent user key rotation is needed for this.
- HostKey / HostKeyAlgorithms proves server identity. The server needs an appropriate private key and the client needs trusted public key material.
- IdentityFile / PubkeyAcceptedAlgorithms proves user identity. The client generates a key; the server must understand and authorize its public key.

| Upstream OpenSSH | Milestone |
|---|---|
| 8.5 | Optional SNTRUP761 + X25519 hybrid (updated NTRU Prime variant) |
| 9.0 | Hybrid SNTRUP key exchange becomes default |
| 9.9 | Adds mlkem768x25519-sha256 |
| 10.0 | ML-KEM hybrid becomes preferred default |
| 10.1 | Client warns on non-PQ key exchange |
| 10.4 | Experimental ML-DSA-44 + Ed25519 signature support |
| 10.6 | Enables ssh-mldsa44-ed25519; server warns on non-PQ KEX |
| 10.6p2 (Nov 5, 2026) | Portable security/bugfix release; allows hybrid CA signatures |

Source: [OpenSSH release notes](https://www.openssh.org/releasenotes.html). Experimental keys from 10.4 use a different algorithm identifier; regenerate for 10.6. Use the latest supported vendor release or backport; distro policy can change defaults. Check supported, configured and negotiated algorithms independently.

### Client and server responsibilities

A client can upgrade independently and refuse classical KEX; it cannot make an older server implement ML-KEM. If both support and offer it, upstream modern defaults normally prefer a hybrid. Generating a new Ed25519 key does not help PQ authentication. RSA-4096 and ECDSA P-384 are classical, not quantum-safe. FIDO-backed Ed25519/ECDSA keys improve resistance to private-key theft, not the underlying signature math.

With compatible OpenSSH, generate a hybrid user key (see [demo](DEMO.md#ssh-user-authentication)), authorize the public key remotely and test it. Server admin separately provisions a hybrid host key. A client with a trusted classical host key may continue to select classical authentication. Provision new trust through an independent trusted channel; do not bypass host key checking. UpdateHostKeys can assist normal rotation while existing trust is still sound.

Both classical and hybrid algorithms can coexist during rollout. Once hybrid authentication works, remove or restrict old authorization paths; leaving a classical authorized key means an attacker could still use it. If using SSH certificates, migrate CA keys, certificates, allowed CA signature algorithms, revocation and trust anchors as well. A hybrid leaf key signed by a forgeable CA is insufficient. For older deployments, use hybrid KEX first; consider temporary RSA/P-384 policies only with a defined migration deadline. Preserve MFA and recovery access; do not blindly replace AuthenticationMethods.

## Runtime and infrastructure dependencies

A browser-to-CDN handshake is not the same as CDN-to-origin. Repeat the audit at every TLS termination: CDN/WAF -> ingress/load balancer -> app -> internal services -> database. Check outbound clients, not just listeners. TLS pass-through is not a new termination. A proxy can intentionally end encryption; inventory plaintext boundaries too.

| Runtime / component | What to check |
|---|---|
| OpenSSL 3.5+ | Hybrid ML-KEM TLS groups; upstream default preference, provider/config policy |
| Go 1.24+ | Hybrid KEX in crypto/tls; explicit CurvePreferences can override defaults |
| Node.js | Actual bundled OpenSSL version and TLS options; 24.5+ official builds use OpenSSL 3.5 |
| Java | JDK 24 adds KEM/signature APIs; JSSE TLS negotiation is a separate feature. Check vendor backport and patch level. |
| Python | ssl.OPENSSL_VERSION, linked library and SSLContext settings |
| Rust | rustls version, crypto provider and group ordering |
| .NET | Runtime and platform TLS implementation |
| NGINX / Apache / Envoy | Linked TLS implementation, configured groups, TLS policies, both downstream and upstream |
| Cloud CDN / ALB / NLB | Listener and origin policy, regional/provider availability |
| CI, Git, SFTP, bastions | Embedded SSH implementations, agents, libraries, hosted service support |

Upgrade supported packages rather than installing an unmanaged security-critical daemon when possible. Explicitly pinned legacy algorithm lists can suppress newer defaults. Confirm with actual connections rather than marketing claims or version strings alone.

## Beyond the network

| Area | Questions |
|---|---|
| JWT / OAuth / OIDC | ES256 uses P-256; RS256 uses RSA. Which IdP and validators support replacement? Are keys, JWKS and algorithm allowlists coordinated? |
| Git and CI/CD | SSH/GPG signing, release artifacts, package registries, build provenance, Sigstore/Cosign. Can both producer and verifier support PQ? |
| Kubernetes / mTLS | API, etcd, kubelets, mesh workloads, CA and bootstrap trust, service-to-service and database TLS. |
| KMS/HSM/PKI | Key generation, wrapping, CA roots/intermediates, rotation, audit and recovery. |
| VPN and remote access | Check each protocol/vendor; TLS and SSH upgrades do not automatically upgrade WireGuard or IKE/IPsec. |
| Passkeys and hardware keys | Follow FIDO/authenticator/vendor standards and support. |
| Firmware and boot | Long-lived trust anchors and signature validation; can devices be safely updated? |
| Backups and stored data | AES may be fine while RSA/ECC key wrapping or sharing needs migration. |

Do not switch JWT algorithms ad hoc or invent hybrid protocols. Use reviewed standards and supported libraries. Test larger keys, signatures and certificate/handshake sizes; account for MTU, middleboxes, CPU, memory, rate limits, fragmentation and message-size constraints.

## Migration plan

1. Inventory algorithms, implementations, key lifetimes, trust anchors, data sensitivity, ownership and all connection boundaries.
2. Deploy hybrid ML-KEM KEX, prioritizing long-lived sensitive data; SNTRUP is a useful SSH transitional hybrid.
3. In parallel, plan certificate replacement and migrate signing/authentication keys. Start with critical roots, privileged users and long-lived signed artifacts as dependencies permit.
4. Test interoperability and establish new trust independently. Keep rollback and console access; monitor negotiated algorithms.
5. Prefer new algorithms during rollout, then enforce where compatible; document classical exceptions with owners and expiry.
6. Remove old credentials and fallback policies after verification. Rehearse the next algorithm transition: crypto agility.

Track the percentage of eligible handshakes actually using PQ KEX, the percentage of host/user/CA keys migrated, certificate chains affected by Chrome's plan, and outstanding exceptions. Support does not equal selection or enforcement.

CNSA 2.0 is a specific National Security Systems profile, not a synonym for general PQ readiness. Its higher parameter sets (ML-KEM-1024 and ML-DSA-87) differ from common hybrid SSH defaults (ML-KEM-768 and ML-DSA-44). Do not claim CNSA compliance from a successful hybrid handshake. Consult the applicable profile and current policy for regulated systems.

## References and follow-up

- [Thoughtworks Radar — Post-quantum cryptography](https://www.thoughtworks.com/en-us/radar/techniques/post-quantum-cryptography)
- [NIST PQC project and standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [FIPS 203 — ML-KEM](https://csrc.nist.gov/pubs/fips/203/final), [FIPS 204 — ML-DSA](https://csrc.nist.gov/pubs/fips/204/final), [FIPS 205 — SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [RFC 8446 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html), [RFC 10024 — hybrid TLS groups](https://www.rfc-editor.org/rfc/rfc10024.html), [RFC 10042 — hybrid SSH KEX](https://www.rfc-editor.org/rfc/rfc10042.html)
- [OpenSSH PQ guidance](https://www.openssh.org/pq.html), [release notes](https://www.openssh.org/releasenotes.html), [composite SSH signatures draft](https://datatracker.ietf.org/doc/draft-ietf-sshm-composite-sigs/)
- [OpenSSL 3.5 TLS groups](https://docs.openssl.org/3.5/man3/SSL_CTX_set1_curves/), [Go 1.24 release notes](https://go.dev/doc/go1.24)
- [Anthropic copy of December 5 statement](https://www.anthropic.com/news/joint-statement-cryptography) (search result confirmed; direct retrieval unavailable in this pass; OpenAI copy read in full).

Before presenting: recheck release notes, browser deadlines and certificate guidance; run the demos in a disposable lab; verify platform-specific defaults and runtime backports; check third-party SSH support rather than assume it. No live migration was performed for these notes. The risk assessment is time-sensitive.
