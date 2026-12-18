# Foundation models for structured data — working research notes

Updated: 2026-12-16. Working material, not finished slides or an independent verdict. Assess is Thoughtworks' ring, not the presenter's. Most benchmark numbers below are self-reported by vendors or come from one leaderboard snapshot. Check each figure against the original source before it goes on a slide. The field moves monthly; re-check the leaderboard the week of the talk.

## Contents

- [Lightning talk](#lightning-talk)
- [What the blip says](#what-the-blip-says)
- [Three families under one name](#three-families-under-one-name)
- [Family 1: tabular in-context learners](#family-1-tabular-in-context-learners)
- [Family 2: models trained on your own event history](#family-2-models-trained-on-your-own-event-history)
- [Family 3: relational foundation models](#family-3-relational-foundation-models)
- [Adjacent: Cloudflare Clairic and "System One" models](#adjacent-cloudflare-clairic-and-system-one-models)
- [Evidence: do they beat gradient-boosted trees?](#evidence-do-they-beat-gradient-boosted-trees)
- [How to try it](#how-to-try-it)
- [Risks and caveats](#risks-and-caveats)
- [Timeline](#timeline)
- [Open questions and follow-up](#open-questions-and-follow-up)
- [References](#references)

## Lightning talk

Five minutes, mixed technical audience. Assume people know what a spreadsheet, a database table and "train a model" mean. Do not assume they know XGBoost or in-context learning.

Draft thesis: an LLM reads a prompt and continues it without retraining. These models do the same with a table: give them labelled rows and unlabelled rows, and they fill in the blank column in one forward pass. On small and medium tables they now beat tuned gradient-boosted trees. On very wide or very large tables, trees still win often.

| Time | Beat | What to convey |
|---|---|---|
| 0:00–0:40 | The data LLMs skip | Most business data is rows and columns (orders, payments, claims). LLMs are weak at numeric prediction over tables. Today's default is gradient-boosted trees plus feature engineering, one model per task. |
| 0:40–1:40 | A prompt made of rows | Labelled rows + unlabelled rows go in, predictions come out. No training loop, no hyperparameter search. Pretrained on millions of synthetic tables, not on your data. |
| 1:40–2:30 | The other meaning | Stripe, Nubank, Revolut, Visa, Mastercard pretrain a transformer on their own transaction history, then fine-tune for fraud, credit and churn. This is what the blip text describes. |
| 2:30–3:30 | Does it work? | TabArena: every single model above the best tuned GBDT is a foundation model. But trees still win on >100 features and on large, high-cardinality tables. Vendor numbers are self-reported. |
| 3:30–4:20 | Try it in an afternoon | `pip install tabicl` (BSD-3), or `AI.PREDICT` in BigQuery. Compare against your current XGBoost model on a holdout set. |
| 4:20–5:00 | Verdict | Assess: run a bake-off on one existing model. Watch licences (several weights are non-commercial), context limits and GPU cost. |

Candidate titles / openers (pick or riff):

1. "Your next churn model is a SQL function"
2. "In-context learning, but the prompt is a table"
3. "XGBoost has a new rival"
4. "Fill in the blank column"
5. "Stop training, start prompting (your tables)"

Possible demo: run TabICLv2 and XGBoost on the same public dataset, show fit time and accuracy side by side. Use captured output as fallback.

## What the blip says

Published 2026-11-04, Volume 35, Techniques, Assess. Paraphrase of the blip:

- Enterprise AI has focused on text and vision; much business data is still in relational databases.
- Foundation models adapt transformers to structured data by pretraining on an organization's event sequences and transaction logs, so they learn reusable representations of business behavior.
- Compared with gradient-boosted models, which need heavy feature engineering and retraining, one model can serve several downstream tasks with light fine-tuning.
- Named tools: TabPFN (Prior Labs) and TabFM (Google Research). Suggested uses: risk assessment, predictive analytics, customer retention.
- Ring rationale: business insight without complex feature pipelines.

Prior related blip: **TabPFN, Tools, Assess, April 2025.** That blip called TabPFN fast and accurate on *small* datasets, noted scalability problems on larger data and limited regression support. Both limits have largely moved since (see below), which is a good "what changed in 18 months" beat.

Observation: the blip text describes organization-specific pretraining on event logs (Family 2), but the two tools it names are general-purpose tabular in-context learners (Family 1). The talk should separate these, because adoption looks very different.

## Three families under one name

| | Tabular in-context learners | Your-own-history models | Relational foundation models |
|---|---|---|---|
| Examples | TabPFN, TabICL, TabFM, LimiX, SAP-RPT, Fundamental NEXUS | Stripe PFM, Nubank nuFormer, Revolut PRAGMA, Visa TransactionGPT, Mastercard LTM | KumoRFM |
| Pretrained on | Synthetic tables (mostly) | One company's transaction / event sequences | Public + synthetic relational databases |
| Input at prediction time | One flat table: labelled rows + query rows | A user's or card's event sequence | Several linked tables + a predictive query |
| Adaptation | None (in-context); optional fine-tune | Fine-tune or use embeddings as features | In-context; optional fine-tune |
| Who can use it | Anyone, today | Companies with billions of events and an ML platform team | Anyone with a relational schema (commercial) |
| Replaces | Per-task GBDT on a flat table | Hand-crafted behavioural features | Feature joins + flattening + per-task model |

## Family 1: tabular in-context learners

### How it works

- Treat the whole training set as the prompt. The model reads labelled rows and query rows together and outputs predictions (class probabilities, or a distribution for regression) in one forward pass.
- Pretraining data is synthetic: millions to hundreds of millions of random tables generated from structural causal models (random graphs of variables with random functions and noise). The model learns to do approximate Bayesian inference over "what process produced this table". No real benchmark data is needed for pretraining, which avoids test-set leakage.
- Architecture pattern: attention across columns (features) and across rows (samples). TabICL and TabFM first compress each row into one vector, then run in-context attention over row vectors; this cuts cost on large tables.
- "Fit" is cheap (store the data); "predict" is expensive (the training rows go through the network every time). This inverts the usual cost profile.

### Models

| Model | Publisher | First release | Latest (date) | Parameters | Weights / access | Licence |
|---|---|---|---|---|---|---|
| TabPFN | Univ. Freiburg (Hutter lab) → Prior Labs (SAP acquiring, May 2026) | Jul 2022 (arXiv; ICLR 2023) | TabPFN-4 (API, 2026-12-01); 3.5 (2026-09-15) | v1 26M · v2 7M clf / 11M reg · 2.5 11M / 10M · 3 53M / 58M · 3.5 220M (Fast 84M) · 4 not disclosed | pip `tabpfn`; HF; API; SageMaker / Azure | v2: Apache 2.0 + attribution. 2.5, 2.6, 3: non-commercial (research and internal evaluation). 4: API only, open weights planned 2027 |
| TabICL | Inria (SODA team) | Feb 2025 | TabICLv2 (Feb 2026) | v2: 27.6M clf / 28.5M reg | pip `tabicl` | BSD-3, no gating |
| Mitra | Amazon (AutoGluon team) | 2025 (paper arXiv Oct 2025, NeurIPS 2025; verify first release month) | Mitra-v2 (Sep 2026) | v1 72M · v2 75.7M | AutoGluon; HF | Apache 2.0 |
| LimiX | Stable AI + Tsinghua (Cui Peng) | 2025-08-29 (LimiX-16M) | LimiX-2 (2026-09-16) | 16M · 2M (Nov 2025) · LimiX-2 400M | HF | v1: Apache 2.0. LimiX-2: non-commercial |
| ConTextTab → SAP-RPT | SAP | Jun 2025 (arXiv; NeurIPS 2025) | RPT-1.5 GA, 1.6 | 16M trainable (base: 12 layers, d=768, weights shared across blocks; 172M if unshared) plus the all-MiniLM-L6-v2 text embedder; model card gives no count | SAP AI Core; `sap-rpt-1-oss` on HF | OSS: code Apache 2.0, checkpoints research / non-commercial only (trained on T4); RPT-1.5 / 1.6 commercial |
| TabDPT | Layer 6 (TD Bank) | Oct 2024 | v3 paper Jan 2026 | not stated in sources read | GitHub / HF | open weights (check licence) |
| TabFM | Google Research | 2026-06-30 | 1.0 | ~1.6B per model (classifier and regressor are separate) | HF + GitHub; BigQuery `AI.PREDICT` (preview) | TabFM Non-Commercial License v1.0 (code Apache 2.0) |
| NEXUS | Fundamental | Feb 2026 | — | not disclosed | AWS Marketplace / SageMaker JumpStart | commercial |

### Architecture and lineage

- **All table-native models above are transformers trained from scratch for tables.** None starts from an LLM. TabPFN-3's report says it was pretrained exclusively on synthetic data. NEXUS is the exception on architecture: TechCrunch reports it is not transformer-based.
- **Pretraining data.** Most use only synthetic tables from structural causal models (TabPFN v2: ~130M synthetic datasets; TabFM: hundreds of millions). Two use real data: ConTextTab/SAP-RPT (~2.18M real tables from the T4 corpus, plus text embeddings for column names and values) and TabDPT (real data, self-supervised). Mitra's contribution is a better *mix* of synthetic priors.
- **Family tree.** TabPFN (2022) started the line. TabICL added row compression (attention over one vector per row). TabFM says it combines both ideas: alternating row/column attention like TabPFN, then ICL over compressed rows like TabICL. TabPFN-3 also moved to row compression.
- **The LLM route, for contrast.** TabuLa-8B (Jun 2024, Univ. of Washington / mlfoundations) fine-tuned Llama 3 8B on ~4M real tables serialized as text. It can use world knowledge from column names, but its context fits only about 32 example rows. This is why the field moved to table-native models.
- **Do you train them on your data?** Not by default. `fit()` stores the rows; the weights do not change. Optional fine-tuning exists: TabPFN's `FinetunedTabPFNClassifier` / `Regressor` updates weights with gradient descent; Prior Labs suggests it when data is far from the pretraining prior (molecules, special sensor data). Mitra-v2's recipe fine-tunes and bags eight copies. Real-TabPFN-2.5 is a vendor-side fine-tune on real data.
- **Distillation.** TabPFN-2.5 offers a proprietary engine that turns the model into a small MLP or tree ensemble for fast production serving.

### Size comparison for the "what's inside" slide

Measured here (scikit-learn breast-cancer set, 569 rows × 30 features, 50/50 split, `XGBClassifier()` defaults, xgboost on a 2-core cloud VM): 100 trees, 516 nodes (208 splits, 308 leaves), about 700 learned numbers, fit 0.04 s, predict 0.001 s, accuracy 0.968, saved model 66 KB. An XGBoost model grows with data and settings: 1,000 trees of depth 6 can hold up to ~127,000 nodes.

| Model | Parameters | Note |
|---|---|---|
| XGBoost (demo above) | ~700 numbers | all learned from your rows |
| LimiX-2M | 2M | |
| ConTextTab / sap-rpt-1-oss | 16M trainable | shared weights; 172M if unshared |
| TabPFN v2 | 7M | |
| TabICLv2 | 28M | |
| TabPFN-3 | 53M | |
| Mitra-v2 | 76M | |
| LimiX-2 | 400M | |
| TabFM | ~1.6B | |
| TabuLa-8B (LLM route) | 8B | Llama 3 8B fine-tune |
| Llama 3.1 405B (open LLM, for scale) | 405B | |

Notes:

- TabPFN-4 claims a sub-quadratic architecture and new inputs (sample weights, group IDs, label reliability). It scored 1,984 Elo on TabArena, behind LimiX-2 at 1,994; Prior Labs says the top models are within error bars. All self-reported, single seed. Max features and parameter count are not disclosed.
- Prior Labs plans an open-source "Autofit" data-science agent as a Claude Code plugin. Possible aside.
- TabFM's ensemble mode (32 models with cross and SVD features, NNLS weighting, Platt scaling) is how it reaches the top of TabArena. Out-of-the-box TabFM is a separate entry. Be clear which one a number refers to.
- BigQuery TabFM switches to token-based pricing from 2026-10-30. Google positions it alongside, not instead of, BigQuery ML XGBoost.

## Family 2: models trained on your own event history

Same idea as an LLM, but the "text" is a stream of transactions. Each transaction becomes tokens (merchant, amount bucket, time gap, category). Self-supervised pretraining (next-event or masked-event prediction) produces an embedding per transaction or per customer. Teams then fine-tune, or feed the embedding into existing tabular models next to hand-built features.

| Company | Model | What is public |
|---|---|---|
| Stripe | Payments Foundation Model (May 2025) | Tens of billions of transactions, self-supervised. Card-testing detection on large merchants up 64% "practically overnight" (59% → 97% per press coverage). Some analyses note small or no gains for other use cases. |
| Nubank | nuFormer (paper Jul 2025) | GPT-style decoder over tokenized key-value transaction streams, blended with a DCNv2 tabular network at fine-tune time. Uses: credit, fraud, recommendations. Nubank says a 70% risk reduction for an equivalent population in credit. Came from the Hyperplane acquisition (Jul 2024). |
| Revolut + NVIDIA | PRAGMA (paper Apr 2026) | BERT-style encoder, 10M–1B params, ~24B events from ~26M users. Large backtest gains on credit and recommendations. **AML got worse (−47% F0.5)**: per-user models miss cross-user patterns; graph models still needed. Gains are backtests, not production. LoRA on 2–4% of params matches full training. |
| Visa Research | TransactionGPT (paper Nov 2025) | "3D" transformer over multi-modal, temporal, tabular payment data; billions of transactions; argues general tabular FMs do not fit this data. |
| Mastercard | Large tabular model (Mar 2026) | Billions of anonymised transactions, built with NVIDIA and Databricks. Goal: an insights engine for cyber, fraud, loyalty. Hybrid with existing models. |

Takeaways for the talk:

- This is the part the blip text actually describes. It is not a product you install; it is a platform investment for companies with very large event histories.
- Common pattern: embeddings go *alongside* existing features first, so teams can show lift on current models without replacing governance and serving.
- NVIDIA publishes a "Build Your Own Transaction Foundation Model" developer example, so the recipe is documented. Most consulting clients still lack the data volume.

## Family 3: relational foundation models

- Problem: tabular FMs need one flat table. Real data is several linked tables (users, orders, products). Flattening means joins, aggregates and time-window logic — the feature engineering these models promised to remove.
- KumoRFM (Kumo, from Jure Leskovec's group; Relational Deep Learning / RelBench lineage) treats the schema as a graph and predicts from linked tables directly. Users state the task in a predictive query language or natural language.
- KumoRFM-2 (Apr 2026) claims in-context results that beat supervised models on common benchmark tasks, plus fine-tuning, and scales to billion-row databases (v1 was in-memory only). Processing is pushed down to the database.
- Pretrained on public and synthetic relational data; no private enterprise data.
- Prior Labs lists multi-table relational reasoning as a research area, so expect overlap soon.

## Adjacent: Cloudflare Clairic and "System One" models

Not named in the blip. This is the presenter's addition. Clairic works in the other direction: it turns *unstructured* input into structured, typed values. It fits the talk as the step that makes the rows, and it shares the same idea: a small, single-pass model that gives typed answers with uncertainty, not free text.

**What it is**

- Announced 2026-10-19 as a preview on Workers AI (`@cf/cloudflare/clairic`). Authors: Alex Reneau, Michelle Chen, Kevin Flansburg.
- Cloudflare calls it a "System One extraction model", using Kahneman's fast/slow framing. System One models answer in one pass and generate no tokens. System Two models (LLMs) reason and write token by token.
- The term comes from TypeSafe's **Jev** decision model (2026-09-15). Cloudflare's own decision model **Clef** came out 2026-10-01 (reported as Apache 2.0, post-trained on Qwen base models — verify).
- Cloudflare's proposed split: **extract** (Clairic, values) → **decide** (Clef/Jev, pick from options you list, with probabilities) → **write** (LLM).

**Inputs and outputs**

- Input: a `state` (text, plus up to four images; PDFs added in the November release) and a map of `fields`, each with a type and optional plain-language instructions.
- Nine field types: `text` (span with offsets), `number`, `date`, `time`, `datetime`, `duration`, `list`, `estimate` (distribution between min and max), `forecast` (one estimate per future step).
- Four kinds of answer: extracted (copied span), computed (derived, e.g. price + tax), estimated (not stated but supported by evidence; median and 80% interval), forecasted.
- Every answer has `confidence` and `p_null` (probability the value is not in the input). A missing value returns `null` plus `guess`. Cloudflare says intervals are measured, not guaranteed.

**Numbers (Cloudflare's own tests)**

- Claims-processing demo: Clairic (extract) → Clef (decide) → GLM-5.3 (write reply) took 19.3 s end to end vs 61.7 s with GLM-5.3 doing all three, about 3.2× faster and 49% cheaper. Extraction: 0.46 s vs 16.1 s. Clairic's repair estimate was the same on every run; GLM's varied ($250, $250, $220).
- TSA checkpoint forecast, one day ahead for 21 days: 3.3% average error, 17 of 21 actuals inside the 80% interval. Cloudflare itself calls forecasting basic and not a replacement for time-series models.
- November release (blog 2026-11-18, per secondary coverage): open weights on Hugging Face for **Clairic (27B)** and **Clairic-flash (9B)**; new "parallel slot" decoding; internal text-extraction score 335/336 (preview: 295/336); median latency 358 ms / 155 ms. Price: $0.24 and $0.10 per million input tokens, no output charge. Licence not reported — check the model card.

**Independent check**

- Mariya Mansurova (TDS, 2026-11-20): 1,360 questions on synthetic A/B test reports in four languages. A general LLM ("Luna") was more accurate overall, most of all on arithmetic. With a 0.9 confidence cutoff, Clairic answered 72.8% of questions at 98% accuracy; the rest would go to the LLM. Clairic was up to 10× faster. Some confidently wrong answers (misread 1,297 as 1,997 in a chart). Forecasting MAPE 11.67% vs the LLM's 8.07%.

**How it relates to the tabular models**

| | Clairic | Tabular FMs (TabPFN, TabFM, TabICL) |
|---|---|---|
| Input | Unstructured: email, receipt, PDF, pasted CSV | A clean table: labelled rows + query rows |
| Output | Typed fields for *one* document | A prediction for *each* query row |
| Learns from | Pretraining + the document | Pretraining + your labelled rows (in context) |
| Strong at | Reading and light estimation | Prediction across many rows |
| Weak at | Multi-step arithmetic, aggregating many table rows, long forecasts | Wide tables, very large tables |
| Shared idea | One pass, typed answers, calibrated uncertainty, cheap compared with an LLM | same |

Possible pipeline for the talk (our composition, not a Cloudflare demo): email → Clairic → new row → tabular FM predicts churn/cost/fraud → Clef decides → LLM writes the reply.

Things to keep straight on the slides:

- Clairic does not replace a tabular FM. Cloudflare says aggregation across many rows is weak and recommends letting code do the math.
- Do not present it as part of the Thoughtworks blip.
- Overlap with the *structured output from LLMs* blip (folder `2026/llm-structured-outputs`): Clairic is pitched as an alternative to LLM structured outputs. One sentence is enough here.

## Evidence: do they beat gradient-boosted trees?

**TabArena** (living benchmark, AWS + Freiburg + Inria + others; NeurIPS 2025). 51 curated real datasets, classification and regression, Elo from head-to-head wins. The launch paper found GBDTs still strong, deep learning catching up with ensembling, and foundation models best on smaller datasets.

Independent snapshot (Sean Moran, Towards Data Science, July 2026, board as of 2026-07-15):

- Every single model above the best tuned + ensembled GBDT is a tabular FM. Only AutoGluon ensemble pipelines also sit above it.
- TabICLv2: ~28M params, Elo ~1575–1590; tuned + ensembled LightGBM: 1432. Author reproduced TabICLv2 within error bars for about $2 of GPU time (~2.1 GPU-hours).
- TabICLv2 beat the best tuned GBDT on 40 of 51 datasets.
- Prediction: 0.38 s per 1,000 rows on GPU vs 2.64 s for tuned+ensembled LightGBM. "Fit" ~100× faster than tuned GBDT. But default CatBoost on CPU (0.08 s / 1,000 rows) is the cheapest sensible option.

**Where trees still win** (same source, small samples, treat as hints):

- More than 100 features: TabICLv2 won 1 of 6.
- Larger tables: win rate fell from 89% (<3k rows) to 64% (>20k rows).
- High-cardinality categoricals (e.g. Amazon employee access dataset, 25% error gap).
- Routing between FM and GBDT by validation score did *worse* than the FM alone.

**Caveats**

- TabArena is i.i.d. classification and regression. Real business problems add time drift, leakage, joins, cost-sensitive thresholds. TabPFN-4's temporal-split numbers (BeyondArena) are self-reported.
- The leaderboard top changes every few months (TabFM in July, LimiX-2 in September, TabPFN-4 in December). Do not name a winner on a slide; show the trend.
- Benchmarks reward accuracy; production also cares about latency per prediction, GPU cost, explainability and model-risk sign-off.

## How to try it

All untested here; run before using on a slide.

Open weights, scikit-learn style (TabICLv2, BSD-3):

```python
from tabicl import TabICLClassifier

clf = TabICLClassifier()
clf.fit(X_train, y_train)   # stores the context; no gradient training
proba = clf.predict_proba(X_test)
```

TabPFN has the same `fit` / `predict` shape (`from tabpfn import TabPFNClassifier`). Check which weights version the installed package uses by default and its licence.

BigQuery (preview; label type picks classification vs regression):

```sql
SELECT *
FROM AI.PREDICT(
  TABLE `project.dataset.customers_labelled`,
  TABLE `project.dataset.customers_to_score`,
  label_col => 'churned'
);
```

`AI.EVALUATE` returns precision / recall / F1 or R² / MAE against a test set.

Suggested bake-off for a client: pick one existing GBDT model, freeze its feature table and holdout split, compare FM vs current model on the business metric, latency and cost. Include a time-based split.

## Risks and caveats

- **Licences.** TabPFN 2.5 / 2.6 / 3 weights are non-commercial: no production, no client deliverables, no internal commercial decisions without an enterprise licence. TabFM weights are non-commercial (TabFM Non-Commercial License v1.0), as are LimiX-2's. TabICLv2 (BSD-3) and `sap-rpt-1-oss` (Apache 2.0) are permissive.
- **Data leaves the building.** TabPFN-4 is API-only for now; SageMaker / Azure / SAP AI Core listed as coming soon. BigQuery keeps data in your warehouse.
- **Inference cost moves.** No training cost, but every prediction re-reads the context. Batch scoring of millions of rows needs GPUs or a managed service.
- **Context limits.** Even 1M–10M rows can be less than a full history; sampling the context is a modelling decision.
- **Wide tables and high-cardinality categoricals** remain weak spots.
- **Governance.** Credit and insurance models need explainability and model-risk documentation. "The model read the table" is harder to defend than a monotonic GBDT with SHAP plots. Ask vendors what explanation they give (SAP and Prior Labs claim explainability features — check what they are).
- **Not a fix for data quality or leakage.** Same feature table, same problems.
- **Family 2 is expensive.** Needs billions of events and a platform team; PRAGMA's AML result shows it is not universal.

## Timeline

| Date | Event |
|---|---|
| 2022 | TabPFN v1 paper (small classification tasks) |
| Jan 2025 | TabPFN v2 in *Nature* (verify date) |
| Apr 2025 | Thoughtworks: TabPFN, Tools, Assess |
| May 2025 | Stripe Payments Foundation Model |
| Jun 2025 | TabArena launched |
| Jul 2025 | Nubank nuFormer paper |
| Nov 2025 | TabPFN-2.5; Visa TransactionGPT paper |
| Feb 2026 | TabICLv2; Fundamental NEXUS launch |
| Mar 2026 | Mastercard large tabular model |
| Apr 2026 | KumoRFM-2; Revolut PRAGMA |
| May 2026 | TabPFN-3; SAP agrees to acquire Prior Labs (€1B+ over four years) |
| Jun 2026 | Google TabFM |
| Sep 2026 | TabFM in BigQuery (preview); LimiX-2 open weights; TabPFN-3.5; Mitra-v2; TypeSafe Jev (first "System One" model) |
| Oct 2026 | Cloudflare Clef (decision) and Clairic preview (extraction) |
| Nov 2026 | Thoughtworks: foundation models for structured data, Techniques, Assess; Clairic and Clairic-flash open weights |
| Dec 2026 | TabPFN-4 (API) |

## Open questions and follow-up

- Presenter verdict: Assess (agree) or Trial? Depends on whether a bake-off demo shows a clear win on a realistic dataset.
- Pull the current TabArena board the week of the talk; screenshot with date.
- Pick a demo dataset: public, ~5k–50k rows, <50 features, business flavour (churn, credit default). Captured output as fallback.
- Decide how much time Family 2 gets. It matches the blip text but is not actionable for most of the audience.
- Find one independent (non-vendor) result on a time-split business dataset.
- Check SAP-RPT and Prior Labs explainability claims.
- Visual idea: a table whose last column is blank, filling in cell by cell — same "autocomplete" metaphor as an LLM.
- Clairic: read the Nov 18 Cloudflare post directly (only secondary coverage so far); confirm licence of the open weights; confirm Clef licence and base model.
- Clairic placement: pipeline synthesis near the end (current storyboard) or early as "first, get data into rows".

## References

- Thoughtworks blip: https://www.thoughtworks.com/radar/techniques/foundation-models-for-structured-data
- Thoughtworks TabPFN blip (Apr 2025): https://www.thoughtworks.com/radar/tools/tabpfn
- Google Research, Introducing TabFM: https://research.google/blog/introducing-tabfm-a-zero-shot-foundation-model-for-tabular-data/
- Google Cloud, TabFM in BigQuery: https://cloud.google.com/blog/products/data-analytics/tabfm-adds-predictive-ml-to-bigquery
- BigQuery AI.PREDICT reference: https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-predict
- TabPFN GitHub: https://github.com/PriorLabs/TabPFN
- TabPFN-3 model card: https://huggingface.co/Prior-Labs/tabpfn_3
- TabPFN-2.5 paper: https://arxiv.org/abs/2511.08667
- TabPFN-3 technical report: https://arxiv.org/abs/2605.13986
- TabPFN-3.5 technical report (model sizes across versions): https://arxiv.org/pdf/2609.17895
- TabPFN v2 parameter count (7.24M): https://arxiv.org/pdf/2605.06510
- Prior Labs fine-tuning docs: https://docs.priorlabs.ai/capabilities/fine-tuning
- Prior Labs many-class docs: https://docs.priorlabs.ai/capabilities/many-class
- Mitra classifier: https://huggingface.co/autogluon/mitra-classifier · Mitra-v2: https://arxiv.org/abs/2609.04540
- LimiX repo: https://github.com/limix-ldm-ai/LimiX
- ConTextTab paper: https://arxiv.org/abs/2506.10707
- TabDPT paper: https://arxiv.org/abs/2410.18164
- TabuLa-8B paper: https://arxiv.org/abs/2406.12031 · model: https://huggingface.co/mlfoundations/tabula-8b
- TabFM model card: https://huggingface.co/google/tabfm-1.0.0-pytorch · size (~1.6B) per NVIDIA SDM docs: https://nvidia.github.io/structured-data-models/api/generated/sdm.models.TabFM
- TabPFN-4 coverage (MarkTechPost): https://www.marktechpost.com/2026/12/02/prior-labs-tabpfn-4-tabular-foundation-model-10-million-rows/
- Prior Labs overview: https://priorlabs.ai/llms.txt
- TabICLv2 paper: https://arxiv.org/abs/2602.11139 · code: https://github.com/soda-inria/tabicl
- LimiX-2: https://huggingface.co/stableai-org/LimiX-2
- SAP-RPT: https://www.sap.com/products/artificial-intelligence/sap-rpt.html · OSS: https://huggingface.co/SAP/sap-rpt-1-oss
- Fundamental NEXUS on SageMaker: https://aws.amazon.com/blogs/machine-learning/fundamentals-large-tabular-model-nexus-is-now-available-on-amazon-sagemaker-jumpstart/
- TechCrunch on Fundamental: https://techcrunch.com/2026/02/05/fundamental-raises-255-million-series-a-with-a-new-take-on-big-data-analysis/
- TabArena paper: https://arxiv.org/abs/2506.16791 · leaderboard: https://tabarena.ai
- Sean Moran, "Tabular LLMs" (TDS, Jul 2026): https://towardsdatascience.com/tabular-llms-an-introduction-to-the-foundation-models-that-predict-your-spreadsheet
- KumoRFM-2 paper: https://arxiv.org/abs/2604.12596
- Stripe Sessions 2025 announcement: https://stripe.com/newsroom/news/sessions-2025
- Nubank nuFormer: https://building.nubank.com/how-nubank-uses-transformers-to-model-financial-habits-at-scale/ · paper: https://arxiv.org/abs/2507.23267
- Revolut PRAGMA write-up: https://philippdubach.com/posts/inside-pragma-revoluts-foundation-model-for-banking/
- Visa TransactionGPT: https://arxiv.org/abs/2511.08939
- Mastercard LTM: https://www.mastercard.com/us/en/news-and-trends/stories/2026/mastercard-new-generative-ai-model.html
- Cloudflare, Introducing Clairic: https://blog.cloudflare.com/clairic-extraction-model/
- Cloudflare, Introducing Clef: https://blog.cloudflare.com/clef-decision-models/
- Clairic open-weights release coverage (Jawlah): https://jawlah.co/en/68434
- Mariya Mansurova, Clairic confidence-routing test (TDS, Nov 2026): https://towardsdatascience.com/clairic-hit-98-accuracy-on-728-of-questions-via-confidence-scores
- NVIDIA, Build Your Own Transaction Foundation Model: https://developer.nvidia.com/blog/build-your-own-transaction-foundation-model-for-financial-intelligence/
