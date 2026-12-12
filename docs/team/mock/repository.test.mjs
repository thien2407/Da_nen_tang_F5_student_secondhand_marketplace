import { test } from 'node:test'
import assert from 'node:assert/strict'
import {createMock,selectRepository} from './repository.ts'
test('separate fixtures',async()=>{
 const a=await createMock('ok').list()
 assert.equal(a.length,1)
 a.pop()
 assert.equal((await createMock('ok').list()).length,1)
 assert.deepEqual(await createMock('empty').list(),[])
})
for(const [s,code] of Object.entries({offline:'OFFLINE',forbidden:'FORBIDDEN',conflict:'CONFLICT'}))
 test(s,()=>assert.rejects(createMock(s).list(),{code}))
test('no implicit fallback',async()=>{
 const http={list:async()=>{throw new Error('unavailable')}}
 for(const env of ['production','staging']) assert.throws(()=>selectRepository(env,'mock',http,'ok'))
 await assert.rejects(selectRepository('dev','http',http,'ok').list(),/unavailable/)
 assert.equal((await selectRepository('test','mock',http,'ok').list()).length,1)
})
