# Merkle Tree Certificates and the Web PKI

Updated 2026-12-05. Primary references: [IETF draft-ietf-plants-merkle-tree-certs-09 (Dec 2)](https://datatracker.ietf.org/doc/html/draft-ietf-plants-merkle-tree-certs-09), [Google MTC FAQ](https://developers.google.com/public-key-infrastructure/faq/what-are-mtcs), [Chrome quantum-resistant root program policy](https://googlechrome.github.io/chromerootprogram/cqrp/policy/). Still an evolving standard and deployment ecosystem.

## Why a new certificate model?

TLS 1.3 uses KEX for traffic confidentiality and separately verifies certificates plus a CertificateVerify signature proving possession of the endpoint private key. Conventional Web PKI roots sign intermediate CA certificates which sign leaf certificates. Certificate Transparency logs add signatures/proofs; Chrome requires CT for applicable publicly trusted certificates. Replacing every classical signature with large PQ signatures inflates handshake overhead. FIPS 204 signature sizes: ML-DSA-44 2420 bytes, -65 3309, -87 4627; Ed25519 64 bytes. Draft -09 §1 estimates overhead of 7260 bytes for two SCTs and a leaf certificate signature with ML-DSA-44; 9927 with -65, even with directly trusted intermediate. This is not the full TLS handshake size.

## Merkle trees

Hash leaves (certificate assertions), combine child hashes into parent hashes, repeat up to root. In a toy perfect binary tree with 2^20 leaves, proof of inclusion consists of 20 sibling hashes (640 bytes if 32-byte hashes). Actual proof encoding, subtree landmarks, metadata and trust material add overhead; not a claim about serialized MTC size. Use protocol-specific domain separation and encodings; never implement production trust from the toy diagram.

The browser validates an authenticated commitment and recomputes the root using the certificate assertion and inclusion path. CA logs issuance, mirrors replicate and cosign views to improve transparency/split-view resistance. Signed commitments can be amortized across many assertions and delivered independently from per-connection traffic. Native transparency is part of issuance rather than separate CT logging after issuance. Hash-only proofs do not replace trust in the CA's validation process or in signed commitments, nor the endpoint's TLS CertificateVerify signature.

Two models: standalone MTC (carries large PQ signatures, simpler initial rollout) and landmark-relative MTC (known client landmarks and compact proofs, more efficient handshake but requires distribution and freshness/consistency). The new Chrome root program involves CA issuers and mirrors rather than adding traditional PQ X.509 root certs to its existing root store. Follow current PLANTS working group and deployment profiles.

Visual for design agent: tree with four leaves, one selected leaf, highlight sibling at each level and the PQ-authenticated root commitment. Draw an independent CertificateVerify arrow from website to browser. Compare repeated certificate/log signatures versus an amortized commitment plus hash proof. Do not claim no signature is sent at all in TLS.

## Real deployment dates and interim certificate choices

| Provider | Dec 2026 announcement |
|---|---|
| [Chrome, Dec 3](https://blog.google/security/keeping-https-connections-safe-in-chrome/) | March 15 2027 planned distrust of P-256 CA keys. Encourages leaf migration too; separate from a blanket P-256 leaf ban. |
| [Google Trust Services, Dec 3 (updated Dec 5)](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults) | January 2027 MTC test endpoint; production to follow. Temporarily halt ECDSA issuance until P-384 or stronger intermediates deployed; revoke P-256 intermediates within 90 days. Existing ECDSA roots P-384. No near-term RSA changes. |
| [Let's Encrypt, Dec 3](https://letsencrypt.org/2026/12/03/crypto-algorithms.html) | Aiming for MTC GA early February 2027, subject to coordination. ECDSA roots and intermediates already P-384; recommends P-384 leaf keys and RSA-3072 leaf keys, may enlarge RSA intermediates. |
| [Cloudflare, Dec 3](https://blog.cloudflare.com/project-quantum-leap/) | Q1 2027 readiness to issue MTCs; broader PQ timeline 2027. |

Targets not guarantees. Existing RSA and P-384 are classical transitional choices, not PQ. P-256 CA key revocation/distrust could cause outages even when leaf keys use RSA or P-384. Review actual validated chains and alternate paths, not only leaf public-key algorithm.

## Developer action

Update ACME clients (profile negotiation, ML-DSA subscriber and account keys where supported, landmark-relative certificate acquisition), TLS termination software and clients. Avoid unnecessary intermediate/root pinning; plan any deliberate pins with controlled rotation. Inventory certificate issuer/chain, renewal, automation, device trust stores, legacy clients, HSM and load balancer support. Distinguish readiness of Certbot, Caddy, Traefik, cert-manager and similar tools from verified feature support (not checked individually here). Test MTCs in staging when available. Keep browser/client certificate verification enabled. No new live deck or deployed tests performed.
