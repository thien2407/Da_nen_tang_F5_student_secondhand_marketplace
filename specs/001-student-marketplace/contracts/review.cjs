// Read-only contract inventory. This does not approve an API or run a server.
const { strict: assert } = require('node:assert')
const api = require('./openapi.json')
const rows = require('../task-matrix.json').rows
const owners = new Map(rows.map(r => [r.id, r.assignee]))
const groups = new Map()
const pending = []
const known = {
  Authentication:'TV1', 'User & Profile':'TV1', 'Product & Listing':'TV1', Media:'TV1',
  Chat:'TV2', 'Favorite & Sync':'TV2', Notification:'TV2', Admin:'TV3', Report:'TV3',
}
for (const [path, operations] of Object.entries(api.paths)) {
  for (const [method, op] of Object.entries(operations)) {
    const name = op.tags[0]
    const owner = known[name]
    assert(owner, name)
    const g = groups.get(name) || { name, owner, total:0, readyForReview:0 }
    g.total++
    groups.set(name,g)
    const missing = []
    if (owners.get(op['x-review-task']) !== owner) missing.push('x-review-task')
    if (!op.description) missing.push('description')
    if (!op['x-acceptance']?.length) missing.push('x-acceptance')
    if (!Object.keys(op.responses).some(c => /^[45]/.test(c))) missing.push('error examples')
    const ok = Object.entries(op.responses).find(([code])=>/^2/.test(code))?.[1]
    const json = ok?.content?.['application/json']
    if (!(json?.example?.requestId && json?.schema?.properties?.data) &&
        !ok?.headers?.['X-Request-Id']) missing.push('response schema/example')
    if (missing.length) pending.push({owner,operation:method.toUpperCase()+' '+path,missing})
    else g.readyForReview++
  }
}
assert.equal(groups.size,9)
assert.equal(Array.from(groups.values()).reduce((n,g)=>n+g.total,0),67)
console.table([...groups.values()])
console.log(pending.length, 'operations need more information before review')
if (process.argv.includes('--details')) {
  for (const row of pending) console.log(row.owner,row.operation,row.missing.join(', '))
}
if (process.argv.includes('--strict') && pending.length) process.exitCode = 1
