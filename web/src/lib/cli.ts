import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import fs from 'fs'

const execAsync = promisify(exec)

export const WORKSPACE_DIR = path.join(process.cwd(), 'workspace')
export const CLI_BIN = path.join(process.cwd(), '../dist/cli.js')

export async function runCliCommand(args: string, env: Record<string, string> = {}) {
  if (!fs.existsSync(WORKSPACE_DIR)) {
    fs.mkdirSync(WORKSPACE_DIR, { recursive: true })
  }

  // Ensure appropriate API key logic is handled by the caller.
  const activeEnv = { ...process.env, ...env }

  try {
    const command = `node "${CLI_BIN}" ${args}`
    console.log(`Running CLI: ${command}`)
    const { stdout, stderr } = await execAsync(command, {
      cwd: WORKSPACE_DIR,
      env: activeEnv
    })
    return { stdout, stderr, success: true }
  } catch (error: any) {
    console.error('CLI Error:', error)
    return { stdout: error.stdout, stderr: error.stderr, success: false, error: error.message }
  }
}
