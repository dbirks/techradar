# Hybrid cryptography — why it is not weakest-link security

Companion to NOTES.md. Protocol-level intuition for engineers; not a recipe to invent a custom cryptosystem.

## KEX: combine secrets, not alternative decryptions

TLS 1.3 X25519MLKEM768 (RFC 10024 §4.3) runs two exchanges in the same handshake. Client generates ephemeral X25519 and ML-KEM key pairs. Client sends X25519 public share and ML-KEM encapsulation key. Server generates its ephemeral X25519 share and encapsulates to the ML-KEM key; server returns its X25519 public share and ML-KEM ciphertext. Both derive the same two 32-byte shared secrets independently. The private keys and raw shared secrets do not cross the wire.

    X25519 shared secret (32B) ----+
                                  +--> concatenate (64B) --> TLS HKDF key schedule
    ML-KEM shared secret (32B) ----+                              |
                                                                 v
                                                        AEAD traffic keys

For this named group the concatenation order is ML-KEM first, then X25519, despite the group name. TLS 1.3 feeds this input into the existing HKDF-Extract/Expand key schedule (along with PSK/early secret if applicable, labels and transcript). Client and server derive direction-specific traffic secrets/keys. Application bytes are encrypted once with a symmetric AEAD (AES-GCM or ChaCha20-Poly1305), not separately encrypted with X25519 and ML-KEM. X25519 is not an encryption algorithm; ML-KEM encapsulates a shared secret rather than encrypting HTTP messages.

SSH RFC 10042 §2.4: K = HASH(K_PQ || K_CL); mlkem768x25519-sha256 uses SHA-256. Then the SSH key schedule derives session keys using K, exchange hash H and session ID. TLS and SSH have distinct transcript binding and encoding rules. Both sides must use the standardized algorithms and exact combiner.

## Threat model

| Classical component recovered | PQ component recovered | Passive secrecy from hybrid KEX, all else sound |
|---|---|---|
| No | No | Holds |
| Yes | No | Holds |
| No | Yes | Holds |
| Yes | Yes | Not assured |

Knowing 32 bytes of the 64-byte input does not reveal the other secret or the derived key. Under the combiner's security assumptions, the unknown component still supplies the entropy needed to make the output unpredictable. Not necessarily 512-bit security: output size, cipher, KDF, adversary capabilities, entropy and combiner proof bound the result. Goal is a hedge, not addition of security-bit ratings. If both components fail eventually, recorded traffic may be decryptable. A quantum adversary able to run Shor does not need classical protection from X25519; it relies on surviving PQ math.

Wrong construction: two ciphertexts of the same plaintext under two independently accepted keys, or encrypt the same AES key to two recipients with either sufficient to recover it. In those OR constructions breaking either opens the data. Another wrong pattern: advertise hybrid and classical choices, negotiate only classical, then claim hybrid protection. A protocol fallback is an alternative, not the combined group.

## Composite signatures: AND rather than OR

    same bound message --> sign with classical key ----+
                                                       +--> composite signature
                        --> sign with PQ key ----------+

    verify classical AND verify PQ --> accept

OpenSSH ssh-mldsa44-ed25519 combines ML-DSA-44 and Ed25519; verification must require both component signatures according to the composite format. Do not just concatenate arbitrary signatures in your application. Two unrelated authorized_keys entries normally permit either credential (OR); a classical alternate auth path can undo the policy. Similarly, certificate chains and trust anchors must be migrated, not merely leaf keys.

## Limits and active attacks

- A hybrid KEX does not automatically provide PQ authentication. A future attacker who can forge a classical server signature could impersonate a server in a new connection, run their own two exchanges with a victim, and know both secrets without breaking either KEX. TLS certificate validation and SSH host key verification bind identity and transcript.
- A passive recorder does not get the same power from a later signature compromise; past ephemeral KEX is separate.
- Common RNG failure, shared implementation bug, side channel, key leakage, compromised endpoint, transcript/negotiation flaw, or plaintext beyond a TLS terminator can defeat both components or bypass encryption.
- Classical fallback for old clients is not a hybrid. Inspect actual negotiated algorithms and require the hybrid where compatibility allows; do not disable host/certificate validation.
- Additional CPU, larger handshake and signatures, fragmentation and compatibility are real costs. Use reviewed protocol implementations and test.

## Diversity beyond ECC + lattice

Classical/PQ hybrid is useful now as a hedge against a classical weakness in one family. Long-term quantum hedge may need two PQ schemes from distinct assumptions (only when a supported standardized construction exists). Combining two lattice algorithms does not necessarily diversify the same underlying hardness assumption. Track code-based HQC (NIST selected in 2025 for standardization), hash-based SLH-DSA (standardized signatures), and unstructured-lattice alternatives such as FrodoKEM. These are not interchangeable drop-in TLS groups. Follow platform standards and parameter profiles; don't roll your own.

## Visual handoff

Show two incoming secret bars, each 32 bytes, into one 64-byte concatenation and a KDF, then one AES key. Color one component amber (classical) and one cyan (PQ). Dim classical bar to indicate attacker knows it; PQ bar stays hidden; KDF output remains unknown. Toggle both to known and output becomes recoverable. Beside it, show the wrong OR construction (same key wrapped twice, either sufficient) and correct composite signatures (two verify checks joined by AND). No chickens or locks-as-math metaphors. Use actual field lengths and explicit attacker knowledge, not a claim of doubled bit security.

## Standards

[RFC 10024 TLS hybrid groups](https://www.rfc-editor.org/rfc/rfc10024.html), [RFC 9954 TLS hybrid framework](https://www.rfc-editor.org/rfc/rfc9954.html), [RFC 8446 TLS key schedule](https://www.rfc-editor.org/rfc/rfc8446.html), [RFC 10042 SSH](https://www.rfc-editor.org/rfc/rfc10042.html), [NIST SP 800-227 KEM recommendations](https://csrc.nist.gov/pubs/sp/800/227/final), [SSH composite signatures](https://datatracker.ietf.org/doc/draft-ietf-sshm-composite-sigs/), [CIRG](https://cirg.org/statements/1/). TLS RFC 10024 specifies other groups SecP256r1MLKEM768 and SecP384r1MLKEM1024; do not equate supported group with CNSA compliance.
