/**
 * Keeps heavyweight stateful tools out of the Default preset. The preset's own
 * rows provide its documented tool set; this scope mask prevents a later host
 * composition change, including plugin management, from exposing background
 * jobs, subagents, Team tasks, workflows, todos, schedules, or goals here.
 */

export const name = 'default-tool-policy'
export const inject = ['tools']

/**
 * Model-facing names of the heavyweight stateful tool families. The mask also
 * accepts names that no provider offers yet, so these remain denied before a
 * future host row or plugin registers them.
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

  // Workflows
  'workflow',
  'ralph',

  // Todo, schedule, and goal state
  'todo_write',
  'schedule_create',
  'schedule_edit',
  'schedule_list',
  'schedule_view',
  'get_goal',
  'create_goal',
  'update_goal',
])

export function apply(ctx) {
  ctx.tools.restrict({ deny: DENIED_TOOLS })
}
