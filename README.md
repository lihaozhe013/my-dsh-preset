# Personal DSH presets

This repository keeps custom DeepSeek Harness (DSH) agent preset bundles and
the notes needed to restore them on another machine. DSH profile state lives
outside this repository; every preset here is a normal bundle package that DSH
loads from a profile.

## Presets

| Preset | Bundle | Directory | DSH range |
|---|---|---|---|
| Minimum | `@local/dsh-minimum-preset` | `presets/minimum/` | `^0.3.0-rc.3` |
| Default | `@local/dsh-default-preset` | `presets/default/` | `^0.3.0-rc.3` |

### Minimum

- Preset id: `minimum`
- Display name: `Minimum`
- Intended profile: Web
- Bundle version: `1.0.0`
- Verified DSH version: `0.3.0-rc.3`

Minimum matches Pi's minimal runtime closely enough for a side-by-side
comparison. Its core tools are `read`, `write`, `edit`, `bash`, `web_search`,
`ask_user_question`, `get_goal`, `create_goal`, and `update_goal`. The skill
catalog and loader, plus tools and resources from host-configured MCP servers,
are exposed directly. The `/goal` and `/compact` commands are also available.
The complete plugin list, system-prompt text, and enabled/disabled
capabilities are in
[presets/minimum/README.md](presets/minimum/README.md) and
[presets/minimum/cordis.patch.yml](presets/minimum/cordis.patch.yml).

Key facts:

- Goal and Todo are independent packages. `dsh-goal`, `dsh-tool-goal`,
  `dsh-goal-round-driver`, and `dsh-command-goal` neither depend on
  `dsh-tool-todo` nor register Todo tools or Todo prompt guidance. Goal is
  enabled; the shipped Web composition supplies the goal service and round
  driver. Todo is not mounted, so no Todo tools or prompt guidance appear.
- Plan mode is disabled. Its conditional planning guidance is delivered as a
  system-prompt section, which the `complete: true` persona would suppress.
  Leaving it enabled would create a mode with no instructions.
- Sandboxing is bypassed for this preset by mounting `dsh-fs-local` and
  `dsh-bash-local` inside isolated Cordis service realms. The preset mounts no
  sandbox rows, advertises no sandbox escalation fields, and runs Bash directly
  on the host. The host sandbox rows remain available to other presets. The
  `isolate` entries in the patch are service-resolution scopes, not OS
  confinement.
- `dsh-persona` uses `complete: true`, so its text is the only system-prompt
  section. It is about 860 characters. Optional runtime context is suppressed,
  and the required working-directory context is overridden with
  `required: false`.
- Automatic compaction and the human-facing `/compact` command are enabled.
  DSH has no model-callable compaction tool.
- Skills are discovered from the default filesystem roots, and host-configured
  MCP servers contribute their tools and resources directly. The preset uses
  no static tool allow list and adds no tool-search layer.
- The only built-in caveat found is `dsh-cli-account`: when a vendor CLI plugin
  registers (for example WeCom or Tencent Meeting), that service contributes a
  required runtime context which a preset cannot suppress. No such vendor CLI
  is registered in the Web profile used for this preset. Optional bundles
  enabled later, such as timeline or exec-host, can likewise add their own
  required contexts.
- Workspace instruction injection (`AGENTS.md`), subagents, workflows, jobs,
  schedules, and document/render tools are not enabled.

### Default

- Preset id: `default`
- Display name: `Default`
- Intended profile: Web
- Bundle version: `1.0.0`
- Verified DSH version: `0.3.0-rc.3`

Default is a standard-derived preset for DeepSeek Harness development. It is
intentionally wider than a minimal preset: it keeps standard's file, shell,
search, web, deliverable, DSH, goal, schedule, planning, compaction, and sandbox
surface, but replaces the engineering system prompt with a short persona and
removes the orchestration tools (todo, subagents including workflow and Team,
and background jobs) that can turn small changes into long verification and
parallel-worker loops. The rationale is execution behavior, not static token
count: the remaining tools stay available, while the amplifier paths are gone.
The complete tool list and design notes are in
[presets/default/README.md](presets/default/README.md) and
[presets/default/cordis.patch.yml](presets/default/cordis.patch.yml).

Key facts:

- `dsh-persona` uses `complete: true` and a short persona. It suppresses
  standard's tool guidance, file-reference guidance, DSH/Web procedural
  sections, and plan-mode's long policy, but keeps standard's runtime context
  enabled: time, working directory, DSH checkout, and Web GUI URL. The short
  text still says to follow `AGENTS.md` and to use `dsh-doc` and
  `cordis_inspect` for DSH facts.
- `dsh-agent-instructions` is mounted, so the user-global and project
  `AGENTS.md` chain still reaches the model. The user's verification rules still
  apply; if over-verification returns, tighten those rules rather than restoring
  the full engineering prompt.
- File tools include standard's `apply_patch` and `read_image`. Shell tools keep
  their sandbox escalation fields, but background runs and timeout promotion are
  disabled. `time-context`, goal, schedule, `present`, the standard document
  tool provider, plan mode, and compaction with `tool-result-pruner` are present.
- The plan-mode plugin is mounted in an isolated `planMode` service realm.
  Without that isolation DSH rejects the preset with
  `Preset services require isolate realms: planMode`.
- Its configured guidance is a short plan boundary, and the previous
  plan-artifact writer is no longer mounted.
- `cordis_inspect` provides read-only runtime inspection, and `plugin_manager`
  manages profile bundles and plugin rows where a profile context exists. Every
  `plugin_manager` action requires danger-full-access or approval.
- The package-root [`tool-policy.js`](presets/default/tool-policy.js) plugin
  applies a scoped `ctx.tools.restrict({ deny })` mask for the removed
  orchestration names: background jobs, the subagent family, Agent Team task
  state, workflow, ralph, and todo. It leaves goal and schedule enabled, because
  they are part of the standard surface. The guard keeps those names hidden
  even if a host row or plugin later registers them, without an allow list that
  would block dynamic MCP tools.
- Removed from standard: `todo_write`; the subagent, fork, control, model
  discovery, and message/wait/interrupt tools; workflow and Agent Team task
  state; background-job tools; background shell execution; and the standard
  system prompt. The host still mounts goal, subagent, job, and Agent Team
  services for other presets, but Default exposes none of the removed tools.
- File and shell work uses standard's host sandbox providers. The previous
  local unconfined filesystem and shell providers are no longer mounted here.
- The host-level goal control and other host UI surfaces are not preset-scoped
  and cannot be removed by this bundle.
- `web_fetch` is enabled as the stateless companion to `web_search`.
  The standard document tool provider is mounted; its render/convert tools
  activate after an Office skill loads, as in standard. The plugin-market row
  remains disabled as in standard.

## Restore on another machine

1. Install DeepSeek Harness and make sure the `web` profile is available.
2. Clone this repository to a stable path.
3. Install the bundle into the profile using one of these methods:
   - **DSH agent tool**: call `plugin_manager` with
     `action: install_bundle` and
     `target: <absolute path to repo>/presets/minimum`.
   - **Command line**: run
     `dsh plugin --profile web add <absolute path to repo>/presets/minimum`.
     The plugin manager selects a successfully installed bundle.
   - **Web UI**: open **Plugins**, choose **Add plugin**, and pick the
     `presets/minimum` directory.
4. Confirm the installation result is `applied` and the
   `preset-minimum` row is active.
5. Create a new session and select **Minimum** as its agent preset.
   Existing sessions keep the preset they started with.

The same steps apply to `presets/default/`: install that directory, confirm
the `preset-default` row is active, and select **Default** in a new
session.

The plugin manager requires `pnpm` on `PATH`. A local-directory installation
links this checkout, so keep the repository path stable or reinstall after
moving it. The preset has no package dependencies or install scripts.

## Verification status

Recorded on 2026-12-16 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile:

- Bundle installation returned `application: applied`.
- The `preset-minimum` row was enabled and active.
- The composed profile contained the preset declaration and the plugin rows
  listed in the preset README.
- A new session was not created from the already-running standard-preset
  session, so selecting Minimum and observing its live tool and prompt
  behavior remain the first check to perform after restore.

Recorded on 2026-12-17 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile:

- Default bundle installation returned `application: applied`.
- The `preset-default` row was enabled and active.
- The package-root plugin loaded and a direct unit check wrote a synthetic
  `exit_plan_mode` plan to a temporary directory with the expected filename and
  content.
- A live preset roster diagnostic after isolating `planMode` reported no
  `broken` entry for `default`.
- A new session was not created, so selecting Default, the live tool list,
  manual plan entry, and saving a real plan remain the first checks to perform
  after restore.

Recorded on 2026-12-17 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile
after adding context compaction:

- The composed profile tree contained `dsh-compaction-basic` and
  `dsh-command-compact` in isolated `compaction` realms for both presets.
- Refreshing each preset row returned `application: applied`.
- `/compact` was not invoked in a live session; the check covered composition
  and activation only.

Recorded on 2026-12-17 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile
after exposing skills and MCP:

- The composed profile tree contained `dsh-skill-filesystem` and
  `dsh-tool-skill` in both presets, and their native tool registry had no
  static `allow` list.
- Refreshing each preset row returned `application: applied`.
- A live preset composition diagnostic resolved both presets and reported every
  row active.
- The Web profile had no MCP server configured at recording time, and no new
  session was created to inspect the live skill catalog or MCP tool list.

Recorded on 2026-12-17 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile
after adding DSH customization tools to Default:

- The composed Default preset tree contained `dsh-tool-cordis`,
  `dsh-plugin-manager/tools`, the installed
  `@deepseek-ai/dsh-agent-preset/skills` directory, and the package-root
  `tool-policy` plugin.
- Refreshing the `preset-default` row returned `application: applied`.
- A live Default composition diagnostic reported no broken preset and every
  plugin row active. The visible tool list contained `cordis_inspect`,
  `plugin_manager`, the MCP tools, and the preset's core tools; none of the
  background-job, subagent, Team task, workflow, todo, schedule, or goal tool
  names were visible. The skill catalog contained `dsh-doc` and
  `dsh-upgrade-plugin`.
- The Web profile had the local `playwright` and `ssh-session` MCP servers
  configured, and their tools and MCP resource tools were visible to Default.
- Existing sessions keep their old preset revision; new sessions resolve the
  updated Default preset.

Recorded on 2026-12-17 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile
after deriving Default from the standard preset:

- `dsh --profile web --dump-config` showed the Default composition with the
  standard file, shell, web, deliverable, DSH, goal, schedule, planning,
  compaction, and sandbox rows, and without the todo, subagent, job, delegation,
  local-provider, or plan-artifact rows.
- A live Default composition check reported `broken: null`. All non-platform
  rows were active; `tool-pwsh` was disabled on Linux and `tool-plugin-market`
  was intentionally disabled. The visible tool list contained `apply_patch`,
  `read_image`, `present`, `cordis_inspect`, `plugin_manager`, the goal and
  schedule tools, and 40 MCP tools. It contained no todo, subagent, workflow,
  Agent Team, or background-job tool names. The skill catalog contained
  `dsh-doc` and `dsh-upgrade-plugin`.
- The tool-policy unit check reported 18 denied names: todo, the subagent
  family, Team task state, workflow, ralph, and background jobs. Goal and
  schedule names were not denied.
- The Default composition used the standard host sandbox rows; the previous
  local unconfined filesystem and shell rows and the plan-artifact plugin were
  absent.
- Existing sessions keep their old preset revision; new sessions resolve the
  updated Default preset.
