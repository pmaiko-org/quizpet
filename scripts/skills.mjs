import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, rmSync, symlinkSync, unlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const skills = join(root, '.agents/skills')
const claude = join(root, '.claude/skills')
const link = '../.agents/skills'

function stat(path) {
  try {
    return lstatSync(path)
  } catch (error) {
    if (error.code === 'ENOENT') return undefined
    throw error
  }
}

function skillPath(name) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    throw new Error('Use a skill name of at most 64 lowercase letters, digits and hyphens.')
  }
  return join(skills, name)
}

function validateResources(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const resource = join(path, entry.name)
    if (entry.isSymbolicLink()) {
      throw new Error(`Skill resources must be real files, not symlinks: ${resource}`)
    }
    if (entry.isDirectory()) validateResources(resource)
  }
}

function validate(path) {
  skillPath(basename(path))
  if (!stat(path)?.isDirectory()) {
    throw new Error(`Expected a real skill directory: ${path}`)
  }
  validateResources(path)
  const entry = join(path, 'SKILL.md')
  if (!stat(entry)?.isFile() || !readFileSync(entry, 'utf8').trim()) {
    throw new Error(`Missing or empty SKILL.md: ${path}`)
  }
}

function names() {
  return readdirSync(skills).filter(name => !name.startsWith('.')).sort()
}

function check() {
  if (!stat(skills)?.isDirectory()) {
    throw new Error('.agents/skills must be a real directory.')
  }
  for (const name of names()) validate(join(skills, name))
  if (!stat(claude)?.isSymbolicLink() || readlinkSync(claude) !== link) {
    throw new Error('Claude skill link is missing or incorrect. Run make skills-setup.')
  }
  if (stat(join(root, '.codex/skills'))) {
    throw new Error('Move legacy .codex/skills into .agents/skills to avoid duplicate discovery.')
  }
}

function setup() {
  mkdirSync(skills, { recursive: true })
  mkdirSync(dirname(claude), { recursive: true })
  const current = stat(claude)
  if (current?.isSymbolicLink()) {
    if (readlinkSync(claude) !== link) {
      throw new Error('Refusing to replace an unexpected .claude/skills symlink.')
    }
  } else if (current) {
    if (current.isFile() && readFileSync(claude, 'utf8').trim() === link) {
      unlinkSync(claude)
    } else {
      throw new Error('Refusing to replace .claude/skills. Move existing skills into .agents/skills first.')
    }
  }
  if (!stat(claude)) symlinkSync(link, claude, 'dir')
  check()
  console.log('Shared skills are ready for Codex and Claude Code.')
}

function main() {
  const [command, argument, ...extra] = process.argv.slice(2)
  const commands = ['setup', 'check', 'list', 'add', 'remove']
  const needsArgument = command === 'add' || command === 'remove'
  if (!commands.includes(command) || extra.length || (needsArgument ? !argument : argument !== undefined)) {
    throw new Error('Usage: node scripts/skills.mjs <setup|check|list|add SOURCE|remove NAME>')
  }
  if (command === 'setup') return setup()
  check()
  if (command === 'check') console.log('Shared skills and Claude link are valid.')
  if (command === 'list') for (const name of names()) console.log(name)
  if (command === 'add') {
    const source = resolve(argument === '~' ? homedir() : argument.startsWith('~/') ? join(homedir(), argument.slice(2)) : argument)
    validate(source)
    const name = basename(source)
    const target = skillPath(name)
    if (stat(target)) {
      throw new Error(`Skill already exists: ${name}. Edit it in .agents/skills or remove it first.`)
    }
    cpSync(source, target, { recursive: true, force: false, errorOnExist: true })
    console.log(`Added ${name}. Review and commit .agents/skills/${name}.`)
  }
  if (command === 'remove') {
    const target = skillPath(argument)
    if (!stat(target)) throw new Error(`Unknown skill: ${argument}`)
    rmSync(target, { recursive: true })
    console.log(`Removed ${argument}. Review and commit the deletion.`)
  }
}

try {
  main()
} catch (error) {
  console.error(`Error: ${error.message}`)
  process.exitCode = 1
}
