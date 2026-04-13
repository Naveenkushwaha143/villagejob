import { execSync } from 'node:child_process'
import { mkdirSync, existsSync, lstatSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'

// Vercel/Linux can fail when a .config file exists and Prisma expects a config directory.
// Force Prisma to use an isolated XDG config home that always exists.
const xdgConfigHome = resolve(process.cwd(), '.prisma-config-home')
mkdirSync(resolve(xdgConfigHome, 'prisma'), { recursive: true })

const env = {
  ...process.env,
  XDG_CONFIG_HOME: xdgConfigHome,
}

const configPath = resolve(process.cwd(), '.config')
const configBackupPath = resolve(process.cwd(), '.config.bak-build')

let movedConfigFile = false

try {
  if (existsSync(configPath) && lstatSync(configPath).isFile()) {
    renameSync(configPath, configBackupPath)
    movedConfigFile = true
  }

  execSync('npx prisma generate', {
    stdio: 'inherit',
    env,
  })
} finally {
  if (movedConfigFile && existsSync(configBackupPath)) {
    renameSync(configBackupPath, configPath)
  }
}
