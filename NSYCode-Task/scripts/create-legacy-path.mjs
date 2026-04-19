import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const projectRoot = process.cwd()
const distDir = join(projectRoot, 'dist')
const legacyDir = join(distDir, 'MyTasksPWA')

if (!existsSync(distDir)) {
  console.error('dist directory was not found. Run "npm run build" first.')
  process.exit(1)
}

if (existsSync(legacyDir)) {
  rmSync(legacyDir, { recursive: true, force: true })
}

mkdirSync(legacyDir, { recursive: true })

const itemsToCopy = [
  'assets',
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'favicon.svg',
]

for (const item of itemsToCopy) {
  const source = join(distDir, item)
  if (existsSync(source)) {
    cpSync(source, join(legacyDir, item), { recursive: true })
  }
}

console.log('Created legacy /MyTasksPWA compatibility files in dist/MyTasksPWA')
