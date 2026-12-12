const assert = require('node:assert/strict')
const {test} = require('node:test')
const api = require('../openapi.json')
const paths = api.paths
const models = api.components.schemas
const json = 'application/json'
const success = op => (op.responses[200] || op.responses[201]).content[json]
const body = op => op.requestBody.content[json].schema

test('drafts link criteria, roles, errors and example envelopes', () => {
  for (const op of Object.values(paths).flatMap(Object.values).filter(x=>x['x-review-task'])) {
    assert.ok(op.description.length && op['x-acceptance'].length, op.operationId)
    assert.ok(op.security || api.security)
    const reply = success(op)
    assert.ok(reply.example.requestId)
    assert.ok(reply.schema.required.includes('data'))
    assert.ok(Object.keys(op.responses).some(k=>/^[45]/.test(k)))
    for (const [code,response] of Object.entries(op.responses)) {
      if (/^[45]/.test(code)) assert.ok(response.content[json].example.code)
    }
  }
})


test('T030.01 specify public listing feed and cursor metadata', () => {
  const feed = paths['/listings'].get
  assert.deepEqual(feed.security, [])
  assert.deepEqual(models.ListingCard.properties.status.enum, ['ACTIVE'])
  assert.equal(success(feed).example.meta.nextCursor, null)
})
