# Cryptanalysis and migration — evidence ledger

As of 2026-12-05. Companion to NOTES.md. Update with dated evidence, not rumors. No claim of independent verification of mathematical proofs or undisclosed attacks.

## The crucial distinction: two separate discoveries

On Nov 30 Anthropic published four lattice papers and Lean formalizations. On Dec 5 Anthropic and OpenAI confirmed that their separate, privately disclosed findings affecting currently used cryptography are **unrelated** to those lattice papers and do not affect NIST PQ standards. They found mathematical weaknesses during unreleased-model testing in recent months; no affected algorithm names, exact costs, methods or discovery timeline published. The government was briefed, and its Dec 2 statement referred to these discoveries. Neither announcement confirms a practical break, or a quantum breakthrough. The labs say no immediate threat to the public; government says no immediate and widespread threat. Neither rules out a future or narrow high-value threat.

Primary sources: [joint labs statement, Dec 5](https://www.anthropic.com/news/joint-statement-cryptography), [ONCD/NSA/CISA, Dec 2](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/), [Anthropic papers](https://github.com/anthropics/formal-math/tree/main/lattices).

## Anthropic lattice papers (Nov 30)

The repository describes four papers:
1. Galactic quasi-polynomial quantum algorithms for integral and module lattices.
2. Reductions from approximate search SVP to SIS/SIVP and quantum reductions to LWE/GapSVP.
3. A converse of the dual attack and quantum equivalence of SIVP and LWE at small noise rates.
4. Classical construction of public-key encryption from GapSVP via a reduction to decision LWE.

Paper 1 provides quantum algorithms for specific structured lattice problems. Its asymptotic claim is quasi-polynomial in ring degree for fixed module rank, with conditions on degree, modulus, noise and instances. CIRG gives n^(poly(k) log n) ignoring polynomial factors, where n is ring degree and k module rank. ML-KEM and ML-DSA use ring degree 256; increasing security typically increases rank, not that degree. The asymptotic advantage does not transfer directly to the standardized parameter scaling. There is no demonstrated cheaper attack against the real standard parameters.

[CIRG assessment, Nov 30](https://cirg.org/statements/1/): Anthropic briefed several cryptographers Nov 16. Estimated work for even smallest standard parameters is far beyond 2^1000 quantum operations, worse than existing attacks. The group reports no improved classical attack on mainstream lattice systems in this collection, nor improved quantum attack on unstructured ones; other results bolster theoretical foundations of unstructured lattices. Recommends continuing PQ rollout, highest supported practical parameters, diverse hybrids and agility.

[Cloudflare analysis, Dec 1](https://blog.cloudflare.com/pq-is-still-safe/): estimates billions of logical qubits for a straightforward implementation, and galactic runtime; target parameters remain robust. Distinguish logical qubits from raw physical qubits. 2^1000 ~ 1.07e301; at a hypothetical trillion operations/sec this is ~3.4e281 years. This arithmetic is illustrative and not a hardware forecast. Comparing counts of atoms and operations illustrates magnitude only. Quasi-polynomial asymptotics do not mean practical. Lean checking is evidence about specified theorems, not evidence an attack has run or that every modeled assumption matches reality; repository documents formalization departures. No proof build was run in this research pass.

[UK NCSC, Dec 1](https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research): sees no practical threat from these papers, retains prior timeline guidance. [NIST, Dec 3](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security): remains confident in current PQ standards; accelerating migration and preparing revised classical deprecation timeline.

Earlier distinct Anthropic research: [Discovering cryptographic weaknesses with Claude](https://www.anthropic.com/research/discovering-cryptographic-weaknesses). HAWK candidate signature attack exploits structure, reduces effective security substantially, still exponential; HAWK is not ML-DSA. Also reduced-round LEA/Serpent results are not attacks on full standardized ciphers. Do not conflate with Nov 30 or Dec 5.

## RSA/ECC rumors and evidence

RSA-2048 (not RSA-2054) rumor circulated before Nov 30. [Reuters Nov 30](https://www.reuters.com/legal/government/ai-encryption-scare-ebbs-new-security-fears-emerge-2026-11-30/), [Aaronson Nov 30](https://scottaaronson.blog/?p=10405), [WIRED Dec 5](https://www.wired.com/story/ai-vagueposting-is-fueling-encryption-panic) trace speculation. Exact phrase "worse than RSA-2048" not verified as a primary quotation. No public practical RSA-2048 break substantiated by these sources. Do not treat a social media warning, anonymous rumor, or policy change as proof.

| Claim | Status |
|---|---|
| New AI-assisted weaknesses in current crypto | Confirmed by labs and government |
| Published lattice theorem | Public and subject to independent review |
| Practical ML-KEM/ML-DSA break | Not supported |
| RSA-2048 factorization or practical attack | Unverified rumor |
| Smaller ECC (P-256, X25519, Ed25519) weakened | Plausible inference, not public proof |
| RSA-3072/P-384 safe from undisclosed attack | Unknown; official interim guidance, not permanent guarantees |
| Nation-state exploitation of these specific new findings | Not established publicly |
| Existing traffic harvesting by adversaries | Explicit NSA assessment; attribution/scope not disclosed |

[Filippo Valsorda, Dec 2](https://words.filippo.io/nsa-advisory/) infers concern about 256-bit ECC from NSA inventory and interim recommendations. NSA advisory (document PP-26-4956, [official URL](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF), [accessible mirror](https://omb.report/downloads/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-national-security-systems-national-security-agency-central-security-service-press-relea/pdf)) reviewed as PDF: pages 1–2 flag weak curves/EdDSA/deprecated DH and recommend RSA-3072 or P-384 for roots when upgrading (RSA-2048 legacy exception); page 6 CNSA2 table uses ML-KEM-1024, ML-DSA-87, AES-256. This is NSS-specific. Official PDF server inaccessible in this pass; mirror visually inspected. Mozilla explicitly says discoveries not disclosed to it; its state-actor risk scenario is its own planning assumption.

## Timeline: announcements versus actual completion

| Date | Actor | Previous / new target or action |
|---|---|---|
| Nov 30 | Anthropic/CIRG | Papers and initial external assessment |
| Dec 1 | UK NCSC | Retains existing high-priority migration by 2031 in response to lattice papers, before Dec 2/5 news |
| Dec 2 | NSA / ONCD / CISA | Immediate acceleration; existing NSS support requirement for new commercial systems 2027, legacy phaseout 2030 (Oct 1 announcement). No blanket new deadline in Dec advisory. |
| Dec 3 | NIST | Revised, more aggressive classical deprecation timeline forthcoming; not yet a dated replacement |
| Dec 3 | Chrome | March 15 2027 planned distrust of ECDSA P-256 CA keys; encourages replacing P-256 leaf keys too; MTCs very early 2027 |
| Dec 3 | Mozilla | Hybrid KEX preferred; P-384 over X25519/P-256 for classical fallback; private PKI PQ authentication support; public WebPKI coordination |
| Dec 3 | Cloudflare | 2029 -> end 2027 full PQ; end 2026 critical components; Q1 2027 MTC issuance readiness; Q2 2027 PQ JWT, TLS and SSH interfaces; critical vendors by end 2027 |
| Dec 3 | Google and seven other companies | Support US guidance; Google reiterates 2029 company timeline, separate from Chrome's specific CA change |
| Dec 4 | Chrome Quantum-resistant Root Program | Policy notes accelerated MTC deployment and phased requirements |
| Dec 5 | OpenAI and Anthropic | Several years out -> H1 2027, critical systems earlier |

Sources: [NSA Oct 1](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4615285/nsa-announces-post-quantum-cryptography-measures-to-safeguard-national-security/), [NSA Dec 2](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/), [Chrome](https://blog.google/security/keeping-https-connections-safe-in-chrome/), [Mozilla](https://blog.mozilla.org/en/mozilla/post-quantum-transition/), [Cloudflare Project Quantum Leap](https://blog.cloudflare.com/project-quantum-leap/), [Google industry statement](https://blog.google/innovation-and-ai/technology/safety-security/post-quantum-cryptography-statement/), [Chrome root policy](https://googlechrome.github.io/chromerootprogram/cqrp/policy/), [NIST IR 8547 final October 27](https://csrc.nist.gov/pubs/ir/8547/final). Chrome public trust plans MTC rather than ordinary PQ X.509 roots. Dates are targets, not proof of cryptographic breaks. Cloudflare reports 73% of human connections; Mozilla 52% of its TLS handshakes using PQ KEX (different denominators).

## If different systems fail

- X25519/ECDH: past captured classically negotiated sessions could be decryptable if ephemeral secrets recovered. Strong symmetric encryption doesn't save a recovered session key.
- RSA/Ed25519/ECDSA signing: impersonation, forged software/JWT/SSH or CA certificates may be possible; does not by itself decrypt past ECDHE TLS 1.3 sessions. Legacy RSA key transport differs.
- CA key compromise can affect many relying parties; leaf key compromise has narrower scope. Certificate transparency/revocation and key rotation mitigate some consequences, not a broken underlying primitive.
- ML-KEM practical break: pure ML-KEM KEX affected, properly combined X25519MLKEM768 still hedges against classical adversaries if X25519 holds; not if both fail for that adversary. ML-DSA is separate.
- Both components of hybrid KEX fail: confidentiality no longer assured. Common implementation/RNG bugs can bypass mathematical diversity. See HYBRID-CRYPTOGRAPHY.md.

## Open research questions

Which algorithms and parameter ranges are actually affected by the undisclosed findings? Classical vs quantum resource needs? Work per target, parallelizability, precomputation, memory? Are attacks passive or require active queries? What are revised NIST dates? Are other national agencies changing guidance after Dec 5? How quickly can deployed public trust roots move? Watch official publications and independent cryptanalysis; no way to establish classified details from public sources. Recheck before talk. No claim of exhaustive private or social media coverage.
