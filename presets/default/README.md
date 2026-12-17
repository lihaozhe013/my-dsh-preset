# Default preset

This bundle installs the **Default** agent preset (`default`) for daily
use.

## Enabled tools

- `read`, `write`, `edit`
- `bash` (foreground only, local host shell)
- `grep`, `glob`
- `web_search`, `web_fetch`
- `ask_user_question`
- The `skill` loader and session skill catalog
- `cordis_inspect` for read-only DSH runtime inspection
- `plugin_manager` for profile bundle and plugin management (where the
  profile context exists; every action requires danger-full-access or approval)
- Tools and resources from MCP servers configured in the host profile
- `exit_plan_mode` while plan mode is active

The native tool registry has no static allow list, so the `skill` loader and
dynamic MCP tools are exposed directly; the preset adds no tool-search layer.
The `/plan` command is manual; nothing enters plan mode automatically. The
system prompt supplies only the minimal plan boundary, and plan mode's built-in
long prompt is suppressed by the complete persona. The presence of
`exit_plan_mode` tells the model that plan mode is active.

Automatic compaction uses `dsh-compaction-basic`, and the human-facing
`/compact` command uses `dsh-command-compact` for on-demand condensation. DSH
has no model-callable compaction tool. The command works while the agent is
idle, and prompts submitted while it runs start after condensation finishes.

The plan-mode plugin is mounted inside a group that isolates its `planMode`
service. This is required: without that isolation, DSH rejects the preset with
`Preset services require isolate realms: planMode`.

## Skills and MCP

Skills come from the default project and user roots, the installed
`@deepseek-ai/dsh-agent-preset/skills` directory, and host-level providers. The
installed directory supplies the built-in `dsh-doc` and `dsh-upgrade-plugin`
skills. The `skill` tool renders the session catalog and loads instructions on
demand; it is a loader, not a tool-search mechanism.

MCP tools and resources come from servers configured in the host profile. The
host `mcp-manager` uses eager tool loading by default, so
`mcp__<server>__<tool>` tools are exposed directly. On-demand loading is a
per-server host setting outside this preset.

`cordis_inspect` exposes read-only inspection of the live DSH runtime and adds
no system prompt section. `plugin_manager` manages profile bundles and plugin
rows; agent-preset rows remain read-only to it, and profile changes affect all
sessions in the profile.

## Plan artifacts

Whenever the model calls `exit_plan_mode`, the plan markdown is written to:

`$DSH_HOME/plans/default/<session-id>.md`

The default on a standard installation is
`~/.dsh/plans/default/<session-id>.md`, outside the current Git repository.
Each revision replaces the previous plan for that session. The write happens
before the plan is approved, so the artifact survives context compaction and
session continuation. The path can be overridden by adding a `planDirectory`
field to the `default-plan-artifact` plugin config, for example
`planDirectory: '~/.local/state/dsh/plans/default'`.

## Prompt and AGENTS.md

`dsh-persona` uses `complete: true`, so the configured text is the sole
system-prompt section. Default harness identity, tool guidance, file-reference
guidance, development context, and plan-mode's long policy are not appended.
Optional runtime context is suppressed and the required working-directory
context is overridden as non-required. `dsh-agent-instructions` is mounted so
the user-global and project `AGENTS.md` chain still reaches the model as
instructions. The prompt tells the model to follow those instructions as its
primary behavioral guidelines.
The complete persona also suppresses optional MCP server instruction sections;
their tools and resources remain available.

## Not enabled

- `todo_write` and Todo state.
- Subagent, Agent Team task-board, and workflow tools (including `ralph`).
- `job_list`, `job_output`, `job_kill`, and Bash background execution.
- `schedule_*` tools.
- Goal tools and the `/goal` command.
- `apply_patch`, `read_image`, and document render/convert tools.

The host Web profile still has services such as goals, subagents, and jobs
mounted for other presets; Default exposes none of their model tools, and the
stateful-tool guard below keeps the documented heavy names masked if their host
rows are enabled later. Skill and MCP capabilities are intentionally shared
with the host.
The Web UI's host-level goal control is not preset-scoped and cannot be removed
by this bundle.

## Stateful-tool guard

The native tool registry has no static allow list because MCP tools can appear
after a server connects. To keep heavyweight stateful tools out without that
allow list, the package-root plugin `@local/dsh-default-preset/tool-policy`
applies a scoped `ctx.tools.restrict({ deny })` mask for background jobs,
subagents and Team tasks, workflows, todos, schedules, and goals. The exact
shipped tool names are in `DENIED_TOOLS` in
[tool-policy.js](tool-policy.js). The mask applies to inherited tools, so those
names remain hidden even if a host row or plugin later registers them. It does
not mount tools, add prompt sections, or block the preset's own tools,
`cordis_inspect`, `plugin_manager`, dynamic MCP tools, or MCP resource tools.

This is a name-based exposure guard, not a sandbox or an approval policy. It
does not stop `plugin_manager` from managing profile bundles or listing host
rows, and a future stateful tool under a new name would need to be added to the
list. If one of the denied tools is intentionally enabled in Default later,
remove its name from the guard and mount its provider row.

## Sandbox

The preset mounts `dsh-fs-local` and `dsh-bash-local` in isolated Cordis service
realms instead of the host sandbox executors. Bash runs directly on the host
with the harness process's authority. No sandbox escalation fields or sandbox
prompt text are exposed. The `isolate` entries are service-resolution scopes,
not OS confinement.

## Usage

Install the bundle, create a new session, and select **Default** as the
agent preset. Existing sessions keep their current preset.
