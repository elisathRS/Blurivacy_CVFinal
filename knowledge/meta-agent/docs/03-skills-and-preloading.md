# 03 — Skills and preloading them into agents

Sources: Claude Code docs, *Extend Claude with skills*, https://code.claude.com/docs/en/skills, and *Create custom subagents*, https://code.claude.com/docs/en/sub-agents (fetched 2026-12).

## Where a project skill lives
> Project: "`.claude/skills/<skill-name>/SKILL.md`" — "Sessions in this repository … Commit it so your team gets it too"

> "Configure a skill with YAML frontmatter between `---` markers at the top of `SKILL.md`, and write the
> skill's instructions as Markdown after the closing `---`. Field names use lowercase words separated by
> hyphens, except `when_to_use`."

## The fields that matter here
| Field | From the docs |
|---|---|
| `name` | "Command name shown in the `/` menu. Defaults to the directory name." |
| `description` | "Put the key use case first: the combined `description` and `when_to_use` text is truncated at 1,536 characters in the skill listing to reduce context usage." |
| `when_to_use` | "Appended to `description` in the skill listing and counts toward the 1,536-character cap." |
| `disable-model-invocation` | "Set to `true` to prevent Claude from automatically loading this skill. … Also prevents the skill from being preloaded into subagents" |
| `user-invocable` | "Set to `false` when only Claude should invoke the skill … Use for background knowledge users shouldn't invoke directly." |
| `allowed-tools` | "Tools Claude can use without asking permission during the turn that invokes this skill." |
| `paths` | "Glob patterns for the files that activate this skill" |

## Supporting files
> "Skills can include multiple files in their directory. This keeps `SKILL.md` focused on the essentials
> while letting Claude access detailed reference material only when needed."

## Preloading with an agent's `skills:` field
> "The full content of each listed skill is injected into the subagent's context at startup, up to the
> first 32 distinct names in the list. This field controls which skills are preloaded, not which skills
> the subagent can access: without it, the subagent can still discover and invoke project, user, and
> plugin skills through the Skill tool during execution."

> "You can't preload skills that set `disable-model-invocation: true`, since preloading draws from the
> same set of skills Claude can invoke."

## Blurivacy rules that follow
- Every name in an agent's `skills:` must be a folder in `.claude/skills/`, at most 32 per agent.
- No Blurivacy skill sets `disable-model-invocation: true`, because every skill is preloaded by some agent.
- Because the full text is injected, keep each `SKILL.md` short. Long references go in `knowledge/<agent>/docs/`.
