# pstack demo plan — draft

Goal: in about 75 seconds, show that one `/poteto-mode` prompt turns into a playbook, a todo list, a reproduced bug, a fix and a passing check. Fast inference makes that fit in a lightning talk.

## Stack

| Part | Choice | Why |
|---|---|---|
| Harness | OpenCode 2 | Native Cerebras provider (`opencode auth login`). Radar Volume 35: Adopt. |
| Skills | pstack via the community port `michael-denyer/pstack-claude` (`npx open-pstack --only opencode`) | The official plugin targets Cursor and Claude Code only. The port adds routing in OpenCode root sessions and registers `pstack:poteto-agent` as a subagent. |
| Model | Cerebras, OpenAI-compatible API at `https://api.cerebras.ai/v1` | Generation at roughly 1,000–2,000 tokens/s, depending on the model. |

Not Claude Code: it needs an Anthropic-compatible API, and Cerebras serves an OpenAI-compatible one.

## Which Cerebras plan and model

David already uses Qwen 3.8 27B and Inkling 2 Mini with pstack-length instructions, so instruction-following is not the open question. Speed and limits are. Vendor-reported numbers, checked 2026-12-17:

| Model | Where | Speed | Price (in / out per 1M) | Notes |
|---|---|---|---|---|
| Qwen 3.8 27B (`qwen-3.8-27b`) | Cerebras shared tier | about 1,500–1,850 tok/s (launch posts said 1,500; current docs list 1,850) | $0.99 / $1.49 | 128K context on paid tiers. **150K tokens-per-minute cap**, counting input. |
| Inkling 2 Small (`inkling-2-small`) | Cerebras, limited preview to 2027-01-13 | up to 2,000 tok/s | $0.19 / $1.50 | 594B MoE, 17B active. Free trial in the preview. |
| Inkling 2 Mini | **Not on Cerebras** (as of 2026-12-17) | about 158 tok/s on one RTX 5090 (vLLM); about 210 tok/s on an M5 Ultra Mac Studio | local | Runs on the 5090 eGPU. A good "same skills, local model" contrast, not a speed demo. |

The rate limit matters more than raw speed. pstack sends `poteto-mode`, a playbook and principle files every turn, so input tokens are large. At 150K tokens per minute on the Qwen shared tier, a few large turns per minute hit the cap. Measure a full bug-fix run against the cap before the talk.

If the talk is after 2027-01-13, Inkling 2 Small may no longer be in preview. Check its status and pricing then.

Other options seen: GLM 5.1 and Kimi K2.7 Code are Dedicated only. Cerebras Code ($50 / $200 a month) advertises GLM 4.7 at 1,000+ tok/s.

## Setup before the talk

1. Install OpenCode 2. `opencode auth login`, pick Cerebras, paste the key.
2. `npx open-pstack --only opencode`. Restart OpenCode. Check the routing: `opencode api get /api/skill` should list the `pstack-` skills.
3. Run `setup-pstack` and map **every role** to the one Cerebras model. Otherwise the defaults name Claude and Gemini models that this setup cannot reach.
4. Build a tiny demo repo with one seeded bug and a one-line test command. Candidates:
   - An export that writes duplicate rows when a retry lands mid-run (matches the README example).
   - A double-click on "submit" that sends two emails.
   - Pagination that skips the last item.
5. Rehearse the exact prompt 10+ times. Record the best run as the fallback.

## On stage

1. Slide 8 shows the three onboarding commands. Do not type them live.
2. Switch to the terminal. Type:
   `/poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.`
3. Point at three moments, nothing else:
   - The **Bug fix** playbook steps land in the todo list.
   - The repro **fails** before the fix.
   - The same repro **passes** after the fix.
4. If it stalls past about 60 s, switch to the recording.

## Honest caveats to say or show

- One fast open model replaces pstack's mix of frontier models. The review panels lose model diversity, which is part of the point of `/interrogate`.
- Speed makes the flow watchable. It does not prove that the same model writes code as well as the defaults.
- The OpenCode port is community-maintained, not from Lauren Tan or Cursor.

## Open questions

- [ ] Qwen 3.8 27B or Inkling 2 Small? Measure a full run against the 150K TPM cap.
- [x] Instruction-following: David already runs Qwen 3.8 27B and Inkling 2 Mini with this kind of prompt.
- [ ] Does subagent delegation work in OpenCode with that model?
- [ ] Live or recorded first? Room network and API rate limits decide.
- [ ] Backup plan: the same prompt in Claude Code with the official plugin, recorded and sped up.
