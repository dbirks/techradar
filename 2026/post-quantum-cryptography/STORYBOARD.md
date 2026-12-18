# Post-quantum cryptography — storyboard v2

Built as `slides/index.html` (21 slides). v1 was a 10-slide briefing; v2 follows David's flow from December 16: the news, why bother, what quantum means, the names and what they bet on, how the jobs fit together, then what to do. Many slides on purpose. Cut later if the five minutes run over.

Look: black, white, yellow and aquamarine. **Yellow = classical. Aquamarine = post-quantum.** White = no change (symmetric crypto). Cross-hatch and dither for shading, in the 3D scenes (`pqcrender.js`, style `hatch`) and in a few 2D bars. IBM Plex Mono, 3 px boxes, the Talos navigation shell (steps with dots, `P` for palette, `F` for full screen, click the subtitle for another one).

| # | Slide | Steps | On it |
|---|---|---|---|
| 01 | Title | – | 3D: you ↔ server with packets, hatched. Subtitle cycles. Thoughtworks: Adopt · 5 min |
| 02 | December, day by day | 6 | Nov 4 Adopt → Nov 30 lattice papers → Dec 2 NSA + ONCD/NSA/CISA → Dec 2 eight companies → Dec 3 Chrome + NIST → Dec 5 OpenAI and Anthropic |
| 03 | Eight companies, two sentences | 2 | Names. “strongly support”, no algorithms, no deadline. 60/60 hybrid key exchange vs 0/20 PQ certificates. **Key exchange: done. Identity: not yet.** |
| 04 | The lattice papers: “galactic” | 2 | What Claude found. Bars: > 2^1000 quantum operations vs ≈ 2^266 atoms. NIST, NCSC, CIRG: keep migrating. Separate from Dec 5. |
| 05 | What we know | 3 | Confirmed / not disclosed / plausible / no evidence. RSA-2048 broken: NOT VERIFIED, then a RUMOR stamp. |
| 06 | Harvest now, decrypt later | 2 | 3D: traffic tapped into an archive. X + Y > Z. Signatures can't be harvested, so key exchange first. |
| 07 | A different kind of computer | 5 | Bit vs qubit. 8 amplitude bars: equal → measure (random) → interference → measure (101). Only problems with a hidden pattern. |
| 08 | What “quantum resistant” means | 3 | Table: RSA and curves broken by Shor; AES fine with 256-bit keys; lattices and hashes: no known attack. RSA-2048 resource estimate. |
| 09 | So many names | 2 | Term cloud swirls, then locks into rows (key exchange, signatures, encrypting data), then splits classical / post-quantum. |
| 10 | New names, old names | 2 | Kyber → ML-KEM, Dilithium → ML-DSA, SPHINCS+ → SLH-DSA, Falcon → FN-DSA, HQC. What ML, SLH, KEM, DSA mean. What 768 means. |
| 11 | What each one bets on | 1 | RSA (61 × 53), elliptic curves (Q = k·P), lattices (nearest grid point), hashes. Shor row. |
| 12 | One connection, three jobs | 4 | Three lanes on a timeline: secret (short), identity (short), AES (the whole session). ML-KEM never touches your data. |
| 13 | Hybrid: an attacker must break both | 5 | 32 B + 32 B → 64 B → KDF → AES key. Truth table steps. X25519 vs Ed25519. Composite signatures = AND. |
| 14 | Your browser already does this | 4 | ClientHello / ServerHello, new vs older server. 52% Firefox, 73% Cloudflare. Check the group, not the version. |
| 15 | On your laptop: SSH | 2 | 9.0 → 9.9 → 10.0 → 10.1. `ssh -v` check. Git hosts. **macOS gotcha** and the one-line fix. |
| 16 | Apps we serve | 2 | CloudFront, ALB/NLB (opt-in policy), Front Door, App Service, GCP LB. Every hop is its own handshake. |
| 17 | Calls our apps make | 1 | OpenSSL 3.5, Go 1.24, Node 24.5, JDK 27 (not 25 LTS), .NET. Base images. Pinned curve lists. |
| 18 | Next: your SSH key | 3 | Real `ssh -v` from Dec 11. Commands. 10.6 on both ends. GitHub / GitLab status. |
| 19 | TLS certificates | 2 | Chrome P-256 CA distrust (Mar 15, 2027), 1 in 4, github.com. Merkle Tree Certificates early 2027. Nothing to harvest. |
| 20 | What Thoughtworks says | – | Rings, Adopt Nov 2026, quote, three points. |
| 21 | In closing | 3 | Thoughtworks: Adopt. **Me: ___ (David to decide)**. Now / Next. Closing line. URL. |

## Open questions for David

- Verdict on slide 21. Adopt overall, or split: Adopt key exchange, Assess identity?
- Keep all 21, or merge for time: 03 into 02, 05 into 04, 08 into 07, 10 into 11.
- Live demo on slide 15 (macOS before/after with `ssh -v`)?

## Facts to recheck before the talk

See [2026-12-17-ACTION-RESEARCH.md](2026-12-17-ACTION-RESEARCH.md). Recheck cloud rollout status, the GitHub and GitLab key support, FIPS 206 and HQC status, and the Windows built-in OpenSSH version.
