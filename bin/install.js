#!/usr/bin/env node
// Copia las skills del paquete a ~/.claude/skills (o a ./.claude/skills con --project).
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const toProject = process.argv.includes('--project')
const target = toProject
  ? path.join(process.cwd(), '.claude', 'skills')
  : path.join(os.homedir(), '.claude', 'skills')
const source = path.join(__dirname, '..', 'skills')

fs.mkdirSync(target, { recursive: true })
for (const name of fs.readdirSync(source)) {
  const dest = path.join(target, name)
  fs.rmSync(dest, { recursive: true, force: true })
  fs.cpSync(path.join(source, name), dest, { recursive: true })
  console.log(`✔ Skill "${name}" instalada en ${dest}`)
}
console.log('Listo. Cierra y vuelve a abrir Claude Code para usarla.')
