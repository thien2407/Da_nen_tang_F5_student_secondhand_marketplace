const assert = require('node:assert/strict')
const {test} = require('node:test')
const api = require('../openapi.json')
const states = api.components.schemas.ListingStatus.enum
test('FR-003 / SC-021: restoration follows the actor and previous state', () => {
  const policy = api['x-listing-policy']
  assert.equal(policy.publish, 'ACTIVE')
  assert.deepEqual(policy.owner.ACTIVE, ['HIDDEN', 'SOLD', 'DELETED'])
  assert.deepEqual(policy.owner.HIDDEN, ['ACTIVE', 'DELETED'])
  assert.deepEqual(policy.owner.SOLD, ['ACTIVE', 'DELETED'])
  assert.deepEqual(policy.owner.REMOVED, [])
  assert.deepEqual(policy.owner.DELETED, [])
  assert.deepEqual(policy.admin.restoreFrom, ['REMOVED'])
  assert.equal(policy.admin.restoreTo, 'previousStatus')
  assert.deepEqual(Object.keys(policy.owner).sort(), [...states].sort())
})


test('BR-07: sync chat decisions with the table in spec.md', () => {
  const spec = require('node:fs').readFileSync(require('node:path').join(__dirname,'../../spec.md'),'utf8')
  const table = spec.split('#### BR-07')[1].split('#### BR-08')[0]
  const policy = api['x-chat-policy']
  for (const status of states) {
    const line = table.split('\n').find(l => l.startsWith('| ' + status + ' |'))
    const [create,send,read] = line.split('|').slice(2,5).map(t => t.trim() === 'Có')
    assert.deepEqual(policy.byStatus[status],{create,send,read})
  }
  assert.deepEqual(policy.restricted,{create:false,send:false,read:true})
  assert.deepEqual(policy.disabled,{create:false,send:false,read:false})
})
