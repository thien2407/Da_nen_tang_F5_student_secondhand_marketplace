const {test} = require('node:test')
const assert = require('node:assert/strict')
const api = require('../openapi.json')
const ai = Object.entries(api.paths).filter(([path])=>path.startsWith('/ai/')).map(([,p])=>p.post || p.get)
const m = api.components.schemas
test('five online operations separate from offline inference',()=>{
  assert.deepEqual(ai.map(o=>o.operationId).sort(),['aiAdvice','aiCompare','aiDescribe','aiSearch','aiUsage'])
})
