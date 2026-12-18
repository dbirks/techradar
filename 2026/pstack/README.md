# pstack

Slides: https://dbirks.github.io/techradar/2026/pstack/ (deploy not yet verified)

Homepage: https://github.com/cursor/plugins/tree/main/pstack

GitHub: https://github.com/cursor/plugins (the `pstack/` folder)

Guide: https://github.com/cursor/plugins/tree/main/pstack/docs/guide

Tech Radar: not on the Radar. Checked Volume 34 (April 2026) and Volume 35 (November 2026).

**Assessment:** None from Thoughtworks. Closest blips are Superpowers (Assess, Volume 34), mattpocock/skills (Trial, Volume 35) and agent skill cognitive surrender (Caution, Volume 35). See [NOTES.md](NOTES.md#radar-context).

pstack is an open-source (MIT) plugin of agent skills by Lauren Tan (poteto), an engineer at Cursor. It packages her own coding-agent workflow as plain `SKILL.md` files: one router skill (`/poteto-mode`) that picks a playbook for the task, plus engineering principles, review and verification skills, and two subagents. Its stated goal is less code with more verification, so you can trust one agent and then run several in parallel. It is built for Cursor and also installs in Claude Code.

## Working material

- [How pstack is meant to be used](OVERVIEW.md)
- [Research notes](NOTES.md)
- [Slide storyboard (content draft)](STORYBOARD.md)
- [Demo plan](DEMO.md)
- [Build brief for the slides](BUILD-BRIEF.md)
