# OpenSSH authentication updates — December 6, 2026

Companion to [NOTES.md](NOTES.md), [DEMO.md](DEMO.md), and [HYBRID-CRYPTOGRAPHY.md](HYBRID-CRYPTOGRAPHY.md). This dated note supplements the December 5 research; distinguish stable releases from development snapshots.

## What changed upstream

- Dec 3: [5b63da2](https://github.com/openssh/openssh-portable/commit/5b63da24d393ec5f08ec4371e09b692fc86587a8) changes the default generated key type from Ed25519 to ECDSA and the default ECDSA size from 256 to 384 bits. Does not change existing keys.
- Dec 3–4: [0b47a8f](https://github.com/openssh/openssh-portable/commit/0b47a8f6137c5ac87f1c5b1df18870571770394c) changes signature preferences toward ML-DSA-44/Ed25519 and P-384. Initial diff still placed plain Ed25519 ahead of plain hybrid; subsequent development ordering should be checked against [myproposal.h](https://raw.githubusercontent.com/openssh/openssh-portable/master/myproposal.h). Known host key preference, certificate availability and client identity selection can affect actual results. No enforcement or automatic rotation.
- Dec 4 OpenBSD / Dec 5 UTC portable: [fc6f265](https://github.com/openssh/openssh-portable/commit/fc6f265302adcbf88c5b4273e9cc9f4e5f81ab94) adds composite ssh-mldsa87-p384 and ssh-mldsa87-p384-cert, not enabled by default.
- Dec 5: [OpenBSD ES384 FIDO support](https://www.undeadly.org/cgi?action=article;sid=20261206140058), keygen type ecdsa384-sk, tested on YubiKey and modified OpenSK. Classical P-384, not PQ. Check hardware and firmware support.

All are development changes, not included in latest released portable 10.6p2 (Nov 5) as of Dec 6. [Release notes](https://www.openssh.org/releasenotes.html), [OpenBSD Journal summary](https://www.undeadly.org/cgi?action=article;sid=20261205121940).

## Why not generate ML-DSA-44/Ed25519 by default?

A reasonable question raised in [r/linux](https://www.reddit.com/r/linux/comments/1ydqkjk/openssh_switch_default_key_type_generated_to/). The provided Reddit short URL failed; matching discussion located via search. The default generation commit itself does not state its rationale. Compatibility is a plausible explanation: P-384 works with many older clients/servers, Git hosts, agents and hardware; composite keys require compatible software at both ends. A hybrid key is not transparently usable as its Ed25519 component on an older server. Do not infer that maintainers believe ML-DSA-44 is unsafe. They are also promoting hybrid signature preferences.

For self-managed systems with supported OpenSSH 10.6+, use mldsa44-ed25519 now if permitted. A break of Ed25519 alone does not forge the composite: both signatures must verify ([IETF composite draft -01](https://datatracker.ietf.org/doc/html/draft-ietf-sshm-composite-sigs-01), §4.2.2.4). An actual higher-strength hybrid mldsa87-p384 is preferable where supported and required; avoid installing an unmanaged development sshd merely for this feature. P-384 or RSA-3072+ is a transitional classical option for incompatible platforms, not quantum resistant. Retain MFA and test before removing old keys. Separate authorized keys normally form an OR policy, unlike composite AND verification.

## NSA advisory, checked against supplied original PDF

[PP-26-4956, v1.0, December 2026](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF). Original uploaded seven-page PDF read directly, and mirror pages 1 and 6 visually checked. Page 1 flags EdDSA and weaker curves in inventory; this is not a public proof of a break. Page 2 recommends TLS 1.3 with separately configured KEX, RFC 10024 if hybrid needed, and RSA-3072 or P-384 roots as interim choices (RSA-2048 legacy caveat). Pages 3–4 recommend updating certificates/signing, software/firmware, enforcing approved profiles, isolating exceptions and live detection. Page 6 Table I specifies CNSA 2.0 ML-KEM-1024, ML-DSA-87, AES-256, SHA-384/512. Page 7 Table II specifies CNSA 1.0 P-384 and RSA/DH minimum 3072. Page 1 also mentions P-521 in inventory context, not as the appendix's selected CNSA 1.0 curve. Do not turn general-purpose SSH advice into a claim of CNSA compliance.

[FIPS 204](https://csrc.nist.gov/pubs/fips/204/final): ML-DSA-44 category 2, -65 category 3, -87 category 5, subject to standard's randomness requirements. Public keys 1312/1952/2592 bytes; signatures 2420/3309/4627 bytes respectively. Categories are comparison benchmarks, not directly bit sizes. ML-DSA-44 is standardized PQ crypto but not the CNSA 2.0 parameter choice. Composite ML-DSA-87/P-384 uses the desired PQ parameter and a CNSA 1.0 curve, but that does NOT establish protocol compliance. [Draft CNSA 2.0 SSH profile -08, Dec 3](https://datatracker.ietf.org/doc/html/draft-becker-cnsa2-ssh-profile-08) specifies pure mlkem1024-sha384 KEX, ssh-mldsa-87 public-key algorithms and AES-256-GCM; the composite is a different wire algorithm. Check finalized profiles and certification requirements. RFC 10024 refers to TLS, not SSH. Do not conflate generic hybrid support, FIPS validation, and CNSA compliance.

## Practical commands (not run against live hosts)

Current 10.6+:
```sh
ssh -V
ssh -Q key | grep mldsa
ssh-keygen -t mldsa44-ed25519 -f ~/.ssh/id_pq44
ssh-keygen -t ecdsa -b 384 -f ~/.ssh/id_ecdsa_p384
```

Future supported build containing the new type:
```sh
ssh-keygen -t mldsa87-p384 -f ~/.ssh/id_pq87
```
Check key recognition and effective policy on both endpoints; new development algorithm disabled by default, so explicitly allow in HostKeyAlgorithms and PubkeyAcceptedAlgorithms as appropriate, load host key and authorize user key. Check actual negotiation via ssh -vv (fresh connection); ssh -G and sshd -T inspect config, ssh -Q reports supported algorithms. Prefer staged policy, securely establish new host trust and preserve recovery. No private key or real host data in repository.

Talk takeaway: generating a key, supporting a signature, preferring a signature, and enforcing a signature are four different actions. The December upstream changes are concrete evidence of migration pressure, not proof that a specific undisclosed attack works.
