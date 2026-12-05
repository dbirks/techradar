# Quantum computing — intuition for engineers

Companion to NOTES.md. A classical CPU controls a quantum processor using superconducting circuits, trapped ions, neutral atoms, photons or other physical systems. Gates manipulate quantum amplitudes; measurements yield classical results. A quantum computer is a different model, not a faster general CPU.

A qubit is a|0> + b|1>, complex amplitudes with squared magnitudes summing to 1. Measurement gives 0 with probability |a|² and 1 with |b|². Phase is why a qubit differs from a random coin. Hadamard H maps |0> -> (|0>+|1>)/sqrt(2) and |1> -> (|0>-|1>)/sqrt(2). Apply H twice without intermediate measurement: contributions to 0 add, those to 1 cancel, returning |0>. If measured between gates, final results are 50/50. This is interference.

Two qubits: H on first then CNOT produces Bell state (|00>+|11>)/sqrt(2); each result random but joint measurement in this basis correlated. A shared pure state cannot be factored into independent qubits. Correlations across bases demonstrate nonclassical behavior; no faster-than-light messaging.

n qubits have 2^n amplitudes, not 2^n readable answers. 20 -> 1,048,576 basis states; 300 -> ~2e90. Measurement gives one n-bit string. Algorithms exploit structured interference, not brute-forcing every password and reading them all.

## Why RSA and ECC break

RSA: multiply primes 61*53=3233; reversing a huge product is hard classically. RSA-2048 modulus has ~617 decimal digits. Factoring permits private key recovery. Shor (1994) reduces factoring to order finding. Toy example 2^x mod 15 repeats 1,2,4,8; period r=4. gcd(2^(r/2)-1,15)=3 and gcd(2^(r/2)+1,15)=5. Quantum modular exponentiation and Fourier sampling reveal information about the period; classical continued fractions and gcd recover factors, sometimes requiring retries. The toy period can be found classically; not a real attack. QFT analogy: transform repeating wave to frequency peaks. Ideal 16-state periodic superposition over 0,4,8,12 yields QFT probabilities 1/4 at those four frequency indices. Real circuits need large fault-tolerant resources.

ECC: public point Q=dG, private scalar d. Efficient doubling/addition forward, discrete log hard backward. Shor also solves discrete logs in polynomial time. RSA, finite-field DH, ECDH/X25519 and ECDSA/Ed25519 are all threatened, despite different math and roles.

| Algorithm | Scaling in input bit length |
|---|---|
| Trial division | exponential ~2^(n/2) |
| Best known general classical factoring (GNFS) | heuristic subexponential exp(O(n^(1/3)(log n)^(2/3))) |
| Shor factoring | polynomial, textbook gate count often O(n^3) |
| Generic ECC discrete log | ~2^128 group operations at 256-bit group order |
| Quantum discrete log | polynomial |
| k-bit exhaustive symmetric search | classical 2^k, Grover order 2^(k/2) queries |

Growth curves compare abstract work, not seconds. Classical factoring is not known provably hard; do not label brute force the best classical RSA attack. Grover is quadratic in search-space size, not a polynomial-time break of AES. AES-256 gives rough 128-bit query exponent ignoring enormous oracle/fault-tolerance costs. Secure hashes have differing preimage/collision bounds.

PQC runs on classical CPUs. ML-KEM module-LWE resembles noisy modular linear equations; ML-DSA relies on related module lattice problems. SLH-DSA uses hashes. Shor does not directly solve these problems. See dated news notes for Anthropic's separate lattice results and undisclosed classical-crypto concerns.

## Hardware reality

Physical qubits are noisy. Quantum error correction encodes logical qubits using many physical qubits, repeated syndrome measurements and fault-tolerant gates. Raw qubit count is not cryptanalytic capacity. Need sufficiently low logical error, depth, gates, connectivity, decoding and space-time resources. Historical conditional estimates for RSA-2048: [Gidney/Ekera 2021](https://doi.org/10.22331/q-2021-04-15-433) 20 million noisy qubits/eight hours; [Gidney 2025](https://arxiv.org/abs/2505.15917) under one million noisy qubits/under a week under stated assumptions. Neither is an actual machine or arrival forecast.

Sources: [Shor](https://arxiv.org/abs/quant-ph/9508027), [IBM quantum learning](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information), [NIST PQ FAQ](https://csrc.nist.gov/Projects/post-quantum-cryptography/faqs), [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final).
