const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const read = name => JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'))
const api = {...read('shared/base.json'), components:read('shared/components.json'), paths:{}}
const tasks = new Map(read('../task-matrix.json').rows.map(r=>[r.id,r]))
const ids = new Set(), mapped = new Set()
for (const group of ['core','communication','administration']) {
  const dir = 'modules/' + group + '/'
  for (const name of fs.readdirSync(path.join(__dirname,dir)).filter(n=>n.endsWith('.json')).sort()) {
    for (const [route, methods] of Object.entries(read(dir+name))) {
      assert(route.startsWith('/'), route)
      const target = api.paths[route] ??= {}
      for (const [method,op] of Object.entries(methods)) {
        const key = method + ' ' + route
        assert(['get','put','post','patch','delete'].includes(method) && !target[method],key)
        assert(op.operationId && !ids.has(op.operationId),key)
        assert(op.responses && op['x-task-ids']?.length,key)
        for(const id of op['x-task-ids']) {
          assert(tasks.get(id)?.api.includes(key),key+' '+id)
          mapped.add(id+' '+key)
        }
        ids.add(op.operationId)
        target[method] = op
      }
    }
  }
}
for(const r of tasks.values()) for(const key of r.api) assert(mapped.has(r.id+' '+key),r.id+' '+key)
assert.equal(ids.size,67)
function checkRefs(data) {
  if(!data || typeof data!=='object') return
  if(data.$ref) {
    assert(data.$ref.startsWith('#/'),data.$ref)
    assert(data.$ref.slice(2).split('/').reduce((v,k)=>v?.[k],api),data.$ref)
  }
  Object.values(data).forEach(checkRefs)
}
checkRefs(api)
const mode = process.argv[2]
if(mode==='--write') fs.writeFileSync(path.join(__dirname,'openapi.json'),JSON.stringify(api,null,2)+'\n')
else if(mode!=='--validate') assert.deepEqual(api,read('openapi.json'),'Regenerate openapi.json with --write')
console.log('OK: 67 operations, unique IDs, local refs and task mappings')
