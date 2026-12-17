# Default preset

This bundle installs the **Default** agent preset (`default`). Default is
derived from the shipped standard preset and is intended for DeepSeek Harness
development. It keeps standard's broad tool surface but uses a shallow
execution policy so that a small code or plugin change does not turn into a long
autonomous verification, Playwright, or delegation loop.

## Design rationale

The preset is deliberately wider than the earlier minimal Default. The speed
problem it addresses is behavioral, not a token-budget problem: a large
engineering system prompt, todo state, subagent orchestration, and background
jobs can make the model run long verification chains and parallel workers for
small changes. Removing just those amplifiers recovers most of the execution
time while keeping the rest of standard's useful tools.

The resulting shape is a **wide tool surface with a single-agent, foreground
execution mode**:

- Keep standard's file, shell, search, web, deliverable, DSH, planning, goal,
  schedule, compaction, and sandbox capabilities.
- Remove the standard engineering prompt, todo, subagents and their workflow or
  Team variants, and model-facing background jobs.
- Keep todo and subagent families masked even if a later host composition or
  plugin change tries to add them again.

Goal and schedule remain because standard includes them and they were not part
of the speed problem. They are still stateful tools; a future preset variant can
remove them when a smaller state surface matters more than standard alignment.
The prompt does not repeat standard's usage constraints for those tools, so
their tool descriptions and model judgment govern them.

The preset does not remove the user's own instructions. `AGENTS.md` is still
injected through `dsh-agent-instructions`; in particular, a repository rule
that asks for relevant targeted tests still applies. If verification becomes
excessive again, a short user-level verification preference is the surgical
fix rather than restoring the full engineering prompt.

## Enabled tools

- File tools from `dsh-tool-fs`: `read`, `write`, `edit`, `apply_patch`, and
  `read_image`. The `applyPatch` and `readImage` switches use their standard
  defaults.
- Shell tools: `bash` on non-Windows hosts and `pwsh` on Windows. Both run in
  the host sandbox and are foreground-only: `enableRunInBackground` and
  `promoteOnTimeout` are false.
- `grep` and `glob` from `dsh-tool-fs-search`.
- `web_search`, `web_fetch`, and `ask_user_question`.
- The `skill` loader and session skill catalog, including the installed
  `dsh-doc` and `dsh-upgrade-plugin` skills.
- `cordis_inspect` for read-only DSH runtime inspection.
- `plugin_manager` for profile bundle and plugin management where the profile
  context exists; every action requires danger-full-access or approval.
- Tools and resources from host-configured MCP servers, exposed directly.
- `present` and the standard document tool provider. Its render/convert tools
  activate after an Office skill loads, as in standard.
- The standard goal command/tool and schedule tools.
- Manual plan mode and `exit_plan_mode` while plan mode is active.
- Automatic compaction, `/compact`, and standard's tool-result pruner.

## Removed from the standard surface

- `todo_write` and Todo state.
- The subagent family: `subagent`, `subagent_fork`, subagent controls, model
  discovery, message/wait/interrupt tools, workflow, and Agent Team task state.
  Workflow and Team are removed with the subagent family because they are
  another path to multi-agent orchestration.
- Model-facing background jobs: `job_list`, `job_output`, and `job_kill`.
  Bash and PowerShell background execution and timeout promotion are also
  disabled, so the model cannot create an unmanaged background run through the
  shell tool.
- The standard system prompt sections, including the long engineering process
  guidance, core tool guidance, plan-mode long text, and DSH/Web procedural
  instructions. A short complete persona replaces them.
- The previous custom plan-artifact plugin. The plan mode itself remains, but
  plans are no longer copied to `$DSH_HOME/plans/default`.
- The earlier local unconfined filesystem and shell providers. Default now uses
  standard's host sandbox tools.

The host still mounts services such as jobs, subagents, Agent Teams, goals, and
schedules for other presets. Default does not expose the removed model tools,
and the scoped guard keeps those names masked in Default.

## Prompt and runtime context

`dsh-persona` uses `complete: true`, so the configured text is the only
system-prompt section. Standard's tool guidance, file-reference guidance,
DSH/Web procedural sections, and plan-mode's long policy are not appended.
The short text tells the model to follow `AGENTS.md`, to use `read`, search, and
edit tools directly, and to use the installed DSH documentation skill and
`cordis_inspect` for DSH facts.

`includeRuntimeContext` is true, so standard's runtime context remains visible:
the time context, the current working directory, the DSH implementation
checkout, and the Web GUI URL. These are factual context, not the engineering
process prompt. Because the persona is complete, the explanatory DSH/Web system
sections that surround those runtime values remain suppressed. Host MCP server
instructions may still arrive as optional runtime context.

The normal user-global and project `AGENTS.md` chain is injected by
`dsh-agent-instructions` as durable user messages.

## Stateful-tool guard

The native tool registry has no static allow list because MCP tools can appear
after a server connects. To keep the removed orchestration tools out without
that allow list, the package-root plugin
`@local/dsh-default-preset/tool-policy` applies a scoped
`ctx.tools.restrict({ deny })` mask. The exact names are in
[`tool-policy.js`](tool-policy.js).

The mask covers background jobs, the subagent family, Agent Team task state,
workflow, ralph, and todo. It does not cover goal or schedule, which are part of
the standard surface. It applies to inherited tools, so these names remain
hidden even if a host row or plugin later registers them. The guard does not
mount tools, add prompt sections, or block Default's own tools, the DSH
inspection and management tools, dynamic MCP tools, or MCP resource tools.

This is a name-based exposure guard, not a sandbox or an approval policy. It
does not stop `plugin_manager` from managing profile bundles or listing host
rows, and a future orchestration tool under a new name would need to be added to
the list. If one of the removed tools is intentionally enabled in Default later,
remove its name from the guard and mount its provider row.

## Plan mode, compaction, and sandbox

Plan mode is manual: `/plan` enters it and nothing enters it automatically. The
plan-mode plugin is mounted inside a group that isolates its `planMode` service;
without that isolation DSH rejects the preset with
`Preset services require isolate realms: planMode`. Its configured guidance is
the short boundary used by the persona. The previous plan-artifact writer is
not part of this preset.

Automatic compaction uses `dsh-compaction-basic`; the human-facing `/compact`
command uses `dsh-command-compact`; and
`dsh-compaction-tool-result-pruner` trims tool results above standard's
threshold. DSH has no model-callable compaction tool.

File and shell work uses standard's host sandbox providers. No local unconfined
filesystem or shell provider is mounted here. The profile's permission preset
sets the resulting confinement and approval policy; this repository's Web
profile uses danger-full-access, so operations are broadly permitted there.

## Skills and MCP

Skills come from the default project and user roots, the installed
`@deepseek-ai/dsh-agent-preset/skills` directory, and host-level providers. The
installed directory supplies the built-in `dsh-doc` and `dsh-upgrade-plugin`
skills. The `skill` tool renders the session catalog and loads instructions on
demand.

MCP tools and resources come from servers configured in the host profile. The
host `mcp-manager` uses eager tool loading by default, so
`mcp__<server>__<tool>` tools are exposed directly. On-demand loading is a
per-server host setting outside this preset.

## Not enabled

- Todo and Todo prompt guidance.
- Subagent, Agent Team task-board, workflow, and ralph tools.
- Background-job tools and managed background shell execution.
- `tool-plugin-market` is present as a disabled standard row.
- The previous custom plan-artifact plugin.
- Local unconfined filesystem and shell providers.

## Usage

Install the bundle, create a new session, and select **Default** as the agent
preset. Existing sessions keep their current preset revision.
