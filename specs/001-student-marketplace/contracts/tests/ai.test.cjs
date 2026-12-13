const {test} = require('node:test')
const assert = require('node:assert/strict')
const api = require('../openapi.json')
const ai = Object.entries(api.paths).filter(([path])=>path.startsWith('/ai/')).map(([,p])=>p.post || p.get)
const m = api.components.schemas
test('five online operations separate from offline inference',()=>{
  assert.deepEqual(ai.map(o=>o.operationId).sort(),['aiAdvice','aiCompare','aiDescribe','aiSearch','aiUsage'])
})

test('session boundaries',()=>{
  for(const op of ai) assert.deepEqual(op.security,[{jwt:[]}])
  assert.equal(m.AiConsultRequest.properties.context.maxItems,6)
})

test('closed inputs',()=>{
  for(const [name,v] of Object.entries(m)) if(/^Ai.*Request$/.test(name)) assert.equal(v.additionalProperties,false)
  assert.equal(m.AiSearchRequest.properties.question.maxLength,500)
})

test('price and location filters',()=>{
  assert.equal(m.AiSearchResult.properties.preferredAreaId.format,'uuid')
  const f=m.AiSearchIntent.properties
  assert.equal(f.maxPrice.type,'integer')
  for(const k of ['schoolId','areaId']) assert.equal(f[k].format,'uuid')
})

test('advice bounds',()=>{
  assert.equal(m.AiAdviceResult.properties.items.maxItems,5)
  assert.deepEqual(m.AiRecommendation.required,['listingId','reasons','limitations'])
})

test('unique comparisons',()=>{
  const a=m.AiCompareRequest.properties.listingIds
  assert.deepEqual([a.minItems,a.maxItems,a.uniqueItems],[2,3,true])
})

test('single consented image',()=>{
  assert.deepEqual(m.AiDescribeRequest.required,['image','consent'])
  assert.deepEqual(m.AiDescribeRequest.properties.consent.enum,[true])
  assert.equal(m.AiDescribeRequest.properties.image.format,'binary')
})

test('usage reset',()=>{
  assert.equal(m.AiUsage.properties.remaining.maximum,20)
  assert.equal(m.AiUsage.properties.resetAt.format,'date-time')
})

test('endpoint errors',()=>{
  for(const op of ai){
    for(const code of [401,403,503]) assert.ok(op.responses[code])
    if(op.operationId==='aiDescribe') for(const code of [413,422]) assert.ok(op.responses[code])
    if(['aiCompare','aiAdvice'].includes(op.operationId)) assert.ok(op.responses[404])
  }
})

test('timeout and fallback',()=>{
  for(const op of ai.filter(o=>o.requestBody)) for(const code of [429,502,504]) assert.ok(op.responses[code])
  const spec=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../spec.md'),'utf8')
  assert.match(spec,/CL-AI-06 .*15 giây/)
  assert.match(spec,/CL-AI-14 .*nhập tay/)
})

test('contract samples reject malformed requests and preserve base routes',()=>{
  assert.equal(Object.keys(api.paths).filter(p=>!p.startsWith('/ai/')).reduce((n,p)=>n+Object.keys(api.paths[p]).length,0),67)
  for(const op of ai.filter(o=>o.requestBody && o.operationId!=='aiDescribe')){
    const json=op.requestBody.content['application/json']
    const schema=m[json.schema.$ref.split('/').pop()]
    const valid=input=>schema.required.every(key=>{
      const prop=schema.properties[key], v=input[key]
      if(prop.type==='string') return typeof v==='string' && v.length>=prop.minLength && v.length<=prop.maxLength
      return Array.isArray(v) && v.length>=prop.minItems && v.length<=prop.maxItems && new Set(v).size===v.length
    })
    assert.ok(valid(json.example),op.operationId)
    assert.ok(!valid({}))
    assert.ok(!valid({question:'a'.repeat(501),listingIds:['x','x']}))
  }
})
