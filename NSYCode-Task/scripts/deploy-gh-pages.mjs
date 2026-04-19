import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { execSync } from 'node:child_process'

const appDir = process.cwd()
const repoRoot = resolve(appDir, '..')
const distDir = join(appDir, 'dist')
const worktreeDir = join(repoRoot, '__ghpages_deploy_script')

function run(command, cwd = repoRoot) {
    return execSync(command, { cwd, stdio: 'pipe', encoding: 'utf8' }).trim()
}

if (!existsSync(distDir)) {
    console.error('dist directory was not found. Run "npm run build" first.')
    process.exit(1)
}

try {
    run('git fetch origin')

    if (existsSync(worktreeDir)) {
        run(`git worktree remove "${worktreeDir}" --force`)
    }

    run(`git worktree add --detach "${worktreeDir}" origin/gh-pages`)
    run('git switch -c gh-pages-deploy-script', worktreeDir)

    for (const entry of readdirSync(worktreeDir, { withFileTypes: true })) {
        if (entry.name === '.git') continue
        rmSync(join(worktreeDir, entry.name), { recursive: true, force: true })
    }

    for (const entry of readdirSync(distDir, { withFileTypes: true })) {
        cpSync(join(distDir, entry.name), join(worktreeDir, entry.name), { recursive: true })
    }

    const noJekyllPath = join(worktreeDir, '.nojekyll')
    if (!existsSync(noJekyllPath)) {
        writeFileSync(noJekyllPath, '', 'utf8')
    }

    run('git add -A', worktreeDir)
    const hasChanges = run('git diff --cached --name-only', worktreeDir)

    if (!hasChanges) {
        console.log('No changes to deploy.')
        process.exit(0)
    }

    const commitMessage = `Deploy build ${new Date().toISOString()}`
    run(`git commit -m "${commitMessage}"`, worktreeDir)
    run('git push origin HEAD:gh-pages', worktreeDir)
    console.log('Deployment pushed to gh-pages.')
} finally {
    if (existsSync(worktreeDir)) {
        try {
            run(`git worktree remove "${worktreeDir}" --force`)
        } catch {
            rmSync(worktreeDir, { recursive: true, force: true })
        }
    }
}
