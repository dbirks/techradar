# Quantum cryptanalysis resource estimates — December 2026

Updated 2026-12-05. Companion to QUANTUM-COMPUTING.md. These are selected published architecture-dependent projections, not attacks that have been executed or a deadline forecast.

| Study | Target | Modeled resource | Modeled time |
|---|---|---|---|
| [Gidney/Ekerå 2019 preprint, 2021 publication](https://arxiv.org/abs/1905.09749) | RSA-2048 | 20 million noisy physical qubits, planar superconducting surface-code model | 8 h |
| [Gidney May 2025](https://arxiv.org/abs/2505.15917) | RSA-2048 | <1 million noisy physical qubits, improvements to arithmetic and fault-tolerant layout | <1 week |
| [Babbush et al. March 2026 / PRX Quantum](https://arxiv.org/abs/2603.28846) | secp256k1 discrete log | <500k physical superconducting qubits; logical circuits ~1200/90M Toffoli or ~1450/70M | minutes |
| [September 2026 trapped-ion study](https://arxiv.org/abs/2609.05625) | secp256k1 discrete log | ~20k physical qubits, compiled fault-tolerant trapped-ion architecture | ~26 days per attempt |
| [October 2026 cat-qubit study](https://arxiv.org/abs/2610.37839) | RSA-2048 | 22,593 modeled cat qubits, strongly biased noise | 3.14 days |

2019 and 2025 superconducting models use assumptions around 0.1% physical gate error, 1 µs cycle and 10 µs reaction time. Cat-qubit study assumes 1 µs correction cycle, 10 µs reaction time, phase-flip probability 5e-4 and no bit flips in its circuit noise model. Compare the actual noise model, connectivity, speed, runtime, code, success probability and resource definitions. Fewer qubits with longer runtime is a time-space tradeoff, not necessarily a strictly better machine. Cat qubits, trapped ions and superconducting surface-code devices are not fungible units. Exact estimates for secp256k1 are not estimates for Ed25519 or X25519, even though Shor applies to their groups too.

October 2026 [resource estimation uncertainty preprint](https://arxiv.org/abs/2610.10490) reports that propagating observed large-array error rates rather than conventional 1e-3 point assumptions makes estimated physical qubit requirements much wider and increases its median estimate. This is a useful reminder to avoid single numbers as predictions. No independent verification of architecture simulations was performed.

## Error correction intuition

A physical qubit is a physical quantum system. A logical qubit is protected quantum information encoded in many physical systems. Syndrome measurements detect error information without directly reading the protected value. Quantum error correction is not simply cloning the qubit; arbitrary unknown states cannot be cloned. Surface-code distance and other code choices set a tradeoff between overhead and logical error. Non-Clifford resources, decoding, correlated errors, gate connectivity and depth matter.

Illustrative independent-error probability: P(zero errors)=(1-p)^N ~ exp(-pN). 100 million operations at p=1e-9 give ~90.48% chance of no errors; at p=1e-8 ~36.79%. This is not the probability of algorithmic success, nor a realistic correlated fault model; some faults need not affect results, and logical protection changes p.

[IBM November 11, 2026 Starling roadmap](https://www.ibm.com/quantum/blog/path-to-ibm-quantum-starling): target 200 logical qubits and 100 million hard operations in 2029, with qLDPC architecture. This is a company target rather than a delivered cryptanalytic machine, and not directly comparable to every circuit's gate count. No public practical RSA-2048 or deployed ECC break demonstrated by these cited resource papers.

A useful talk distinction: two curves move — available hardware capability increases, and required attack resources decrease through algorithmic improvements. An actual CRQC requires both to meet with enough reliable depth and throughput. Do not extrapolate Moore's law or raw qubit counts to a date.

## Planning and threat model

An attack estimate typically concerns one target key, one attempt, not the entire internet simultaneously. Reuse of long-lived CA and signing keys increases blast radius; per-session ephemeral keys generally require per-session attack work in HNDL (unless shared material or structural/precomputation attack changes that). Costs and attacker priorities are key to risk assessment. Classical AI-assisted cryptanalysis is a separate risk from these fault-tolerant quantum resource studies. See [THREAT-MODEL.md](THREAT-MODEL.md).
