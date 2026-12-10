---
name: structural-intuition
description: Build intuition for technical or scientific concepts through faithful geometric and structural representations, concrete mechanisms, and small worked examples. Use when learning, explaining, or preparing technical talks.
---

# Teach for structural intuition

The goal is a mental model that lets the learner reason about the real system and predict its behavior, not merely repeat a definition.

- Start with the smallest set of entities, their actual state, and the relationships between them. Explain what changes, what causes the change, and what is preserved.
- Prefer geometry when it faithfully represents the subject: vectors, coordinates, rotations, projections, trajectories, dimensions, topology, or graphs. For systems, use actual components, boundaries, data flows, dependencies, and state transitions. Label what each visual element represents.
- Prefer a literal representation of the mechanism over an analogy from an unrelated domain. Use analogies sparingly, explicitly marking where they stop being accurate. Do not force a geometric or three-dimensional picture onto something it cannot faithfully represent.
- Show a minimal concrete example, then change one thing and trace the consequence. Contrast with the familiar baseline to reveal the key difference. Connect that difference to why the technology matters.
- Introduce precise terminology and equations as they become useful. Distinguish physical objects, mathematical representations, and observations; label idealizations, omitted dimensions, and limitations.
- For a diagram, make relationships and transformations visible rather than decorative. Prefer small successive frames or animation when change is the point. In speech, describe the same geometry in plain language without requiring a screen.
- Keep each explanation focused on one conceptual step. Let the learner's questions determine the next step. Test understanding by inviting a prediction or explanation, not merely asking whether it makes sense.

## Example: quantum interference

Represent complex probability amplitudes as arrows on a plane. Length represents magnitude; direction represents phase. Add the arrows for indistinguishable alternatives leading to the same outcome, then square the magnitude of the sum to obtain its probability. Show equal arrows reinforcing when aligned and canceling when opposed. Explain that the arrows represent mathematical amplitudes, not physical directions or electromagnetic fields. This exposes the mechanism rather than saying a quantum computer simply tries every answer at once.

For a talk, leave the audience with a compact, accurate model they can reconstruct and use to reason about a new example.
