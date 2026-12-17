/**
 * Keeps the Default preset's orchestration surface shallow. The preset is
 * derived from the standard preset but removes todo, subagents (including
 * workflow and Agent Team task state), and background-job tools. This scope
 * mask prevents a later host composition change, including plugin management,
 * from exposing those families here.
 */

export const name = 'default-tool-policy'
export const inject = ['tools']

/**
 * Model-facing names of the removed orchestration tool families. The mask also
 * accepts names that no provider offers yet, so these remain denied before a
 * future host row or plugin registers them. Goal and schedule tools are part of
 * the standard surface and are intentionally not denied.
 */
export const DENIED_TOOLS = Object.freeze([
  // Background jobs
  'job_list',
  'job_output',
  'job_kill',

  // Subagents, subagent controls, and Team task-board state
  'subagent',
  'subagent_fork',
  'subagent_oar',
  'list_subagent_models',
  'list_agents',
  'send_message',
  'wait_agent',
  'interrupt_agent',
  'team_task_create',
  'team_task_list',
  'team_task_get',
  'team_task_update',

  // Workflow and the older autonomous loop tool
  'workflow',
  'ralph',

  // Todo state
  'todo_write',
])

export function apply(ctx) {
  ctx.tools.restrict({ deny: DENIED_TOOLS })
}
