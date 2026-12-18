# Foundation models for structured data — storyboard v3 (draft)

Slide list and slide text. Not built yet. The format follows the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide.

Writing style: loosely ASD-STE100. Short sentences, active voice, plain verbs, technical terms where they help. All data is fictional unless a source is named. Numbers come from [NOTES.md](NOTES.md); check each one before the slide is final.

**Changes in v3**

- New story: **what I thought the blip meant → what it actually means.** Act 1 is extraction models (Clairic) for people who use big LLMs to pull data out of documents. Act 2 is tabular foundation models, which is what the blip is about.
- Running example is now an anonymised oil-analysis table (lab readings in, diagnosis code out), based on a past client project. All values are fictional.
- "Your own history" (Stripe, Nubank, Revolut) folds into the Thoughtworks slide as one line.
- The last slide recaps the three kinds of model: text, documents, tables.

## Running example

| sample | Fe ppm | Cu ppm | Si ppm | water % | glycol | visc. cSt | code |
|---|---|---|---|---|---|---|---|
| S-101 | 12 | 4 | 8 | 0.02 | no | 98 | NORMAL |
| S-102 | 85 | 6 | 41 | 0.03 | no | 101 | DIRT |
| S-103 | 30 | 52 | 9 | 0.40 | yes | 87 | COOLANT |
| S-104 | 78 | 5 | 37 | 0.02 | no | 99 | **?** |
| S-105 | 15 | 3 | 7 | 0.01 | no | 97 | **?** |

Fe = iron (wear), Cu = copper, Si = silicon (dirt). Prediction shown on slide 7: S-104 DIRT 0.83 · S-105 NORMAL 0.91.

## Slide list

13 slides, 300 s, about 23 s each.

| # | Act | Slide | Figure idea |
|---|---|---|---|
| 1 | — | Title | 3D table; the last column is empty, cells fill in one by one |
| 2 | 1 | What I thought it meant | Email → big LLM → JSON |
| 3 | 1 | If that's your job: extraction models | Email → Clairic → typed fields with confidence |
| 4 | 2 | What it actually means | Three rows: text, documents, tables |
| 5 | 2 | The job: fill in the blank column | The oil table |
| 6 | 2 | Same code | XGBoost and TabPFN side by side; only the import changes |
| 7 | 2 | Different inside | Trees from your rows vs rows as a prompt |
| 8 | 2 | What's inside | Log-scale size bar, ~700 numbers to 405B |
| 9 | 2 | The models | Table: who, when, size, learned from |
| 10 | 2 | Does it beat XGBoost? | Elo bars; "trees still win" box |
| 11 | — | What Thoughtworks says | Radar strip, 2025 → 2026 |
| 12 | — | Who it's for, and how to try it | Good fit / maybe not; three ways to try it |
| 13 | — | Verdict | Radar bar; recap of the three kinds of model |

## Slide text

### 01 Title

- Kicker: Winter 2026 · Tech Radar
- **Foundation models for structured data**
- Subtitle: *Not the foundation models I expected*
- Box: Thoughtworks Radar: Assess · 5 min

### 02 What I thought it meant

- Title: **What I thought it meant**
- Figure: an email → GPT / Claude / Gemini → JSON.

  ```
  "Order A-31207 came cracked.     {
   I paid $412.50 on Nov 3."   →     "order_id": "A-31207",
                                     "amount_paid": 412.50,
                                     "date": "2026-11-03"
                                   }
  ```

- Box: "Foundation models" = LLMs. "Structured data" = JSON out. So I expected: use an LLM to pull data out of documents.
- Box: That is a real job. Many teams use a big LLM for it today. It works. It is slow and costly per document.

### 03 If that's your job: extraction models

- Title: **If that's your job, try an extraction model**
- Same email → **Clairic** (Cloudflare, Oct 2026) → typed fields, each with a confidence:
  - `order_id` A-31207 · 0.99
  - `amount_paid` 412.50 · 0.99
  - `date` 2026-11-03 · 0.99
- Box: "System One" model: one forward pass, no text generation, typed answers. An LLM is "System Two": it reasons and writes token by token.
- Box: Cloudflare's test, extract step: Clairic 0.46 s, LLM 16.1 s. Open weights: 27B and 9B (Nov 2026).
- Box (orange): Independent test: at 0.9 confidence, Clairic answered 73% of questions at 98% accuracy. Send the rest to an LLM.

### 04 What it actually means

- Title: **Then I read the blip**
- Box: A foundation model is one model, trained once, used for many tasks. LLMs are foundation models for text. There are foundation models for tables too.
- Three rows:

  | input | model | output |
  |---|---|---|
  | text | LLM | text |
  | a document | extraction model (Clairic) | fields |
  | **a table** | **tabular foundation model (TabPFN, TabFM)** | **predictions** |

- Box: The blip is about the last row.

### 05 The job: fill in the blank column

- Title: **The job: fill in the blank column**
- The oil table.
- Box: A past client: analysts read lab results from oil samples and chose a diagnosis code. Years of coded samples = rows with answers. A new sample = a row with a blank code.
- Box: Today's tool: gradient-boosted trees (XGBoost, LightGBM, CatBoost). Fast, accurate. One model per question: new question → new features, new training.

### 06 Same code

- Title: **Looks like XGBoost**
- Two code panels:

  ```python
  from xgboost import XGBClassifier

  clf = XGBClassifier()
  clf.fit(X_train, y_train)
  clf.predict_proba(X_test)
  ```

  ```python
  from tabpfn import TabPFNClassifier

  clf = TabPFNClassifier()
  clf.fit(X_train, y_train)
  clf.predict_proba(X_test)
  ```

- Highlight: only the import line changes.
- Strip: also `TabICLClassifier` · `TabFMClassifier` · or SQL: `AI.PREDICT(...)` in BigQuery.
- Box: In: a table of numbers and categories. Out: an answer and a probability for each blank row.

### 07 Different inside

- Title: **Works like an LLM**

  | | XGBoost | TabPFN |
  |---|---|---|
  | Before you start | Empty | Trained on millions of synthetic tables |
  | `fit()` | **Trains:** builds trees from your rows | **Stores** your rows. No weights change |
  | `predict()` | Runs the trees. CPU, very fast | Reads your rows + the new rows in one pass, like a prompt. GPU helps |
  | Next dataset | Train a new model | Same model, new rows |

- Figure: S-101 to S-103 (with codes) + S-104, S-105 (blank) → one forward pass → S-104 DIRT 0.83 · S-105 NORMAL 0.91.
- Box: Like an LLM prompt, but the prompt is a table. Fine-tuning is optional.

### 08 What's inside

- Title: **Millions, not trillions**
- Log-scale bar:
  - XGBoost on a demo dataset: **~700 numbers** (100 trees; fit in 0.04 s on a CPU)
  - TabPFN v2: 7M
  - TabICLv2: 28M
  - TabPFN-3: 53M
  - LimiX-2: 400M
  - TabFM: ~1.6B
  - Llama 3.1, an open LLM: 405B
- Box: XGBoost learns every number from your rows. TabPFN learned its numbers first, from synthetic tables. Your rows are input, not training data.
- Box: "Foundation" means trained once, used on any table. It does not mean huge. Most fit on one GPU.

### 09 The models

- Title: **Who makes them**

  | model | from | first | size | learned from |
  |---|---|---|---|---|
  | TabPFN | Univ. Freiburg → Prior Labs | 2022 | 7M–53M | synthetic tables |
  | TabICL | Inria | 2025 | 28M | synthetic tables |
  | Mitra | Amazon | 2025 | 72M | synthetic tables |
  | LimiX | Stable AI + Tsinghua | 2025 | 16M–400M | synthetic tables |
  | SAP-RPT | SAP | 2025 | not stated | real tables |
  | TabFM | Google | 2026 | ~1.6B | synthetic tables |

- Box: All are transformers, built from scratch for tables. Most never saw a real table in training.
- Box: The LLM route exists: TabuLa-8B (2024) is Llama 3 8B tuned on 4M real tables. It reads ~32 example rows. Table-native models read up to millions.
- Box (orange): Most new weights are non-commercial. Check the licence. Open for work: TabICL (BSD-3), Mitra (Apache 2.0).

### 10 Does it beat XGBoost?

- Bars (TabArena, snapshot Jul 2026): TabICLv2 ~1590 · tuned + ensembled LightGBM 1432.
- Box: Every model above the best tuned trees is a foundation model. TabICLv2 won 40 of 51 datasets.
- Box: The top spot changes every few months: TabFM (Jul), LimiX-2 (Sep), TabPFN-4 claims (Dec). Pick by licence and fit, not by rank.
- Box (orange) **Trees still win**: more than 100 features · large tables · lowest cost on CPU.

### 11 What Thoughtworks says

- Radar strip: TabPFN, Tools, Assess (Apr 2025) → Foundation models for structured data, Techniques, Assess (Nov 2026).
- Box: Then: small tables, classification only. Now: 1M rows with open weights, 10M through an API. Regression too.
- Box: Their reason: business insight without complex feature pipelines.
- Box (small): The blip also covers models a company pretrains on its own transaction logs: Stripe, Nubank, Revolut. That needs billions of events.

### 12 Who it's for, and how to try it

- **Good fit**: tables under ~100k rows and ~100 features · many small models (one per site, region or client) · a fast baseline before you build features · analysts who know SQL but not ML.
- **Maybe not**: wide tables · per-row scoring on CPU at low latency · models that must be explained to a regulator · production use of non-commercial weights.
- **Try it**: `pip install tabicl` · BigQuery `AI.PREDICT` (preview) · TabPFN API.
- Box: Run a bake-off: same rows, same holdout, your current model vs a foundation model.

### 13 Verdict

- Bar: HOLD / ASSESS / TRIAL / ADOPT. Thoughtworks: Assess. Me: *TBD*.
- Recap:
  - LLMs write words.
  - Extraction models read documents.
  - Tabular foundation models read tables.
- Closing line (see options).
- dbirks.github.io/techradar/2026/foundation-models-for-structured-data/

## Options to choose from

- **Subtitle (slide 1):** Not the foundation models I expected · Looks like XGBoost. Works like an LLM. · Fill in the blank column · Foundation models, but small
- **Slide 4 title:** Then I read the blip · What it actually means · Plot twist: tables · Foundation models for tables
- **Slide 8 title:** Millions, not trillions · What's inside · How big is it? · Small for a foundation model
- **Closing line:** Try it on one model you already have. · Your next baseline might not need training. · Trees are not dead. They have company. · Pick the right System One for the job.

## Cut list, if over time

1. Slide 9 (the models): keep one line of names on slide 8.
2. Slide 7 figure: keep the table only.
3. Slide 3: drop the independent-test box.

## Open decisions

- Presenter verdict: Assess or Trial.
- Demo: live notebook (TabICLv2 vs XGBoost) or captured output on slides 6 and 8.
- Check the oil-analysis example is anonymous enough (no client name, fictional values).
