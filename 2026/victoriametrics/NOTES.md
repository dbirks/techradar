# VictoriaMetrics — working research notes

Updated: 2026-12-03. Working material, not a finished presentation or an independent Adopt verdict. These notes consolidate our discussion; source claims and benchmark figures should be checked against original publications before appearing on slides.

## Contents
- [Lightning talk](#lightning-talk)
- [Metrics and the Prometheus ecosystem](#metrics-and-the-prometheus-ecosystem)
- [Cardinality, churn and ingestion](#cardinality-churn-and-ingestion)
- [Why VictoriaMetrics exists](#why-victoriametrics-exists)
- [Storage engine internals](#storage-engine-internals)
- [Mimir and distributed architecture](#mimir-and-distributed-architecture)
- [Evidence and benchmarks](#evidence-and-benchmarks)
- [VictoriaLogs and Tempo](#victorialogs-and-tempo)
- [Open questions and follow-up](#open-questions-and-follow-up)
- [References](#references)

## Lightning talk

Five minutes, mixed technical audience: application developers and infrastructure engineers, including people unfamiliar with metrics. Explain why metrics matter before discussing database internals. Use plain, precise English, short slide labels, concrete examples, minimal jargon without oversimplifying. Frame as an engineering investigation, not a sales pitch. Speaker notes may go deeper than the slides.

| Time | Slide | What to convey |
|---|---|---|
| 0:00–0:45 | Why metrics? | You deployed a new version. How do you know whether it made things worse? Request rate, errors, latency and resource use provide evidence. |
| 0:45–1:30 | Collecting metrics | Instrumentation/exporters → scrape or remote write → time-series database → Grafana/alerts. |
| 1:30–2:15 | Why metrics get expensive | Show a metric with labels, then multiply series across pods, services and clusters; distinguish series count from sample rate. |
| 2:15–3:45 | VictoriaMetrics | Prometheus-compatible alternative with a different storage engine; explain batching, persistent indexing and caching visually. |
| 3:45–5:00 | Why consider it? | Lower resource consumption in some workloads, single-node or cluster deployments, ecosystem compatibility, Thoughtworks experience; Mimir is a credible alternative. |

Candidate slide wording: **Lower memory consumption** — VictoriaMetrics can store and query the same metrics with less RAM than Prometheus or Mimir, depending on workload and deployment. Avoid universal percentages or saying it fixes cardinality.

Original longer outline (backup slides / speaker notes): observability signals; time-series data; Prometheus; cardinality and churn; VictoriaMetrics introduction; storage internals; Mimir/Thanos comparison; production evidence; VictoriaLogs; verdict.

Animation ideas (not yet produced): use a consistent 2D or lightly isometric/3D visual language. Show samples filling per-series chunks, completed chunks moving to disk, and metadata rows multiplying as label combinations increase. Contrast with VictoriaMetrics sorting batches into compressed parts, flushing and merging in the background. Separate logical structures from physical RAM/disk; memory-mapped files can occupy OS page cache. Avoid animations that imply Prometheus never compresses or VictoriaMetrics never uses RAM. A second optional illustration can show Kafka acknowledging writes before downstream consumers build blocks. Keep animations short; backup slides can explain the details.

## Metrics and the Prometheus ecosystem

Metrics are numeric measurements sampled over time. Logs record events; traces represent request execution across services. Example: request throughput, error rates, latency histograms, CPU and memory usage, orders processed. A counter increases until reset; a gauge can move in either direction; histogram observations summarize distributions. Metrics enable alerting, dashboards, regression detection, capacity planning and SLO evaluation.

Example exposition:

```text
orders_processed_total{status="success",region="east"} 4821
orders_processed_total{status="failure",region="east"} 37
process_resident_memory_bytes 134217728
```

Example PromQL:

```promql
sum by (status) (rate(orders_processed_total[5m]))
```

Prometheus typically scrapes instrumented applications/exporters periodically, stores samples, serves PromQL and evaluates rules. Grafana queries the backend to visualize them. Existing instrumentation, exporters and many dashboards can remain when the storage backend changes. VictoriaMetrics can scrape in single-node mode, receive Prometheus remote write or use vmagent for collection. MetricsQL is largely PromQL-compatible, not necessarily identical in every edge case; validate query semantics, alerts and histogram support.

## Cardinality, churn and ingestion

A series is identified by metric name and full label set. Cardinality is the number of distinct series in a relevant scope; active-series definitions differ across products and time windows. Churn is the rate at which new series identities appear (e.g. pod replacements). Sample rate is a different dimension.

- 100,000 series × 10 samples/minute = 1 million samples/minute.
- 1 million series × 1 sample/minute = the same throughput, but ten times the series identities.
- Illustrative upper bound: 500 series/pod × 10 pods/service × 50 services × 4 clusters = 1 million series. If a further independent label dimension multiplies this by ten, 10 million series at a 15-second interval would generate roughly 667,000 samples/sec. Real combinations are rarely fully populated; don't double-count labels already included in per-pod series.
- Avoid unbounded labels (request IDs, raw URLs, customer IDs); normalize routes where appropriate. Recreated pods can generate new label sets even if concurrency remains constant.

VictoriaMetrics does not remove the cardinality problem. It may lower the cost of legitimate series and churn. Too many active series can exceed cache capacity, increase CPU and disk I/O, and degrade ingestion. New series still need indexing; broad queries still process substantial data; index storage can exceed sample storage for sparse/churn-heavy workloads. Relabeling, instrumentation discipline and query limits remain important.

## Why VictoriaMetrics exists

Origin story discussed: founders had experience at an advertising technology company with high request volumes; adopted Prometheus in 2017 and encountered scaling pressure, while experience with ClickHouse suggested storage-engine techniques could be applied to Prometheus-style metrics. Development reportedly began in 2018; open sourced in April 2019. Verify exact dates and primary interview before presenting.

Distill the product pitch:
1. Resource efficiency (CPU, RAM, storage and query performance).
2. Scale and long retention (single binary or distributed cluster).
3. Compatibility with existing monitoring tooling and comparatively compact operations.

Mimir and Thanos also solve long-term storage and scaling, so the interesting comparison is the database engine, durability model, storage medium and operational footprint, not just features.

## Storage engine internals

### Prometheus

The TSDB head is the logical currently writable region, not a single entirely RAM-resident file. Per-series records, label postings/index, current writable chunks and bookkeeping occupy memory. Samples are compressed into chunks as they are appended. WAL supports recovery. Completed head chunks can be persisted to local memory-mapped files; the OS loads/evicts pages. Head compaction creates immutable blocks (typically two-hour initial blocks); historical blocks subsequently merge.

```mermaid
flowchart LR
  A[Samples] --> H[TSDB head]
  H --> W[WAL]
  H --> C[Completed mmap chunks]
  H --> B[Immutable blocks]
  B --> M[Larger compacted blocks]
```

Prometheus 2.19 (2020) introduced memory mapping of completed head chunks; reported savings were workload dependent (roughly 20–40% in earlier reading, verify original report). Later label representation improvements and Prometheus 3.x also matter. Head metadata and active chunks still consume memory. Do not compare a modern VictoriaMetrics release to a historical Prometheus version and generalize.

### VictoriaMetrics

Conceptual flow: resolve metric name/labels to series identity, buffer samples, sort and compress batches into parts, flush parts to persistent filesystem, merge parts in background. IndexDB maintains persistent mappings/inverted indexes with in-memory caches; time-scoped indexes can limit historical series lookup. Per-day indexing has its own costs and settings; verify current version behavior. Both systems compress and compact; the distinction is organization of the writable data, indexing/caching and persistence.

```mermaid
flowchart LR
  A[Samples] --> I[Series lookup]
  I <--> D[Persistent IndexDB and caches]
  I --> B[Batch and compress]
  B --> P[Persistent parts]
  P --> M[Background merges]
```

Persistent indexes and evictable caches can reduce per-series heap overhead at the cost of disk lookups. Memory usage is not fixed; query buffers, caches, ingestion buffers, OS page cache and concurrency still matter. Discuss compression and write amplification separately. Previous discussion noted a default five-second flush interval and possible recent-data loss on abrupt shutdown; verify exact persistence guarantees, settings and failure scenarios. Do not equate ACK with fsync or assume identical durability across products.

### Comparing fairly

Prometheus and Mimir are not simply RAM-only databases. VictoriaMetrics is not disk-only. Compare total system memory (including relevant cache and components), CPU, storage, ingestion lag, query latency and data durability under equivalent settings.

## Mimir and distributed architecture

Mimir is a horizontally scalable, Prometheus-derived TSDB backend. Historical blocks are stored in object storage in typical production deployments. Ingesters maintain recent head state, including per-series memory overhead. The object store does not eliminate this overhead.

Mimir supports monolithic/single-binary deployment; classic architecture can run with filesystem storage for local/small configurations. Verify supported production topology and flags for exact release. Grafana generally recommends distributed deployment for large production workloads. Monolithic mode is not the same as a single replica, and filesystem storage is not shared object storage.

Classic Mimir: distributor replicates writes to ingesters; ingesters maintain heads/WAL, serve recent data and ship blocks. Query path uses ingesters plus store gateways/object storage. New ingest-storage architecture: distributor writes to Kafka-compatible durable stream, ingesters consume asynchronously and build TSDB blocks. Query services read recent state and historical blocks. Kafka decouples write availability from ingester availability within configured capacity and retention; it does not replace TSDB blocks. Consumer lag may delay visibility; strong read consistency can wait for offsets. Kafka adds its own operational and cost footprint; replication and query fanout can be reduced. Grafana has discussed WarpStream and object-storage-backed streaming; vendor-reported cloud savings are not universal self-hosted results.

```mermaid
flowchart LR
  A[Prometheus or Alloy] --> D[Distributor]
  D --> K[Kafka-compatible stream]
  K --> I[Ingester: TSDB head]
  I --> O[Object storage]
  Q[Query services] --> I
  Q --> O
```

VictoriaMetrics cluster splits vminsert, vmstorage and vmselect; vmstorage uses persistent filesystems. Replication, deduplication, backups, failure domains and node scaling require deliberate configuration. No external ingestion broker required. vmagent may buffer remote writes. Single-node VictoriaMetrics can be compelling when one node suffices and the failure/recovery requirements are acceptable. Mimir may be a better fit when object storage, multi-tenancy, existing Grafana expertise and independent scaling matter. Thanos is another relevant Prometheus/object storage approach.

| Dimension | Prometheus | VictoriaMetrics | Mimir |
|---|---|---|---|
| Primary engine | Prometheus TSDB | Custom time-series engine | Prometheus-derived TSDB |
| Typical durable storage | Local filesystem | Persistent filesystem | Object storage for historical blocks |
| Deployment | Standalone server | Single node or cluster | Monolithic or microservices |
| Scraping | Built in | Single node or vmagent | External collector |
| Kafka | Not required | Not required | Preferred newer ingest architecture; classic differs |
| Memory | Head state and caches | Series caches, buffers and query state | Head state plus distributed services |

## Evidence and benchmarks

Thoughtworks Radar: README records Trial October 2022 and Adopt November 2026, and a reported workload of 5 million samples/sec with 20–30 labels per metric. This is production scale evidence, not a controlled comparison. VictoriaLogs is recorded as Trial. Confirm Radar details before publication.

Prior research leads (figures transcribed from our discussion, not independently revalidated for this commit):

| Source | Reported observation | Caveat |
|---|---|---|
| VictoriaMetrics 2024 cost benchmark | ~80k samples/sec, seven days; peak RAM ~8.12 GiB Prometheus vs ~4.5 GiB VM (~45% lower) | Vendor-run; check versions, metric definitions, cache accounting and settings |
| VictoriaMetrics 2022 Mimir benchmark | ~5.5M initial series, ~360k samples/sec; VM roughly one fifth of Mimir memory | Vendor-run, predates Mimir 3.x/Kafka architecture; replication and service footprint need matching |
| Endure observability cost optimization (2026 lead) | Reportedly lower VM CPU/RAM vs existing Mimir and slightly better latency | Exact versions/numbers not established; locate original |
| Trade Republic side-by-side at 100M active series (2026 talk lead) | Promising production comparison | Locate recording/slides; results not established |
| OpenObserve metrics benchmark (Nov 2026 lead) | Reported query geomean 374 ms VM vs 1090 ms Mimir, 1.34M series/2.2B samples | Competing vendor; single-node NVMe, pre-ingested query test, not a RAM benchmark; verify source |
| Grafana Mimir architectural shift | Prior discussion reported 25% cloud TCO reduction including WarpStream | Vendor/cloud-specific; verify source and baseline |

Do not use the 2022 fivefold RAM difference as a prediction of current Mimir. A fair statement is that VictoriaMetrics can use less memory than either Prometheus or Mimir; the magnitude depends on series count, churn, scrape interval, query workload, retention, replication, hardware and deployment topology. A modern controlled test is still missing.

## VictoriaLogs and Tempo

Keep outside five-minute core unless time permits. VictoriaLogs is a related log engine with field-oriented compressed storage, high-cardinality field searches and query acceleration. Loki historically uses compressed chunks and TSDB indexes, with structured metadata for high-cardinality fields; Grafana has discussed Kafka-backed ingestion and columnar DataObjects. Check release maturity before claiming GA. Tempo uses Parquet blocks in object storage; newer distributed architecture uses Kafka with independent block-building, live query and metrics-generation consumers. Mimir uses Prometheus-derived blocks, not Parquet. Object storage is an infrastructure interface, not a file format.

## Open questions and follow-up

- [ ] Verify origin story, dates and source interview.
- [ ] Read Prometheus head and VictoriaMetrics ingestion/IndexDB internals carefully; identify comparable memory structures, compression and write durability.
- [ ] Locate Trade Republic, Endure and OpenObserve primary materials; record date, versions, configurations, replication, metrics, and limitations.
- [ ] Compare contemporary Prometheus 3.x, VictoriaMetrics and Mimir 3.x; classic vs ingest-storage where relevant.
- [ ] Design reproducible test: fixed sample rate while varying series count, then fixed active series while varying churn; add query concurrency and retention tests. Match durability, resources, replication, deduplication, histogram semantics. Measure heap, RSS, cgroup/cache memory, CPU, disk bytes, IOPS, ingestion lag, query p50/p95 and recovery.
- [ ] Verify Mimir single-binary production guidance and VictoriaMetrics durability assumptions.
- [ ] Make slide-friendly diagrams and optional short animations; keep research detail in notes and Q&A.
- [ ] Rehearse five-minute timing; leave a clear closing recommendation about when evaluation is worthwhile.
- [ ] Check links and every numerical claim against originals before final slides.

## References

Primary documentation and engineering reading:
- [VictoriaMetrics docs](https://docs.victoriametrics.com/)
- [VictoriaMetrics ingestion internals](https://victoriametrics.com/blog/vmstorage-how-it-handles-data-ingestion/)
- [VictoriaMetrics IndexDB internals](https://victoriametrics.com/blog/vmstorage-how-indexdb-works/)
- [Prometheus TSDB head block](https://ganeshvernekar.com/blog/prometheus-tsdb-the-head-block/)
- [Prometheus storage docs](https://prometheus.io/docs/prometheus/latest/storage/)
- [Mimir architecture: ingest storage](https://grafana.com/docs/mimir/latest/get-started/about-grafana-mimir-architecture/about-ingest-storage-architecture/)
- [Mimir documentation](https://grafana.com/docs/mimir/latest/)
- [Mimir next-generation architecture](https://grafana.com/blog/mimir-s-next-gen-architecturekafka-in-the-middle-object-storage-underneath-and-a-whole-lot-less-coupling/)
- [Tempo 3.0 release notes](https://grafana.com/docs/tempo/latest/release-notes/v3-0/)
- [GrafanaCON Loki architecture session](https://grafana.com/events/grafanacon/2026/agenda/loki-petabyte-scale-logging-architecture/)
- [VictoriaLogs docs](https://docs.victoriametrics.com/victorialogs/)
- [Thoughtworks VictoriaMetrics Radar entry](https://www.thoughtworks.com/en-us/radar/platforms/victoriametrics)
- [Thoughtworks VictoriaLogs Radar entry](https://www.thoughtworks.com/en-us/radar/platforms/victorialogs)

Benchmarks from earlier discussion:
- [VictoriaMetrics reducing costs, part 1](https://victoriametrics.com/blog/reducing-costs-p1/)
- [VictoriaMetrics vs Mimir benchmark](https://victoriametrics.com/blog/mimir-benchmark/)

Additional leads above intentionally listed by title rather than guessed URLs. This is a research log, not a source-verified final slide deck.
