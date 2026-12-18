# Foundation models for structured data — storyboard v2 (draft)

Slide list and slide text. Not built yet. The format follows the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide. Background first, then the technology, then Thoughtworks, then the presenter's verdict.

Writing style: loosely ASD-STE100. Short sentences, active voice, plain verbs, technical terms where they help. All data is fictional unless a source is named. Numbers come from [NOTES.md](NOTES.md); check each one before the slide is final.

**Changes in v2**

- New spine: **"Looks like XGBoost. Works like an LLM."** Slide 4 shows the same code; slide 5 shows the different inside; slide 6 shows the size.
- New slide 4 (same code) and slide 6 (what's inside: size, pretraining, no training on your data).
- Slide 7 (the models) now lists publisher, first release, parameters, architecture and what it learned from.
- The "Why not ask an LLM?" slide is now optional (✂).
- Clairic (slide 10) stays, marked as a candidate to cut or shrink to one line.

## Running example

One table runs through the deck, as the single metric did in the VictoriaMetrics deck. Still the churn table; it can change to an anonymised oil-analysis table (lab readings in, diagnosis code out) if that example is used.

| customer | tenure_mo | plan | tickets_90d | late_pays | churned |
|---|---|---|---|---|---|
| c-1001 | 34 | pro | 0 | 0 | no |
| c-1002 | 3 | basic | 4 | 2 | yes |
| c-1003 | 18 | basic | 1 | 0 | no |
| c-1004 | 7 | pro | 3 | 1 | **?** |
| c-1005 | 26 | basic | 0 | 1 | **?** |

## Slide list

13 slides, 300 s, about 23 s each. Optional slides are marked ✂.

| # | Slide | Figure idea |
|---|---|---|
| 1 | Title | 3D table; the last column is empty, cells fill in one by one |
| 2 | Most business data is rows and columns | The example table, with three more table names behind it |
| 3 | How we predict today | Pipeline: tables → features → train → tune → deploy, ×1 per question |
| 4 | Same code | XGBoost and TabPFN side by side; only the import changes |
| 5 | Different inside | Left: trees grow from your rows. Right: rows go into a pretrained network as a prompt |
| 6 | What's inside | Log-scale size bar from ~700 numbers (XGBoost) to 405B (an LLM) |
| 7 | The models | Table: publisher, first release, size, architecture, learned from |
| 8 | Does it beat XGBoost? | Elo bars; a "trees still win" box |
| 9 | The other meaning: your own history | Transactions as tokens → one embedding per customer |
| 10 | ✂ Getting data into rows: Clairic | Email → typed fields → new row |
| 11 | What Thoughtworks says | Radar strip: TabPFN Assess (Apr 2025) → this technique Assess (Nov 2026) |
| 12 | Who it's for, and how to try it | Good fit / maybe not; three ways to try it |
| 13 | Verdict | HOLD / ASSESS / TRIAL / ADOPT bar; closing line; URL |
| — | ✂ Why not ask an LLM? | Can go between 3 and 4 if time allows |

## Slide text

### 01 Title

- Kicker: Winter 2026 · Tech Radar
- **Foundation models for structured data**
- Subtitle: *Looks like XGBoost. Works like an LLM.* (or see options)
- Box: Thoughtworks Radar: Assess · 5 min

### 02 Most business data is rows and columns

- The example table.
- Behind it: `orders`, `payments`, `claims`, `tickets`.
- Box: LLMs learned from text. Most business decisions use tables: churn, fraud, credit, demand.

### 03 How we predict today

- Pipeline: tables → build features → train → tune → deploy.
- Feature examples: `tickets_90d`, `late_pays`, `avg_order_30d`.
- Box: Gradient-boosted trees (XGBoost, LightGBM, CatBoost) are the default. They are fast and accurate.
- Box (orange): One model per question. New question → new features, new training, new pipeline.

### 04 Same code

Title options: **Same code** · Swap one import · It fits in a scikit-learn pipeline

Three code panels on the same dataset (scikit-learn's breast-cancer set, as in the TabPFN-3 model card):

```python
# XGBoost
from xgboost import XGBClassifier

clf = XGBClassifier()
clf.fit(X_train, y_train)
clf.predict_proba(X_test)
```

```python
# TabPFN (Prior Labs)
from tabpfn import TabPFNClassifier

clf = TabPFNClassifier()
clf.fit(X_train, y_train)
clf.predict_proba(X_test)
```

```python
# TabICL (Inria)
from tabicl import TabICLClassifier

clf = TabICLClassifier()
clf.fit(X_train, y_train)
clf.predict_proba(X_test)
```

- Highlight: only the import line changes.
- Small strip under the panels: also `TabFMClassifier` (Google), `LimiXPredictor`, `SAP_RPT_OSS_Classifier` · or SQL: `AI.PREDICT(...)` in BigQuery.
- Box: All of them use the scikit-learn API. They drop into the pipelines you have.

### 05 Different inside

Title options: **Different inside** · Same API, different machine · Works like an LLM · Training without training

Two columns, same three method calls, different meaning:

| | XGBoost | TabPFN |
|---|---|---|
| Before you start | Empty. No knowledge. | Already trained on millions of synthetic tables. |
| `fit()` | **Trains.** Builds trees from your rows. | **Stores your rows.** No weights change. |
| `predict()` | Runs the trees. Very fast, CPU. | Reads stored rows + new rows in one forward pass, like a prompt. GPU helps. |
| Next dataset | Train a new model. | Same model, new rows. |

- Figure: c-1001 to c-1003 (with answers) + c-1004, c-1005 (blank) → one forward pass → c-1004 churn 0.71 · c-1005 churn 0.12.
- Box: Like an LLM prompt, but the prompt is a table.

### 06 What's inside

Title options: **What's inside** · How big is it? · Small for a foundation model · Millions, not billions

- Log-scale bar, left to right:
  - XGBoost on the demo data: **~700 numbers** (100 trees, 516 nodes; measured: 0.04 s fit on a laptop CPU)
  - TabPFN v2: 7M
  - TabICLv2: 28M
  - TabPFN-3: 53M
  - LimiX-2: 400M
  - TabFM: ~1.6B
  - Llama 3.1 (an open LLM): 405B
- Box: XGBoost learns every number from your rows. TabPFN learned its numbers before it saw your data, from synthetic tables. It learns **nothing** from your rows: they are input, not training data.
- Box: "Foundation" means trained once, used on any table. It does not mean huge. Most of these fit on one GPU.
- Small print: An XGBoost model grows with the data. 1,000 deep trees can hold ~100,000 numbers. Still tiny.

Question this slide answers: *Do you post-train them?* Not by default. Optional fine-tuning exists (for example TabPFN's `FinetunedTabPFNClassifier`), for data that is far from the synthetic tables. Put one line on the slide: "Fine-tuning is optional."

### 07 The models

Title options: **The models** · Who makes them · A new top model every few months

| model | from | first | size | learned from | weights |
|---|---|---|---|---|---|
| TabPFN | Univ. Freiburg → Prior Labs (SAP) | 2022 | 26M → 7M (v2, 2025) → 53M (v3, 2026) | synthetic tables | v2 open; v2.5+ non-commercial; v4 API only |
| TabICL | Inria | 2025 | 28M (v2, 2026) | synthetic tables | BSD-3 |
| Mitra | Amazon | 2025 | 72M; v2 76M (2026) | synthetic tables | Apache 2.0 |
| LimiX | Stable AI + Tsinghua | 2025 | 16M → 400M (v2, 2026) | synthetic tables | v1 Apache 2.0; v2 non-commercial |
| ConTextTab / SAP-RPT | SAP | 2025 | not stated | **real** tables + column names | OSS v1 Apache 2.0; RPT commercial |
| TabFM | Google | Jun 2026 | ~1.6B | synthetic tables | non-commercial; BigQuery |

- Box: All are transformers. All are built from scratch for tables. None is an LLM fine-tuned on spreadsheets.
- Box (small): The LLM route exists: TabuLa-8B (2024) is Llama 3 8B fine-tuned on 4M real tables. It reads about 32 example rows. The table-native models read up to millions.
- Box (orange): Check the licence before you use one at work.

### 08 Does it beat XGBoost?

- Bars (TabArena, snapshot Jul 2026): TabICLv2 ~1590 · tuned + ensembled LightGBM 1432.
- Box: Every single model above the best tuned trees is a foundation model.
- Box: TabICLv2 beat the best tuned trees on 40 of 51 datasets.
- Box (orange) **Trees still win**: more than 100 features (FM won 1 of 6) · more rows (FM win rate 89% under 3k rows, 64% over 20k) · cheapest to serve on CPU.

### 09 The other meaning: your own history

- Figure: a card's transactions as tokens → transformer → one embedding per customer → fraud, credit, churn.
- Results (company-reported):
  - Stripe: card-testing detection on large merchants 59% → 97%.
  - Nubank: nuFormer cut risk by 70% for the same approved population.
  - Revolut PRAGMA: credit PR-AUC +130% (backtest). Anti-money-laundering −47%.
- Box: This is what the Radar text describes. It needs billions of events and a platform team.

### 10 ✂ Getting data into rows: Clairic

Keep, shrink to one line on slide 12, or drop. If kept:

- Left: fictional email. "Order A-31207 came cracked. I paid $412.50 on Nov 3."
- Right: Clairic fields `order_id` A-31207 · `amount_paid` 412.50 · `date` 2026-11-03 → a new row in the table.
- Box: Clairic reads documents. Tabular models read tables. LLMs write words.

### 11 What Thoughtworks says

- Radar strip: TabPFN, Tools, Assess (Apr 2025) → Foundation models for structured data, Techniques, Assess (Nov 2026).
- Box: Then: small tables, classification only.
- Box: Now: 1M rows with open weights, 10M through an API. Regression too.
- Box: Their reason: business insight without complex feature pipelines.

### 12 Who it's for, and how to try it

- **Good fit**: tables under ~100k rows and ~100 features · many small models (one per store, region or client) · a fast baseline before you build features · analysts who know SQL but not ML.
- **Maybe not**: wide tables · per-row scoring on CPU at low latency · credit or insurance models that must be explained · production use of non-commercial weights.
- **Try it**: `pip install tabicl` · BigQuery `AI.PREDICT` (preview) · TabPFN API.
- Box: Run a bake-off: same features, same holdout, your current model vs a foundation model.

### 13 Verdict

- Bar: HOLD / ASSESS / TRIAL / ADOPT. Thoughtworks: Assess. Me: *TBD*.
- Closing line (see options).
- dbirks.github.io/techradar/2026/foundation-models-for-structured-data/

### ✂ Why not ask an LLM?

- "Will c-1004 churn?" asked three times → three different answers.
- Box: An LLM reads numbers as text tokens. The answer can change on each run. Each row costs a full generation.

## Options to choose from

- **Subtitle:** Looks like XGBoost. Works like an LLM. · Fill in the blank column · In-context learning for tables · XGBoost has a new rival · Prompting with rows
- **Closing line:** Try it on one model you already have. · Your next baseline might not need training. · Trees are not dead. They have company. · LLMs for words. These for numbers.

## Open decisions

- Running example: churn table or anonymised oil-analysis table.
- Keep Clairic (slide 10), shrink it to one line, or drop it.
- Presenter verdict: Assess or Trial.
- Demo: live notebook (TabICLv2 vs XGBoost) or captured output on slides 4 and 6.
