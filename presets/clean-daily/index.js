/**
 * Persists plan artifacts submitted through exit_plan_mode to a directory
 * outside the workspace. The plan mode itself remains the session-scoped
 * state owned by @deepseek-ai/dsh-plan-mode.
 */
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

export const name = 'clean-daily-plan-artifact'

function expandHome(value) {
  if (value === '~') return homedir()
  if (value.startsWith('~/')) return join(homedir(), value.slice(2))
  return value
}

function defaultPlanDirectory() {
  const home = process.env.DSH_HOME !== undefined && process.env.DSH_HOME.trim() !== ''
    ? process.env.DSH_HOME
    : join(homedir(), '.dsh')
  return join(home, 'plans', 'clean-daily')
}

function readPlan(args) {
  if (typeof args !== 'string') return undefined
  try {
    const parsed = JSON.parse(args)
    return typeof parsed?.plan === 'string' && parsed.plan.trim() !== '' ? parsed.plan : undefined
  } catch {
    return undefined
  }
}

/**
 * Save the latest plan for each session when the model calls exit_plan_mode.
 * The file name is the session id, so one session has one always-current plan.
 */
export function apply(ctx, config = {}) {
  const configured = typeof config.planDirectory === 'string' && config.planDirectory.trim() !== ''
    ? config.planDirectory
    : defaultPlanDirectory()
  const directory = resolve(expandHome(configured))

  ctx.on('session/event', (session, event) => {
    if (event.type !== 'tool/call' || event.data.name !== 'exit_plan_mode') return
    const plan = readPlan(event.data.arguments)
    if (plan === undefined) return

    const safeSession = String(session.id).replace(/[^A-Za-z0-9._-]/g, '_')
    const target = join(directory, `${safeSession}.md`)
    const temporary = `${target}.${process.pid}.tmp`
    try {
      mkdirSync(directory, { recursive: true })
      writeFileSync(temporary, plan, 'utf8')
      renameSync(temporary, target)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      ctx.logger.warn(`clean-daily plan artifact: failed to write ${target}: ${message}`)
    }
  })
}
