# VictoriaMetrics — storyboard v1

Working draft for iteration, not final slides. Five-minute lightning talk for a mixed audience (application developers and infrastructure engineers). Fast-paced: everything the audience needs is on the slide; no speaker notes. Visual language: see [design/README.md](design/README.md). Sketch panels live on the design canvas (Storyboard v1 page).

Timing: 13 slides, 300 s total (~23 s each). Numbers marked VERIFY must be checked against the original sources before they go on a slide (see NOTES.md → Evidence and benchmarks).

### 01 — VictoriaMetrics (0:00–0:10, 10s)

Scene: title (live)

On slide:
- VictoriaMetrics
- A Prometheus-compatible time-series database
- Box: Thoughtworks Radar — Adopt (Nov 2026) · Trial in Oct 2022

Motion: Samples rain onto a stack of parts; every few batches the parts flash orange and merge. Loops quietly while you introduce the topic.

### 02 — You shipped v2. Is it worse? (0:10–0:40, 30s)

Scene: 2D charts

On slide:
- Four tiny charts: requests/s · errors % · p95 latency · memory
- A vertical "deploy v2" marker
- Box: Metrics are numbers sampled over time. They answer "did that change make things worse?"

Motion: Lines draw left to right. At the marker, errors and p95 step up and an alert badge pops. Hook for the non-metrics people.

### 03 — What a metric is (0:40–1:00, 20s)

Scene: code + timeline

On slide:
- orders_processed_total{status="success",region="east"} 4821
- Chips: counter · gauge · histogram
- Box: name + labels identify a series; samples are its values over time

Motion: Each exposition line peels off into a row of points sliding along a time axis. Labels light up in the accent colour.

### 04 — How metrics get collected (1:00–1:30, 30s)

Scene: pipeline (live)

On slide:
- apps / exporters → scrape or remote write → time-series DB → Grafana + alerts
- Box: Swap the database; keep instrumentation, exporters and most dashboards

Motion: Packets flow. The DB block’s label cycles: Prometheus → VictoriaMetrics → Mimir, to plant the idea that the backend is swappable.

### 05 — Every label multiplies (1:30–1:55, 25s)

Scene: cardinality (live)

On slide:
- Counter climbing to 1,000,000 series
- Box: 500 per pod × 10 pods × 50 services × 4 clusters
- Footnote: illustrative upper bound

Motion: Cube block builds pods → services → clusters while the counter runs. Already built.

### 06 — Series ≠ samples (1:55–2:15, 20s)

Scene: 2 panels + churn

On slide:
- 100k series × 10/min = 1M samples/min
- 1M series × 1/min = 1M samples/min → 10× the series to index
- Box: churn — a replaced pod is a new label set; avoid request IDs, raw URLs, user IDs as labels

Motion: Left and right fill at the same sample rate; right panel grows ten times as many columns. Then one pod is replaced and a fresh column appears.

### 07 — Enter VictoriaMetrics (2:15–2:35, 20s)

Scene: pipeline slot

On slide:
- One line: Prometheus-compatible storage with its own engine
- Three boxes: efficient (CPU · RAM · disk) · scales (single binary or cluster) · compatible (scrape, remote write, MetricsQL ≈ PromQL, Grafana)
- Small: started 2018 by ad-tech engineers inspired by ClickHouse; open source 2019 (verify)

Motion: The VM block drops into the DB slot from slide 4; three boxes reveal one by one.

### 08 — Prometheus write path (2:35–3:00, 25s)

Scene: storage left (live)

On slide:
- Box: head = per-series chunks + index in memory, WAL for recovery
- Full chunks are memory-mapped from disk; 2h blocks, then compaction

Motion: Rows of samples fill chunks; full chunks slide off toward disk blocks. Already built (left half of storage scene).

### 09 — VictoriaMetrics write path (3:00–3:25, 25s)

Scene: storage right (live)

On slide:
- Box: series lookup via persistent IndexDB + caches
- Batches sorted + compressed into parts on disk; parts merge in the background
- Footer: both compress and compact — the difference is where writable state and the index live

Motion: Samples into buffer → parts stack → orange merge. Already built (right half of storage scene).

### 10 — Myths to drop (3:25–3:40, 15s) · cut candidate

Scene: text

On slide:
- ✗ Prometheus keeps everything in RAM
- ✗ VictoriaMetrics doesn’t need RAM
- ✗ VictoriaMetrics fixes cardinality

Motion: Each line struck through in turn. Could fold into slide 9 as a footer.

### 11 — Evidence, with caveats (3:40–4:10, 30s) · VERIFY

Scene: bars + stamps

On slide:
- Production: one Thoughtworks-reported project, 5M samples/s, 20–30 labels/metric
- Vendor 2024: ~80k samples/s, peak RAM ~8.1 GiB Prometheus vs ~4.5 GiB VM
- Vendor 2022: ~1/5 the memory of Mimir — predates Mimir 3 / Kafka
- Box: no modern controlled test yet

Motion: Bars grow; a "vendor-run" stamp thunks onto each benchmark bar.

### 12 — Or Mimir? (4:10–4:35, 25s) · cut candidate

Scene: two architectures

On slide:
- VM cluster: vminsert → vmstorage (persistent disks) → vmselect · no broker
- Mimir: distributor → Kafka → ingesters → object storage
- Box: Mimir fits object storage, multi-tenancy, Grafana shops; VM fits when a node or small cluster will do

Motion: Two iso lanes; packets travel each. The Kafka block pulses to show the extra hop.

### 13 — When to try it (4:35–5:00, 25s)

Scene: checklist + title loop

On slide:
- Try it if: Prometheus RAM or retention hurts · one node would do · you want to keep PromQL + Grafana
- Test: fix samples/s, vary series → fix series, vary churn → measure RSS, CPU, disk, p95, ingest lag, recovery
- Close: Thoughtworks says Adopt — worth an evaluation

Motion: Checklist ticks in; the title stack scene returns small in the corner.

## Backup slides

### B1 — VictoriaLogs

Scene: backup

On slide:
- Radar: Trial (Nov 2026)
- Field-oriented compressed storage, fast high-cardinality field search
- vs Loki chunks + TSDB index

Motion: Static.

### B2 — Durability · VERIFY

Scene: backup

On slide:
- Recent samples are buffered before flush (reported ~5s default)
- ACK ≠ fsync; compare durability settings before benchmarks

Motion: Static.

### B3 — Comparison table

Scene: backup

On slide:
- Prometheus / VictoriaMetrics / Mimir: engine, durable storage, deployment, scraping, Kafka, memory

Motion: Static table from NOTES.md.

### B4 — Benchmark plan

Scene: backup

On slide:
- Matched durability, replication, dedup, histogram semantics
- Metrics: heap, RSS, cgroup + cache memory, CPU, disk bytes, IOPS, ingest lag, query p50/p95, recovery

Motion: Static.

## Open questions

- Presenter verdict: the README records Thoughtworks' Adopt; is there a personal verdict to close on?
- Any first-hand numbers or a short live demo (e.g. VictoriaMetrics single node scraping a demo app)?
- Keep the Mimir comparison (slide 12) in the main flow or move it to backups?
- Should slide 3 (what a metric is) merge into slide 2 to buy time for evidence?
