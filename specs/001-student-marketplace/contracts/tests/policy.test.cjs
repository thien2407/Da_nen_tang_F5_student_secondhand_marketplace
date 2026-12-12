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
