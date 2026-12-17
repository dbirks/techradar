# Foundation models for structured data — storyboard v1 (draft)

First pass at the slide list and slide text. Not built yet. The format follows the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide. Background first, then the technology, then Thoughtworks, then the presenter's verdict.

Writing style: loosely ASD-STE100. Short sentences, active voice, plain verbs, technical terms where they help. All data is fictional. Numbers come from [NOTES.md](NOTES.md); each needs a source check before the slide is final.

One example table runs through the deck, as the single metric did in the VictoriaMetrics deck:

| customer | tenure_mo | plan | tickets_90d | late_pays | churned |
|---|---|---|---|---|---|
| c-1001 | 34 | pro | 0 | 0 | no |
| c-1002 | 3 | basic | 4 | 2 | yes |
| c-1003 | 18 | basic | 1 | 0 | no |
| c-1004 | 7 | pro | 3 | 1 | **?** |
| c-1005 | 26 | basic | 0 | 1 | **?** |

13 slides, 300 s, about 23 s each. Possible cuts to reach 11 are marked ✂.

## Slide list

| # | Slide | Figure idea |
|---|---|---|
| 1 | Title | 3D table; the last column is empty, cells fill in one by one |
| 2 | Most business data is rows and columns | The example table, with three more table names behind it |
| 3 | How we predict today | Pipeline: tables → joins → features → train → tune → deploy, ×1 per question |
| 4 | ✂ Why not ask an LLM? | Same question asked three times, three different answers |
| 5 | A prompt made of rows | Labelled rows + blank rows → one forward pass → probabilities |
| 6 | ✂ Where the knowledge comes from | Random cause-and-effect graphs → millions of synthetic tables |
| 7 | The models | Table of models: who, how to run, licence, limits |
| 8 | Does it beat XGBoost? | Elo bars; a "trees still win" box |
| 9 | The other meaning: your own history | Transactions as tokens → one embedding per customer |
| 10 | Getting data into rows: Clairic | Email → typed fields with confidence → new row in the table |
| 11 | What Thoughtworks says | Radar strip: TabPFN Assess (Apr 2025) → this technique Assess (Nov 2026) |
| 12 | Who it's for, and how to try it | Good fit / maybe not; three ways to try it |
| 13 | Verdict | HOLD / ASSESS / TRIAL / ADOPT bar; closing line; URL |

## Slide text

### 01 Title

- Kicker: Winter 2026 · Tech Radar
- **Foundation models for structured data**
- Box: *subtitle (see options)* · Thoughtworks Radar: Assess · 5 min

### 02 Most business data is rows and columns

- The example table.
- Behind it: `orders`, `payments`, `claims`, `tickets`.
- Box: LLMs learned from text. Most business decisions use tables: churn, fraud, credit, demand.

### 03 How we predict today

- Pipeline: tables → join → build features → train → tune → deploy.
- Feature examples: `tickets_90d`, `late_pays`, `avg_order_30d`.
- Box: Gradient-boosted trees (XGBoost, LightGBM, CatBoost) are the default. They are fast and accurate.
- Box (orange): One model per question. New question → new features, new training, new pipeline.

### 04 Why not ask an LLM? ✂

- "Will c-1004 churn?" asked three times → three different answers.
- Box: An LLM reads numbers as text tokens. The answer can change on each run. Each row costs a full generation.
- Box: Tables need a model that reads rows and columns natively, and gives the same answer each time.

Merge option: one line on slide 3, "Asking an LLM is slow, costly per row and not repeatable."

### 05 A prompt made of rows

- Left: rows c-1001 to c-1003 (with answers) + c-1004, c-1005 (blank).
- Arrow: one forward pass.
- Right: c-1004 churn 0.71 · c-1005 churn 0.12.
- Box: Give the model the rows with answers and the rows without. It fills in the blanks. No training loop. No tuning.
- Box: `fit()` stores the rows. `predict()` runs the network. Like an LLM prompt, but the prompt is a table.

### 06 Where the knowledge comes from ✂

- Figure: random cause-and-effect graph → table → ×millions.
- Box: Pretrained on millions of synthetic tables, made from random cause-and-effect graphs. None of your data. No benchmark data.
- Box: The model learns how tables behave in general. Your rows tell it about this table.

Merge option: put the first box under slide 5.

### 07 The models

| model | from | run it | licence | rows |
|---|---|---|---|---|
| TabPFN-3 / 4 | Prior Labs (SAP) | pip / API | v3 non-commercial; v4 API only | 1M / 10M |
| TabICLv2 | Inria | `pip install tabicl` | BSD-3 | ~100k |
| TabFM | Google | BigQuery `AI.PREDICT` | check | not stated |
| LimiX-2 | Stable AI | Hugging Face | check | — |
| SAP-RPT | SAP | SAP AI Core | commercial; OSS v1 Apache 2.0 | — |

- Box: New top model every few months. Check the licence before you use one at work.

### 08 Does it beat XGBoost?

- Bars (TabArena, snapshot Jul 2026): TabICLv2 ~1590 · tuned + ensembled LightGBM 1432.
- Box: Every single model above the best tuned trees is a foundation model.
- Box: TabICLv2 beat the best tuned trees on 40 of 51 datasets. "Fit" is ~100× faster.
- Box (orange) **Trees still win**: more than 100 features (FM won 1 of 6) · more rows (FM win rate 89% under 3k rows, 64% over 20k) · cheapest to serve on CPU.

### 09 The other meaning: your own history

- Figure: a card's transactions as tokens → transformer → one embedding per customer → fraud, credit, churn.
- Results (company-reported):
  - Stripe: card-testing detection on large merchants 59% → 97%.
  - Nubank: nuFormer cut risk by 70% for the same approved population.
  - Revolut PRAGMA: credit PR-AUC +130% (backtest). Anti-money-laundering −47%.
- Box: This is what the Radar text describes. It needs billions of events and a platform team.

### 10 Getting data into rows: Clairic

- Left: fictional email. "Order A-31207 came cracked. I paid $412.50 on Nov 3."
- Middle: Clairic fields: `order_id` A-31207 (0.99) · `amount_paid` 412.50 (0.99) · `repair_cost` median $95, 80% range $70–130.
- Right: the fields become a new row in the table.
- Pipeline strip: **extract** (Clairic) → **predict** (tabular FM) → **decide** (Clef) → **write** (LLM).
- Box: Cloudflare calls these "System One" models: one pass, typed values, a confidence for each answer. LLMs are "System Two": slow, free text.
- Box: Cloudflare's test: extract + decide in 0.7 s, all-LLM pipeline 61.7 s vs 19.3 s total.

The predict step in the strip is our composition, not Cloudflare's demo. Cloudflare shows extract → decide → write.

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

## Options to choose from

- **Subtitle:** Fill in the blank column · In-context learning for tables · XGBoost has a new rival · Your next churn model is a SQL function · Prompting with rows
- **Slide 5 title:** A prompt made of rows · Fill in the blank column · Training without training · The table is the prompt
- **Slide 10 title:** Getting data into rows: Clairic · Before the table: Clairic · From email to row · Fast models for typed values
- **Closing line:** Try it on one model you already have. · Your next baseline might not need training. · Trees are not dead. They have company. · LLMs for words. These for numbers.

## Open decisions

- Keep slides 4 and 6, or cut to 11 slides?
- Where Clairic goes: slide 10 as the pipeline synthesis (current), or right after slide 2 as "first, get the data into rows".
- Presenter verdict: Assess or Trial.
- Demo: live notebook (TabICLv2 vs XGBoost) or a captured result on slide 8.
