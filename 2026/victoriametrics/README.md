# VictoriaMetrics

Homepage: https://victoriametrics.com/

GitHub: https://github.com/VictoriaMetrics/VictoriaMetrics

Documentation: https://docs.victoriametrics.com/

Tech Radar: https://www.thoughtworks.com/en-us/radar/platforms/victoriametrics

**Assessment:** Adopt (November 2026, Volume 35)

Previously: Trial (October 2022, Volume 27)

VictoriaMetrics is an open-source time-series database and monitoring solution compatible with the Prometheus ecosystem. It is designed for efficient metrics ingestion, storage, querying, and large-scale observability workloads.

Thoughtworks reports a project processing five million samples per second with 20–30 labels per metric. This is an example of scale, not a comparative benchmark.

## Related technology: VictoriaLogs

Homepage: https://docs.victoriametrics.com/victorialogs/

GitHub: https://github.com/VictoriaMetrics/VictoriaLogs

Tech Radar: https://www.thoughtworks.com/en-us/radar/platforms/victorialogs

**Assessment:** Trial (November 2026, Volume 35)

<!-- Assessments above are Thoughtworks' ratings, not the presenter's independent verdict. -->

## Presentation

Slides: https://dbirks.github.io/techradar/2026/victoriametrics/ (source: [slides/](slides/index.html)). Use the arrow keys or a clicker; press F for full screen; drag a 3D scene to rotate it.

**My take:** Trial. If one Prometheus server handles your series today, keep it. Trial VictoriaMetrics when memory, retention, or the one-server limit starts to hurt.

## Working material

- [Research notes and five-minute lightning talk outline](NOTES.md)
- [Storyboard (current deck, 11 slides)](STORYBOARD.md)
- [Look and feel + 3D renderer](design/README.md)
