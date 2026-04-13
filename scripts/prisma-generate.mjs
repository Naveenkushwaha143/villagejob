import { execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Vercel/Linux can fail when a .config file exists and Prisma expects a config directory.
// Force Prisma to use an isolated XDG config home that always exists.
const xdgConfigHome = resolve(process.cwd(), '.prisma-config-home')
mkdirSync(resolve(xdgConfigHome, 'prisma'), { recursive: true })

const env = {
  ...process.env,
  XDG_CONFIG_HOME: xdgConfigHome,
}

execSync('npx prisma generate', {
  stdio: 'inherit',
  env,
})
