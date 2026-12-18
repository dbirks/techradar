# Foundation models for structured data — storyboard v4 (draft)

Slide list and slide text. Not built yet. The format follows the Talos and VictoriaMetrics decks: a five-minute lightning talk, dense slides, no speaker notes, so everything the audience needs is on the slide.

Writing style: loosely ASD-STE100, first person where the story is personal. Short sentences, plain verbs, technical terms where they help. All data is fictional unless a source is named. Numbers come from [NOTES.md](NOTES.md); check each one before the slide is final.

**Changes after the first build (v4.1)**

- Slide 2: header "The type I want out"; bottom line names Pydantic and Zod only.
- Slide 3: gentler lead ("Try not to use…"); the one-character story is now general, not a talk.
- Slide 5: "Closer. Much closer." removed. Still needs a real screenshot of the blip (the workspace cannot reach thoughtworks.com; drop `slides/blip.png` in and the slide will use it).
- Slide 6: column names spelled out (iron ppm, copper ppm, silicon ppm, viscosity); no client named; "What you'd normally reach for".
- Slide 7: one line introduces TabPFN before the code.
- Slide 9: the 405B bar is labelled "for scale" and says no tabular model uses Llama.
- Slide 10: title "Who makes them"; SAP size 16M (shared weights); SAP open checkpoints are research only.

**Changes in v4**

- Wording now follows David's own telling of the story.
- Act 1 is now three slides: structured output with a big LLM (what I first thought) → small post-trained models and decision models (what I was going to say) → Clairic, a new extraction model.
- Act 2 opens with a zoomed screenshot of the blip.
- The code slide is framed for scikit-learn users. Install commands use `uv`, not `pip`.
- "What Thoughtworks says" merges into the verdict slide. Presenter verdict: Assess, the same as Thoughtworks.
- Title slide: no subtitle, no "5 min".
- Radar rings: Thoughtworks renamed **Hold** to **Caution** in Vol. 34 (April 2026). The verdict bar reads CAUTION / ASSESS / TRIAL / ADOPT.

**Deck:** built in [slides/](slides/index.html). Look: the VictoriaMetrics deck's layout and isometric 3D, in a sage palette. Act 1 and the code slides are dark sage; Act 2 opens in light sage, so the turn on slide 5 reads as "lights on".

## Running example (Act 2)

| sample | Fe ppm | Cu ppm | Si ppm | water % | glycol | visc. cSt | code |
|---|---|---|---|---|---|---|---|
| S-101 | 12 | 4 | 8 | 0.02 | no | 98 | NORMAL |
| S-102 | 85 | 6 | 41 | 0.03 | no | 101 | DIRT |
| S-103 | 30 | 52 | 9 | 0.40 | yes | 87 | COOLANT |
| S-104 | 78 | 5 | 37 | 0.02 | no | 99 | **?** |
| S-105 | 15 | 3 | 7 | 0.01 | no | 97 | **?** |

Fe = iron (wear), Cu = copper, Si = silicon (dirt). Prediction on slide 8: S-104 DIRT 0.83 · S-105 NORMAL 0.91.

## Slide list

13 slides, 300 s, about 23 s each.

| # | Act | Slide | Figure idea |
|---|---|---|---|
| 1 | — | Title | 3D table; the last column is empty, cells fill in one by one |
| 2 | 1 | What I first thought | PDF + nested type → big LLM → typed object |
| 3 | 1 | What I was going to say | Big model → small post-trained model → one-character answer |
| 4 | 1 | New: extraction models | PDF → Clairic → fields with confidence |
| 5 | 2 | Then I read the blip | Zoomed screenshot of the blip; one phrase highlighted |
| 6 | 2 | Tabular foundation models | The oil table |
| 7 | 2 | If you use scikit-learn | XGBoost left, TabPFN right; only the import changes |
| 8 | 2 | Works like an LLM | `fit()` / `predict()` compared; rows as a prompt |
| 9 | 2 | Not billions | Log-scale size bar |
| 10 | 2 | Who makes them, and the licences | Table with a licence column |
| 11 | 2 | Do they beat XGBoost? | Elo bars; "trees still win" box |
| 12 | — | Try it | `uv`, BigQuery, a bake-off |
| 13 | — | Verdict | Radar bar; then vs now; recap |

## Slide text

### 01 Title

- Kicker: Winter 2026 · Tech Radar
- **Foundation models for structured data**
- Box: Thoughtworks Radar: Assess

### 02 What I first thought

- Title: **What I first thought**
- Box: I had only heard "foundation model" used for big frontier models: GPT, Claude, Gemini. So I thought this blip was about **structured output**.
- Figure: a PDF + a type → big LLM → a typed object. Recent client work: pull data out of a PDF.

  ```python
  class LineItem(BaseModel):
      part: str
      qty: int
      price: Decimal

  class Invoice(BaseModel):
      number: str
      issued: date
      items: list[LineItem]

  invoice = llm.extract(pdf, Invoice)   # JSON in, Invoice out
  ```

- Strip: same idea in TypeScript (Zod) and Java (Spring AI: `.entity(Invoice.class)`).
- Box: You give the model a type that matches the data you want. It returns JSON, not prose. Your code turns the JSON into that type.

### 03 What I was going to say

- Title: **What I was going to say**
- Box: Don't use a big, slow frontier model for that. Use a small model made for the job.
- Box: At a conference, an engineer told how his team post-trained a small model so hard that it answers with **one character**. Now it works as a classifier.
- Box: "Decision models" do this out of the box: TypeSafe Jev, Cloudflare Clef. You list the options. The model picks one and gives a probability. No text generation. People call these "System One" models: fast and precise. LLMs are "System Two": they reason and write.

### 04 New: extraction models

- Title: **New this month: extraction models**
- Figure: the same PDF → **Clairic** (Cloudflare) → fields, each with a confidence:
  - `number` INV-31207 · 0.99
  - `issued` 2026-11-03 · 0.99
  - `total` 412.50 · 0.98
- Box: Like a decision model, but it returns values, not a choice: text, numbers, dates, lists, estimates.
- Box: Cloudflare's test, extract step: Clairic 0.46 s, an LLM 16.1 s. Open weights: 27B and 9B.
- Box (orange): Fields are flat, not big nested types. Up to 4 pages or images per request. In an independent test, at 0.9 confidence Clairic answered 73% of questions at 98% accuracy; send the rest to an LLM.

### 05 Then I read the blip

- Title: **Then I read the blip**
- Figure: zoomed screenshot of the blip page (thoughtworks.com/radar/techniques/foundation-models-for-structured-data). Highlight the phrase about transformers for structured data and relational databases.
- Box: Closer. Much closer. It is not about text in, JSON out. It is about **tables in, predictions out**.

  | input | model | output |
  |---|---|---|
  | text | LLM | text |
  | a document | extraction model | fields |
  | **a table** | **tabular foundation model** | **predictions** |

### 06 Tabular foundation models

- Title: **Tabular foundation models**
- Box: New to me a few weeks ago.
- The oil table.
- Box: A past client: analysts read lab results from oil samples and chose a diagnosis code. Years of coded samples are rows with answers. A new sample is a row with a blank code.
- Box: They used XGBoost for this. Gradient-boosted trees are the usual tool: fast and accurate, but one model per question.

### 07 If you use scikit-learn

- Title: **If you use scikit-learn**
- Header: scikit-learn wordmark.
- Left panel, "Today":

  ```python
  from xgboost import XGBClassifier

  clf = XGBClassifier()
  clf.fit(X_train, y_train)
  clf.predict_proba(X_test)
  ```

- Right panel, "Try this":

  ```python
  from tabpfn import TabPFNClassifier

  clf = TabPFNClassifier()
  clf.fit(X_train, y_train)
  clf.predict_proba(X_test)
  ```

- Highlight: only the import line changes.
- Strip: `uv add tabpfn` · also `TabICLClassifier`, `TabFMClassifier`.

### 08 Works like an LLM

- Title: **Same code, different inside**

  | | XGBoost | TabPFN |
  |---|---|---|
  | Before you start | Empty | Trained on millions of synthetic tables |
  | `fit()` | **Trains:** builds trees from your rows | **Stores** your rows. No weights change |
  | `predict()` | Runs the trees. CPU, very fast | Reads your rows + the new rows in one pass, like a prompt. GPU helps |
  | Next dataset | Train a new model | Same model, new rows |

- Figure: S-101 to S-103 (with codes) + S-104, S-105 (blank) → one forward pass → S-104 DIRT 0.83 · S-105 NORMAL 0.91.
- Box: **Do you post-train it?** No. Your rows are the prompt. Fine-tuning is optional.

### 09 Not billions

- Title: **Not billions**
- Log-scale bar:
  - XGBoost on a demo dataset: ~700 numbers (100 trees)
  - TabPFN v2: 7M
  - TabICLv2: 28M
  - TabPFN-3: 53M
  - LimiX-2: 400M
  - TabFM: ~1.6B
  - Llama 3.1, an open LLM: 405B
- Box: "Foundation" means trained once, then used on any table. It does not mean huge.
- Box: Most were trained only on synthetic tables. They never saw real data.

### 10 Who makes them, and the licences

- Title: **Who makes them. Read the licence.**

  | model | from | first | size | weights |
  |---|---|---|---|---|
  | TabPFN | Univ. Freiburg → Prior Labs | 2022 | 7M–53M | v2 open; v2.5 and later non-commercial |
  | TabICL | Inria | 2025 | 28M | **BSD-3** |
  | Mitra | Amazon | 2025 | 72M | **Apache 2.0** |
  | LimiX | Stable AI + Tsinghua | 2025 | 16M–400M | v1 Apache 2.0; v2 non-commercial |
  | TabFM | Google | 2026 | ~1.6B | non-commercial; in BigQuery |

- Box (orange): Many new weights are free to test, not free to ship. For work: TabICL, Mitra, or a paid licence or API.

### 11 Do they beat XGBoost?

- Title: **Do they beat XGBoost?**
- Small print: from other people's tests, not mine.
- Bars (TabArena, snapshot Jul 2026): TabICLv2 ~1590 · tuned + ensembled LightGBM 1432.
- Box: Every model above the best tuned trees is a foundation model. TabICLv2 won 40 of 51 datasets.
- Box (orange) **Tree models still win**: more than 100 features · very large tables · lowest cost on CPU.

### 12 Try it

- Title: **Try it**
- `uv add tabicl` (BSD-3) · `uv add tabpfn`
- **On Google Cloud:** TabFM powers `AI.PREDICT` in BigQuery (preview). One SQL statement, no training step.
- Box: Run a bake-off: same rows, same holdout, your current model vs a foundation model.
- Good fit: under ~100k rows and ~100 features · many small models · a fast baseline. Maybe not: wide tables · low-latency CPU scoring · models a regulator must understand.

### 13 Verdict

- Bar: CAUTION / ASSESS / TRIAL / ADOPT. Thoughtworks: Assess. Me: Assess.
- Box: Then (2025): small tables, classification only. Now: 1M rows with open weights, 10M through an API.
- Recap:
  - LLMs write words.
  - Extraction models read documents.
  - Tabular foundation models read tables.
- dbirks.github.io/techradar/2026/foundation-models-for-structured-data/

## Options to choose from

- **Slide 3 title:** What I was going to say · My original advice · Use a smaller model
- **Slide 5 title:** Then I read the blip · Closer. Much closer. · Plot twist: tables
- **Slide 9 title:** Not billions · Millions, not trillions · Small for a foundation model
- **Slide 10 title:** Who makes them. Read the licence. · Free to test, not free to ship · Check the licence

## Cut list, if over time

1. Fold slide 10 into slide 9 (one line of names and licences).
2. Slide 8: keep the table, drop the figure.
3. Slide 4: drop the orange caveat box.

## Open items

- Take the zoomed screenshot of the blip for slide 5.
- Decide whether to name the company in the slide 3 conference story.
- Check the oil-analysis example is anonymous (no client name, fictional values).
- Check Clairic's November release details against Cloudflare's own post (only secondary coverage read so far).
