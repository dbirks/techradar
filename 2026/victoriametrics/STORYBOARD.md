# VictoriaMetrics: storyboard (deck v5)

This is the text of the current deck, slide by slide. The deck is a five-minute lightning talk with no speaker notes, so everything the audience needs is on the slide. The live slides are in [slides/](slides/index.html). The look is described in [design/README.md](design/README.md).

Writing style: informed by ASD-STE100 Simplified Technical English. Short, active sentences, one meaning per word, and technical terms where they help. Orange marks something meaningful, or nothing.

11 slides, 300 s, about 27 s each.

### 01 Title

- Kicker: Winter 2026 · Tech Radar
- **VictoriaMetrics**
- Box: A Prometheus-compatible time-series database · Thoughtworks Radar: Adopt · 5 min
- Visual (3D): a moving line chart with three lines, one per replica: `pod="api-0"`, `pod="api-1"`, `pod="api-2"`. Under it: `process_resident_memory_bytes`, one series per pod.

### 02 Three things you can watch

Three boxes, each with a solid light-purple header bar.

- **METRICS**: a small line chart. Numbers measured over time: requests, memory, orders.
- **LOGS**: four log lines (INFO, WARN, ERROR). Timestamped records of events: what happened, and when.
- **TRACES**: a span waterfall (checkout → payments → fraud → db.query). How long each step of one request takes, across services and inside your code.

### 03 Out of the box vs custom to your app

Two panels, no slide title.

- **OUT OF THE BOX**
  - `http_requests_total`: requests per second, by status code (`code="200"`, `"404"`, `"500"`)
  - `process_resident_memory_bytes`: memory
  - `process_cpu_seconds_total`: CPU
- **CUSTOM TO YOUR APP**
  - `payments_total`: payments per second, by status (`status="succeeded"`, `status="failed"`)
  - `orders_processed_total`: orders per second, by channel (`channel="web"`, `channel="mobile"`)
  - `checkout_queue_depth`: orders waiting
- Box: **counter**: only goes up (requests, orders). **gauge**: goes up and down (memory, queue depth).

### 04 Anatomy of a metric

- `http_requests_total{route="/checkout", status="500"} 4821`, with separate brackets for the metric name, the `route` label, the `status` label, and the value.
- One series, scraped every 15s: a table of four (time, value) samples and a small line chart.
- Box: Name + labels = one **series**. Each scrape adds one sample: (time, value). A list of those is **time-series data** (orange).

### 05 Prometheus

- Visual (3D): an arm reaches from Prometheus to each app's `/metrics`, grabs a block, and pulls it back. Prometheus sends data on to a Grafana panel.
- Box: Prometheus **pulls** (scrapes) the **/metrics** endpoint of each app every 15–60s. It stores the samples.
- Box: Grafana queries Prometheus in PromQL to show dashboards to users.

### 06 Cardinality

- Box: **Cardinality**: the number of unique series. Each new label value makes a new series.
- Bad labels, each with an arrow to the fix:
  - `pod="checkout-7f9c4-x2kq"` → remove (changes on every deploy)
  - `request_id="b3f19c2e"` → remove (one series per request)
  - `session_id="s-81f2a0"` → remove (one series per session)
  - `client_ip="203.0.113.7"` → remove (one series per client)
  - `path="/users/123/orders"` → `route="/users/{id}/orders"` (orange; use the route template)
- Put IDs and raw paths in logs and traces instead.

### 07 Where the newest data lives

- Visual (3D), left and right lanes, each labelled:
  - Left: memory: last 1–3h · disk: block every 2h
  - Right: memory: a few seconds · disk + OS file cache
- Box: **Prometheus**. Keeps every series from the last 1–3 hours in process memory. Writes a block to disk every 2 hours.
- Box: **VictoriaMetrics**. Writes compressed parts to disk every few seconds. Hot data stays in the OS file cache: still RAM, but the kernel can reclaim it.

Background for questions: new samples move to an in-memory part after about 2 s or about 120 MB, whichever comes first, and in-memory parts go to disk every 5 s. At normal load the 2-second timer wins.

### 08 Same pieces, new names

| role | Prometheus | VictoriaMetrics |
| --- | --- | --- |
| scrape | Prometheus | vmagent, same scrape config |
| store | Prometheus | VictoriaMetrics |
| query | PromQL | MetricsQL (runs PromQL) |
| alert rules | Prometheus | vmalert, same Alertmanager |
| dashboards | Grafana | Grafana, same data source type |
| apps | /metrics | unchanged |

- Visual (3D): app → Prometheus → Grafana, and app → vmagent (scrapes) → VictoriaMetrics → Grafana.

### 09 What Thoughtworks says

- Radar strip: Trial (Oct 2022) → Adopt (Nov 2026, orange).
- Quote box: "A reliable choice for organizations operating large-scale, self-managed observability platforms." Thoughtworks Technology Radar, Vol. 35.
- Box: One project: **5M samples/s**, 20–30 labels per metric. Their reasons: it handles the high-volume, high-cardinality metrics that strain Prometheus; it runs as a single node or as a cluster; and it stays compatible with Prometheus APIs, remote write, and OpenTelemetry.

### 10 VictoriaMetrics or Mimir?

| | Prometheus | VictoriaMetrics | Mimir |
| --- | --- | --- | --- |
| scrape | built in | vmagent | Prometheus or Alloy |
| receive writes | built in | vminsert | distributor |
| recent data | head (memory) | vmstorage | ingester (memory) |
| long-term data | local disk | vmstorage (disk) | object storage (S3, GCS) |
| queries | built in | vmselect | querier |
| alert rules | built in | vmalert | ruler |

- Box: **VictoriaMetrics**: its own storage engine. Less memory per series. Local disks. One binary to start.
- Box: **Mimir**: the Prometheus storage engine on many ingesters. Each series is in memory on 3 ingesters by default. Old blocks go to object storage.

### 11 In closing

- Radar strip: **Me: Trial** (orange) · Thoughtworks: Adopt.
- Box: If one Prometheus server handles your series today, keep it.
- Box: Trial VictoriaMetrics when memory, retention, or the one-server limit starts to hurt. It takes remote write, speaks PromQL, and plugs into Grafana, so you can run it next to Prometheus first.
