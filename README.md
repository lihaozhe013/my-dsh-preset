# Personal DSH presets

This repository keeps custom DeepSeek Harness (DSH) agent preset bundles and
the notes needed to restore them on another machine. DSH profile state lives
outside this repository; every preset here is a normal bundle package that DSH
loads from a profile.

## Presets

| Preset | Bundle | Directory | DSH range |
|---|---|---|---|
| Pi Minimal | `@local/dsh-pi-minimal-preset` | `presets/pi-minimal/` | `^0.3.0-rc.3` |

### Pi Minimal

- Preset id: `pi-minimal`
- Display name: `Pi Minimal`
- Intended profile: Web
- Bundle version: `1.0.0`
- Verified DSH version: `0.3.0-rc.3`

Pi Minimal matches Pi's minimal runtime closely enough for a side-by-side
comparison. It exposes only `read`, `write`, `edit`, `bash`, `web_search`,
`ask_user_question`, `get_goal`, `create_goal`, and `update_goal`. The
`/goal` command is also available. The complete plugin list, system-prompt
text, and enabled/disabled capabilities are in
[presets/pi-minimal/README.md](presets/pi-minimal/README.md) and
[presets/pi-minimal/cordis.patch.yml](presets/pi-minimal/cordis.patch.yml).

Key facts:

- Goal and Todo are independent packages. `dsh-goal`, `dsh-tool-goal`,
  `dsh-goal-round-driver`, and `dsh-command-goal` neither depend on
  `dsh-tool-todo` nor register Todo tools or Todo prompt guidance. Goal is
  enabled; the shipped Web composition supplies the goal service and round
  driver. Todo is not mounted, and the native tool whitelist excludes
  `todo_write`.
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
- The only built-in caveat found is `dsh-cli-account`: when a vendor CLI plugin
  registers (for example WeCom or Tencent Meeting), that service contributes a
  required runtime context which a preset cannot suppress. No such vendor CLI
  is registered in the Web profile used for this preset. Optional bundles
  enabled later, such as timeline or exec-host, can likewise add their own
  required contexts.
- Workspace instruction injection (`AGENTS.md`), automatic compaction,
  subagents, workflows, jobs, schedules, skills, and document/render tools are
  not enabled.

## Restore on another machine

1. Install DeepSeek Harness and make sure the `web` profile is available.
2. Clone this repository to a stable path.
3. Install the bundle into the profile using one of these methods:
   - **DSH agent tool**: call `plugin_manager` with
     `action: install_bundle` and
     `target: <absolute path to repo>/presets/pi-minimal`.
   - **Command line**: run
     `dsh plugin --profile web add <absolute path to repo>/presets/pi-minimal`.
     The plugin manager selects a successfully installed bundle.
   - **Web UI**: open **Plugins**, choose **Add plugin**, and pick the
     `presets/pi-minimal` directory.
4. Confirm the installation result is `applied` and the
   `preset-pi-minimal` row is active.
5. Create a new session and select **Pi Minimal** as its agent preset.
   Existing sessions keep the preset they started with.

The plugin manager requires `pnpm` on `PATH`. A local-directory installation
links this checkout, so keep the repository path stable or reinstall after
moving it. The preset has no package dependencies or install scripts.

## Verification status

Recorded on 2026-12-16 with `@deepseek-ai/dsh` `0.3.0-rc.3` on the Web profile:

- Bundle installation returned `application: applied`.
- The `preset-pi-minimal` row was enabled and active.
- The composed profile contained the preset declaration and the plugin rows
  listed in the preset README.
- A new session was not created from the already-running standard-preset
  session, so selecting Pi Minimal and observing its live tool and prompt
  behavior remain the first check to perform after restore.
