# Minimum preset

This bundle installs the **Minimum** agent preset (`minimum`), a
minimal runtime intended for side-by-side comparison with Pi.

## What it enables

- Core file tools: `read`, `write`, `edit`.
- Core shell tool: `bash`, foreground-only through the local bash executor.
- `web_search` (search only; `web_fetch` is disabled).
- `ask_user_question`.
- Goal tools: `get_goal`, `create_goal`, `update_goal`.
- The `/goal` and `/compact` commands.
- Automatic compaction and context-overflow recovery.

The native tool registry is restricted to exactly those tool names. File and
shell work runs through `dsh-fs-local` and `dsh-bash-local` in isolated
realms, so the session never uses the host sandbox executors.

Compaction uses `dsh-compaction-basic` for automatic condensation near the
model's context limit and `dsh-command-compact` for on-demand condensation.
The command is human-facing: DSH has no model-callable compaction tool.
`/compact` works while the agent is idle, and prompts submitted while it runs
start after condensation finishes.

## Prompt and context

`dsh-persona` mounts a complete persona, so the configured text is the sole
system-prompt section. It replaces the default harness identity, workspace
instructions, tool guidance, and other built-in sections for this preset.
Optional runtime context is suppressed, and the working-directory context is
registered as non-required so it does not inject a line into the session.

The complete persona is also why plan mode is not enabled: its conditional
planning guidance would be hidden by the complete prompt, leaving a mode with
no instructions.

## Not enabled

- `todo_write` and all task-list behavior.
- `plan` mode and `exit_plan_mode`.
- Workspace instruction injection (`AGENTS.md`).
- `apply_patch`, `read_image`, and `web_fetch`.
- Subagents, workflows, jobs, schedules, skills, and document/render tools.
- Background bash execution and background promotion on timeout.

Goal continuation still relies on the profile's host-level goal service and
goal round driver. The goal stack has no dependency on `todo`.

## Usage

Install the bundle, then create a new session and select **Minimum** as its
agent preset. Existing sessions keep the preset they started with.
