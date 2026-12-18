# Post-quantum cryptography: storyboard v3

Built as `slides/index.html` (16 slides). v3 is a rewrite from David's Dec 17 outline: news, the risk, harvest now, the three hard problems, the names, hybrid, then TLS (apps we host, calls from our apps) and SSH (key exchange, is Ed25519 OK, new keys), Thoughtworks, closing.

Writing rules for this deck: plain words, short sentences, present tense, "you". Loosely ASD-STE100 and the Google developer documentation style guide. No taglines, no clever subtitles, no "X, not Y" lines.

Look: black, white, yellow and aquamarine. Yellow = classical, aquamarine = post-quantum. Cross-hatch shading on the 3D (`pqcrender.js`, style `hatch`) and on a few bars.

| # | Slide | Steps | On it |
|---|---|---|---|
| 01 | Title | – | 3D padlock, hatched. Winter 2026 · Tech Radar. Thoughtworks Radar: Adopt · 5 min |
| 02 | In the news | 7 | News cards: Nov 30 Anthropic lattice papers · Dec 2 NSA · Dec 2 joint statement (8 companies) · Dec 3 Chrome P-256 CAs · Dec 5 OpenAI and Anthropic joint statement · "RSA-2048 is broken", stamped RUMOR |
| 03 | What is the risk? | 3 | A large quantum computer breaks RSA and elliptic curves. AES is fine with 256-bit keys. About 1,000 qubits today vs under 1,000,000 needed (Gidney). Not faster at everything. December moved the date up. |
| 04 | Harvest now, decrypt later | 2 | 3D: traffic copied to the attacker's storage. 10 years of secrecy = at risk now. X + Y > Z. |
| 05 | RSA, elliptic curves and lattices | 1 | 61 × 53. Q = k·P. A·s = b (easy) vs A·s + e = b (hard, random noise), nearest grid point, 768 dimensions. Shor row. |
| 06 | Old and new algorithms | 2 | Word cloud swirls, sorts into key exchange / signatures / encrypting data, then splits today vs post-quantum. |
| 07 | What the names mean | 2 | ML-KEM, ML-DSA, X25519, Ed25519 full names. 768 = 3 × 256. 44 = 4 × 4. Names you will see: X25519MLKEM768, mlkem768x25519-sha256, ssh-mldsa44-ed25519. |
| 08 | Hybrid: you have to break both | 4 | X25519 + ML-KEM-768, Ed25519 + ML-DSA-44. Truth table steps. Why keep the elliptic curve. |
| 09 | TLS: how the key exchange is chosen | 4 | Client hello / server hello, new vs older server. 52% Firefox, 73% Cloudflare. TLS 1.3 alone is not post-quantum; how to check. |
| 10 | TLS: apps we host | 2 | AWS, Azure, GCP table. Self-hosted: nginx + OpenSSL 3.5, Caddy 2.10, Traefik (Go 1.24). Each hop is separate. |
| 11 | TLS: calls from our apps | 1 | OpenSSL 3.5, Go 1.24, Node 24.5, JDK 27 (not 25 LTS), .NET. Base images. Hard-coded curve lists. |
| 12 | SSH: key exchange | 3 | 9.0 Apr 2022 → 9.9 Sep 2024 → 10.0 Apr 2025 → 10.1 Oct 2025. The exact 10.1 warning. Check command. macOS fix. |
| 13 | Is an Ed25519 key still OK? | 3 | What key exchange, host key and user key each do. Recorded traffic stays safe; a live quantum attacker could impersonate. Replace keys before large quantum computers exist. |
| 14 | SSH: new keys | 3 | 10.6 on both ends. ssh -Q, ssh-keygen, ssh-copy-id. Permission denied trap. Two ssh -v lines. GitHub / GitLab / Azure DevOps. |
| 15 | What Thoughtworks says | – | Adopt, Nov 2026. Quote. Three points. |
| 16 | In closing | 2 | Me: Adopt · Thoughtworks: Adopt. Now / Next. URL. |

## Cut from v2

Eight-companies slide, "galactic" slide, evidence table (kept as the RUMOR card), qubit amplitude bars, "quantum resistant" table, three-jobs lanes, TLS certificates slide, SLH-DSA.

## Facts to recheck before the talk

See [2026-12-17-ACTION-RESEARCH.md](2026-12-17-ACTION-RESEARCH.md).
