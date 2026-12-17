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

Default is the everyday preset. It exposes `read`, `write`, `edit`, `bash`,
`grep`, `glob`, `web_search`, `web_fetch`, `ask_user_question`,
`cordis_inspect`, and `plugin_manager`, plus `exit_plan_mode` while plan mode
is active. The `/plan` command is manual; no prompt line tells the model to
enter plan mode on its own. The `/compact` command condenses history on demand.
The skill catalog and loader, including the installed `dsh-doc` and
`dsh-upgrade-plugin` skills, plus tools and resources from host-configured MCP
servers, are exposed directly. The full plugin and tool list is in
[presets/default/README.md](presets/default/README.md)
and [presets/default/cordis.patch.yml](presets/default/cordis.patch.yml).

Key facts:

- `dsh-agent-instructions` is mounted, so the user-global and project
  `AGENTS.md` chain still reaches the model as instructions. The short system
  prompt tells the model to treat those instructions as primary.
- `dsh-persona` uses `complete: true`. The default harness identity, tool
  guidance, file-reference guidance, development context, and plan-mode's long
  policy are suppressed. Plan mode's essential boundary is carried by a short
  conditional line in the static prompt, told apart by the presence of
  `exit_plan_mode`.
- The plan-mode plugin is mounted in an isolated `planMode` service realm.
  Without that isolation DSH rejects the preset with
  `Preset services require isolate realms: planMode`.
- Plan artifacts are not kept inside the repository. A package-root plugin in
  this bundle listens for `exit_plan_mode` calls and writes the plan markdown
  to `$DSH_HOME/plans/default/<session-id>.md`, normally
  `~/.dsh/plans/default/<session-id>.md`. The directory is created on the
  first save. A revised plan replaces the previous plan for that session. The
  path can be overridden with the plugin's `planDirectory` config.
- Automatic compaction (`dsh-compaction-basic`) and the `/compact` command are
  mounted so long sessions stay usable. Plan files are independent of
  compaction and survive it.
- Skills are discovered from the default filesystem roots, the installed
  `@deepseek-ai/dsh-agent-preset/skills` directory (`dsh-doc` and
  `dsh-upgrade-plugin`), and host-level providers. Host-configured MCP servers
  contribute their tools and resources directly. The native tool registry has
  no static allow list and adds no tool-search layer.
- `cordis_inspect` provides read-only runtime inspection, and `plugin_manager`
  manages profile bundles and plugin rows where a profile context exists. Every
  `plugin_manager` action requires danger-full-access or approval.
- The package-root [`tool-policy.js`](presets/default/tool-policy.js) plugin applies a scoped
  `ctx.tools.restrict({ deny })` mask for heavyweight stateful tool names
  (background jobs, subagents and Team tasks, workflows, todos, schedules, and
  goals). This keeps those model-facing tools hidden even if their host rows
  are enabled later, without an allow list that would block dynamic MCP tools.
- File and shell work uses `dsh-fs-local` and `dsh-bash-local` in isolated
  Cordis service realms, with no sandbox rows, escalation fields, or sandbox
  prompt text. The `isolate` entries are service-resolution scopes, not OS
  confinement.
- Todo, subagent, Agent Team task-board, workflow (including `ralph`), job and
  background Bash, schedule, and goal tools, `/goal`, `apply_patch`,
  `read_image`, and document tools are not enabled. The native tool registry
  has no static allow list; it offers every tool visible in the preset and host
  scope except the names denied by the stateful-tool guard. Host services for
  goals, subagents, and jobs remain mounted for other presets; the host Web UI
  goal control is not preset-scoped and cannot be removed here.
- `web_fetch` is enabled as the stateless companion to `web_search`.
  `read_image` is not enabled; it can be added through the `tool-fs`
  `readImage` switch. Document render/convert tools depend on loading an
  Office skill and are not included.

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
