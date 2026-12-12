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
    if (op === paths['/media/images/{id}'].get) {
      const content = op.responses[200].content
      assert.ok(Object.values(content).every(x=>x.schema.format==='binary'))
      assert.ok(op.responses[200].headers['X-Request-Id'])
    } else {
      assert.ok(reply.example.requestId)
      assert.ok(reply.schema.required.includes('data'))
    }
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


test('T030.02 type search filters and stable sorting', () => {
  const params = Object.fromEntries(paths['/listings'].get.parameters.map(p=>[p.name,p.schema]))
  for (const k of ['school','area','categoryId']) assert.equal(params[k].format,'uuid')
  assert.equal(params.minPrice.minimum,0)
  assert.equal(params.sort.enum.length,3)
  assert.ok(params.cursor)
})


test('T030.03 describe active category school and area lists', () => {
  for (const name of ['categories','schools','areas']) {
    const op = paths['/'+name].get
    assert.deepEqual(op.security,[])
    assert.ok(success(op).example.data.items[0].name)
  }
})


test('T030.04 describe public product detail and photo order', () => {
  const op = paths['/listings/{id}'].get
  const data = success(op).example.data
  assert.ok(data.photoIds.includes(data.coverId))
  assert.ok(op.responses[404])
  assert.equal(models.ListingDetail.properties.photoIds.maxItems,5)
})


test('T030.05 scope seller profile and visible inventory', () => {
  assert.deepEqual(Object.keys(models.SellerSummary.properties),['id','publicName'])
  const op=paths['/users/{id}/listings'].get
  assert.ok(op.responses[404])
  assert.deepEqual(op.parameters.map(p=>p.name),['id','cursor'])
})


test('T024.01 define owner listing input and optimistic edits', () => {
  const post = paths['/listings'].post
  assert.ok(post.parameters.some(p=>p.name==='Idempotency-Key' && p.required))
  const photos=models.ListingWrite.properties.photoIds
  assert.deepEqual([photos.minItems,photos.maxItems,photos.uniqueItems],[1,5,true])
  assert.deepEqual(body(paths['/listings/{id}'].patch).required,['version'])
  assert.ok(paths['/me/listings/{id}'].get.responses[403])
})


test('T024.02 define typed media upload and retrieval permissions', () => {
  const upload=paths['/media/images'].post
  assert.ok(upload.responses[413])
  assert.deepEqual(upload.requestBody.content['multipart/form-data'].schema.required,['file','purpose'])
  assert.deepEqual(Object.keys(paths['/media/images/{id}'].get.responses[200].content),['image/jpeg','image/png','image/webp'])
})


test('T024.03 specify owner state changes and versioned deletion', () => {
  const patch=paths['/listings/{id}/status'].patch
  assert.deepEqual(body(patch).properties.status.enum,['ACTIVE','SOLD','HIDDEN'])
  assert.ok(patch.responses[409])
  const del=paths['/listings/{id}'].delete
  assert.ok(del.parameters.some(p=>p.name==='version'&&p.required))
  assert.equal(success(del).example.data.status,'DELETED')
})


test('T017.01 draft account verification and session response contracts', () => {
  const auth=n=>paths['/auth/'+n].post
  assert.equal(auth('refresh').requestBody.required,false)
  assert.ok(!models.SessionResult.required.includes('refreshToken'))
  assert.match(auth('verify-email').description,/24 giờ/)
  assert.match(auth('reset-password').description,/15 phút/)
  assert.equal(body(auth('register')).properties.email.format,'email')
})


test('T017.02 draft self profile and avatar permissions', () => {
  const patch=body(paths['/me'].patch)
  assert.deepEqual(Object.keys(patch.properties),['publicName','schoolId'])
  assert.equal(patch.additionalProperties,false)
  assert.equal(success(paths['/me/avatar'].delete).example.data.avatarAssetId,null)
})


test('T017.03 define deletion and restore boundaries under BR-09', () => {
  assert.equal(success(paths['/me/deletion'].post).example.data.status,'PENDING_DELETE')
  const restore=paths['/auth/restore-account'].post
  assert.match(restore.description,/30 ngày/)
  assert.equal(restore.responses[409].content[json].example.code,'ACCOUNT_STATE_CONFLICT')
  assert.deepEqual(restore.security,[])
})
