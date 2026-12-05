# Cryptographic mathematics — ECC, lattices and ML-KEM

Updated 2026-12-05. Companion to [QUANTUM-COMPUTING.md](QUANTUM-COMPUTING.md), [HYBRID-CRYPTOGRAPHY.md](HYBRID-CRYPTOGRAPHY.md) and [2026-12-05-CRYPTO-NEWS.md](2026-12-05-CRYPTO-NEWS.md). Toy examples for intuition, not cryptographic implementation guidance.

## ECC: a finite group, not a smooth curve on a computer

Over real numbers a Weierstrass curve has the form y²=x³+ax+b. Point addition: chord through P and Q intersects at a third point; reflect its y-coordinate. For doubling use tangent. Point at infinity O is identity. Over a finite field do the arithmetic modulo a prime p, using modular inverse for division. The curve is a discrete set, not a continuous graph. Ed25519 and X25519 use different representations (Edwards and Montgomery), not this exact toy curve.

Toy E: y²=x³+2x+2 (mod 17), G=(5,1), group order 19 including O. Point table:

| d | dG | d | dG |
|---:|---|---:|---|
| 1 | (5,1) | 10 | (7,11) |
| 2 | (6,3) | 11 | (13,10) |
| 3 | (10,6) | 12 | (0,11) |
| 4 | (3,1) | 13 | (16,4) |
| 5 | (9,16) | 14 | (9,1) |
| 6 | (16,13) | 15 | (3,16) |
| 7 | (0,6) | 16 | (10,11) |
| 8 | (13,7) | 17 | (6,14) |
| 9 | (7,6) | 18 | (5,16) |

Doubling G: slope (3*5²+2)/(2*1)=77/2 modulo 17=13; x=13²-2*5 mod17=6; y=13*(5-6)-1 mod17=3. Scalar multiplication uses double-and-add, so work grows with scalar bit length, not numeric scalar magnitude. Q=dG is easy forward, hard to reverse for suitable real groups. Generic Pollard rho scales as roughly sqrt(group order). Shor solves the discrete log in polynomial time on a suitable fault-tolerant QPU.

Toy ECDH: Alice chooses a=5 and publishes A=5G=(9,16). Bob chooses b=7 and publishes B=7G=(0,6). Alice computes aB; Bob computes bA; both equal 35G=16G=(10,11). Private scalars stay local; protocol derives symmetric key material from the shared point. Public values alone don't expose the private scalars at real parameters. An attacker solving discrete log for an ephemeral share can reconstruct that session secret; authentication remains a separate problem.

Visual: draw 17×17 grid, plot actual discrete points, label G and move d from 1 to 18. The output jumps around the grid. Show real-curve chord only as introduction, not as the actual finite-field calculation. Source: [worked curve example](https://timurmanjosov.com/en/blog/elliptic-curve-group-law/), [NIST SP 800-186](https://csrc.nist.gov/pubs/sp/800/186/final), [RFC 7748](https://www.rfc-editor.org/rfc/rfc7748).

## Lattices: different computational assumptions

A lattice is the integer span of independent basis vectors; e.g. b1=(4,1), b2=(2,3). Draw all i*b1+j*b2 for small integers. SVP: shortest nonzero lattice vector. CVP: closest lattice point to a target not necessarily on the lattice. Hardness depends on dimension, representation, approximation factor and other parameters; not all lattice problems or instances are hard. LWE is related via reductions, not identical to finding nearest points in a two-dimensional drawing.

Learning With Errors: public random matrix A and vector b=As+e mod q. Secret s and small noise e are unknown. Without e, sufficient independent equations can be solved by Gaussian elimination. With unknown errors, exact linear algebra doesn't directly recover s. Under suitable parameters, recovery/distinguishing is believed hard.

Toy q=17, s=(3,5):
| A row | As mod17 | error | b |
|---|---:|---:|---:|
| (2,1) | 11 | +1 | 12 |
| (1,3) | 1 | -1 | 0 |
| (4,2) | 5 | 0 | 5 |
| (3,4) | 12 | +1 | 13 |

This tiny, deliberately dependent example is not a secure sample generator or evidence of hardness. Visual: display matrix, vector, errors and resulting public vector. Toggle errors to show why exact linear algebra no longer suffices.

## How the legitimate recipient can decode

Schematic algebra of ML-KEM's internal K-PKE component, ignoring encoding/compression details. All operations in an appropriate modular ring. Keygen chooses A, small s and e, public t=As+e. Encryptor chooses small r, e1, e2; constructs u=A^T r+e1, v=t^T r+e2+Encode(m). Recipient computes:

v-s^T u = Encode(m)+e^T r+e2-s^T e1.

The large terms s^T A^T r cancel because the recipient knows s. Small residual noise remains. A message bit can be represented by a residue near 0 or q/2; decode by modular rounding. For q=3329, 0 and 1665 are representative encoded values. A noise slider on a circle illustrates decoding margins; the exact boundaries and compression behavior belong to FIPS 203, not the drawing. Real KEM uses polynomial arithmetic, NTT, sampling distributions, compression and a Fujisaki–Okamoto-style transformation including hashing, ciphertext re-encryption/checking and implicit rejection to achieve chosen-ciphertext security. NIST explicitly prohibits standalone use of K-PKE. Use vetted ML-KEM implementations, not this toy algebra. ML-DSA has separate signature construction and assumptions (including module-SIS-related problems), not an encrypt/decrypt variant of ML-KEM.

## What 768 means

FIPS 203 uses Rq = Z_3329[X]/(X^256+1). All variants fix ring degree 256, modulus 3329; module rank k and noise/compression parameters differ.

| Parameter | 512 | 768 | 1024 |
|---|---:|---:|---:|
| Rank k | 2 | 3 | 4 |
| Coefficients in secret vector | 512 | 768 | 1024 |
| Encapsulation key bytes | 800 | 1184 | 1568 |
| Decapsulation key bytes | 1632 | 2400 | 3168 |
| Ciphertext bytes | 768 | 1088 | 1568 |
| Shared secret bytes | 32 | 32 | 32 |
| NIST category | 1 | 3 | 5 |

NIST categories are comparison targets, not simply exact bit counts. The number in the variant name is not a symmetric key length. In hybrid TLS X25519MLKEM768 the public shares/ciphertexts add 1184 and 1088 bytes respectively to the corresponding 32-byte X25519 shares, excluding framing. KEM produces a 32-byte secret; actual app bytes use symmetric AEAD. [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) §3.2 and §8 Tables 2–3, PDF printed pp13,39 visually checked. [RFC 10024](https://www.rfc-editor.org/rfc/rfc10024.html).

Anthropic's published Nov 30 algorithm has quasi-polynomial asymptotic scaling for certain structured lattice problems with rank fixed and degree increasing, but does not obtain the same scaling for the standard parameter increase (degree fixed, rank increases). [CIRG](https://cirg.org/statements/1/) estimates attack cost even on smallest standardized sets far beyond 2^1000 quantum operations. No practical break demonstrated. This is unrelated to the undisclosed findings in the [Dec 5 joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/).
