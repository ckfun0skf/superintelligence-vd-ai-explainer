# AI Deep-Dive Series — Planning Hub

**Status:** Planning continues. Part 01 has an approved English narration/visual-design draft, a standalone eight-scene preview page, and an eight-chapter Charon voice track. Audio-driven chapter timing has been generated; full browser playback QA and MP4 export remain pending.

## Purpose

The existing film, *From Prompt to Action*, is the broad introduction. These are three separate, standalone deep-dive videos on topics the first film introduces but does not fully unpack: Transformer/self-attention, neural networks and LLM training, and temperature/sampling. A viewer must be able to watch any one of them without first watching the other two.

**Working series name:** *AI Under the Hood* (placeholder)

**Working language assumption:** English narration and in-frame interface labels, matching the first film; planning notes are in Traditional Chinese. Review captions, if used, stay outside the 16:9 film frame.

**Standalone rule:** Each episode gets its own hook, a brief context reset, plain-language definitions, one complete worked example, and a clear recap/ending. Avoid “as we explained in Part 1” dependencies. The suggested release order is editorial guidance, not a viewing prerequisite.

**Continuity:** Reuse the Taipei nature-weekend request and the $8,000 budget as a familiar anchor, but introduce a small, purpose-built example in each episode when it makes a technical mechanism easier to see. Keep the established dark, polished, interactive-textbook visual language, with more continuous motion and recognizable app-like UI than static title cards.

## Proposed watch order

| Part | Working title | Main question | Planning status |
|---|---|---|---|
| 01 | **How Transformers Work: Self-Attention, Q/K/V & Context** | How can a model connect relevant tokens across a prompt and build contextual representations? | [Standalone preview with narration](../../series/transformer-attention/); about 7:00.5; [English script + visual design](./01-transformer-and-attention-script.md) |
| 02 | **How LLMs Are Trained: Neural Networks, Prediction & Fine-Tuning** | How do a network's parameters get learned and then shaped into an assistant? | Initial outline in [Part 02](./02-neural-networks-and-llm-training.md) |
| 03 | **AI Temperature Explained: Why Answers Can Vary** | How does temperature change next-token selection, and what does it not control? | Planned as **Deep Dive 04**: [production plan](./04-temperature-and-sampling-plan.md) (original outline in [Part 03](./03-temperature-and-sampling.md)) |
| 04 | **Why AI Forgets: The Context Window and Memory** | How can a chat use what was said ten messages ago, and why does a new chat start fresh? | Planned as **Deep Dive 05**: [production plan](./05-context-window-and-memory-plan.md) and [script](./context-window-narrator-script.md); [film page](../../series/context-window/) |

## Editorial map: avoid repeating the first film

- The first film already introduces tokens, attention as context-sensitive relationships, one-token-at-a-time generation, a simplified training update, and output variation.
- Part 01 should explain the *mechanism and architecture*: token representations, positional information, self-attention, Query/Key/Value, attention weights, heads, Transformer blocks, and causal masking. It should not become a full training tutorial.
- Part 02 should explain the *learning process*: network parameters, prediction and loss, gradient-based updates, pre-training versus post-training, checkpoints, and why a conversation normally does not rewrite the model's weights. It should briefly recall attention only as part of the forward pass.
- Part 03 should explain the *decoding choice*: logits/probabilities, temperature, sampling, and reproducibility. It should not imply temperature changes model knowledge or guarantees deterministic answers.

## Suggested future page structure

Keep the existing root preview page for the original film unchanged. Part 01 now has a separate page at `/series/transformer-attention/`, with its own 16:9 frame, eight-scene timeline, and chapter rail. Part 02 and Part 03 can use `/series/llm-training/` and `/series/temperature/` when their visual prototypes are ready; each film should keep its timeline, audio, chapters, and assets independent.

## Reference buttons on the original YouTube video

After each deep-dive video is available on YouTube, add a YouTube Card (the in-video reference button) to the original upload at the related spoken beat. The MP4 picture does not need to be re-rendered; these are YouTube publishing settings. Until a linked video is published, leave the Card unset and use a description/chapter link later as a fallback.

| Deep-dive video | Suggested card placement in the original film | Why here |
|---|---|---|
| Transformer & Attention | **01:13.6** (73.6 s), as Section 03 names Transformer attention and starts explaining relationships | The viewer has just reached the mechanism this video unpacks. |
| Neural Networks & LLM Training | **05:06.7** (306.7 s), at the first spoken pre-training explanation in Section 07 | This is the clearest point where the original film moves from model use to how models learn. |
| Temperature & Sampling | **06:45.7** (405.7 s), when Section 08 explains that temperature changes variation | The Card appears at the exact concept rather than at the later general recap. |

These are target placements to confirm in YouTube Studio after the deep-dive uploads exist. Add a matching link to the original video's description as a stable alternative.

## Recommended next step

Listen through the generated Part 01 Charon chapter joins, finish full-length browser QA and transcript synchronization, then export the video. The other two episodes remain at outline stage.
