# Foundation models for structured data

Tech Radar: https://www.thoughtworks.com/en-us/radar/techniques/foundation-models-for-structured-data

**Assessment:** Assess (November 2026, Volume 35)

Foundation models for structured data apply transformer models to tables, event sequences, and transaction logs instead of text or images. A model pretrained on this kind of data learns representations that several prediction tasks can share. Compared with gradient-boosted trees, the goal is less feature engineering and less retraining for each new task.

<!-- Assessment is Thoughtworks' rating, not the presenter's independent verdict. -->

## Tools named in the blip

- TabPFN: https://github.com/PriorLabs/TabPFN (previous blip: [Tools, Assess, April 2025](https://www.thoughtworks.com/radar/tools/tabpfn))
- TabFM: https://research.google/blog/introducing-tabfm-a-zero-shot-foundation-model-for-tabular-data/

## Presentation

Slides: https://dbirks.github.io/techradar/2026/foundation-models-for-structured-data/ (source: [slides/](slides/index.html)). Use the arrow keys or a clicker; press F for full screen; drag a 3D scene to rotate it.

**My take:** Assess, the same as Thoughtworks. Try a tabular foundation model in a bake-off against your current tree model; check the licence before you use one at work.

## Working material

- [NOTES.md](NOTES.md): research notes (three families of models, evidence vs gradient-boosted trees, licences, draft talk outline).
- [STORYBOARD.md](STORYBOARD.md): slide list and slide text (v4; the deck follows it).
