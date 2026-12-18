# Post-quantum cryptography

Standards: https://csrc.nist.gov/projects/post-quantum-cryptography

Tech Radar: https://www.thoughtworks.com/en-us/radar/techniques/post-quantum-cryptography

**Assessment:** Adopt (November 2026, Volume 35)

Post-quantum cryptography (PQC) replaces public-key algorithms that are vulnerable to future quantum computers. For developers, there are two main changes: how we establish encryption keys (ML-KEM), and how we prove identities and sign things (ML-DSA or other suitable PQ signatures). The symmetric encryption that protects application data does not generally need to change.

The December 2, 2026 NSA advisory and the December 5 OpenAI/Anthropic joint statement add urgency: researchers found mathematical weaknesses in existing cryptography with the help of AI. The exact affected algorithms and attack costs have not been disclosed. The companies say the findings do not affect NIST's PQ standards.

<!-- Assessment is Thoughtworks' rating, not the presenter's independent verdict. -->

## Presentation

Working thesis: Adopt hybrid post-quantum key exchange now, and accelerate the migration of authentication and signing. Make cryptography replaceable rather than hardcoding today's algorithms.

Five-minute lightning talk for software and infrastructure engineers. Slides: https://dbirks.github.io/techradar/2026/post-quantum-cryptography/ (source in [slides/](slides/), 16 slides, draft).

## Working material

- [Research notes and five-minute lightning talk outline](NOTES.md)
- [Slide storyboard v3](STORYBOARD.md)
- [What to do now: clouds, runtimes, SSH, certificates (Dec 17)](2026-12-17-ACTION-RESEARCH.md)
- [Terminal demos and configuration examples](DEMO.md)
- [Live field notes from a December 11 ML-DSA/ML-KEM SSH session](2026-12-11-FIELD-NOTES.md)

## Recent announcements

- [NSA: immediate transition to PQC](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) — December 2, 2026
- [Filippo Valsorda: What to Make of the NSA Advisory](https://words.filippo.io/nsa-advisory/) — December 2, 2026
- [Chrome: Keeping HTTPS Connections Safe](https://blog.google/security/keeping-https-connections-safe-in-chrome/) — December 3, 2026
- [Mozilla: Accelerating our post-quantum transition](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) — December 3, 2026
- [OpenAI and Anthropic joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/) — December 5, 2026
