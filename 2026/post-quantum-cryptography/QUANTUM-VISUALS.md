# Quantum computing — visual handoff

Optional insertion into five-minute talk, not finished slides. Keep IBM Plex Mono and restrained color. 45–65 seconds: CPU/QPU (10s), H-H interference (15s), RSA period finding (20s), consequences (10s). Cut vendor detail before dropping the difference between KEX and signature.

- Show amplitude bars [1,0] -> [1/sqrt(2),1/sqrt(2)] -> [1,0]; animate +1/2+1/2 vs +1/2-1/2. Only then show measurement histogram. No negative probabilities.
- State dimension 2^n; measurement returns one n-bit string, not 2^n results.
- RSA toy modular powers 2^x mod 15: 1,2,4,8 repeated. Highlight period 4; QFT of toy periodic state has peaks at 0,4,8,12 on a 16-element grid; gcd results 3 and 5. Not a full Shor circuit.
- Scaling: label polynomial n^3 vs generic exponential 2^(n/2), separately explain GNFS subexponential factoring. No real-world dates from abstract curves.
- Logical qubit encoded in physical array; no universal fixed overhead. No implication current QPUs can crack RSA.
- News slide: two branches Nov 30 published lattice papers vs Dec 2/5 undisclosed findings. For galactic algorithm show scale 2^1000 vs rough 2^266 atom count, explicitly different quantities; not a measured crossover. Show timeline commitments, not evidence of confirmed ECC/RSA break.
- Hybrid slide: see HYBRID-CRYPTOGRAPHY.md for actual bytes, secret combiner and AND/OR semantics.
- HNDL: encrypted packets captured now, archive, hypothetical future key recovery; authentication forgery separate.

Avoid "tries all answers", "all problems exponential speedup", "PQC needs quantum hardware", "AI broke RSA", "hybrid doubles security bits". Use QUANTUM-COMPUTING.md and 2026-12-05-CRYPTO-NEWS.md as reference.
