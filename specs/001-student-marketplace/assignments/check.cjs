const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {rows,parents} = require('../task-matrix.json')
const ids = new Map(rows.map(r=>[r.id,r]))
const tasks = fs.readFileSync(path.join(__dirname,'../tasks.md'),'utf8')
const listed = Array.from(tasks.matchAll(/^\s*- \[[ xX]\] (T\d{3}\.\d+)/gm),m=>m[1])
assert.equal(rows.length,589)
assert.equal(ids.size,589)
assert.deepEqual(listed.sort(),Array.from(ids.keys()).sort())
const seen=new Set(),stack=new Set()
function visit(id){
  if(seen.has(id)) return
  assert(ids.has(id)&&!stack.has(id),id)
  stack.add(id)
  const r=ids.get(id)
  assert(parents[r.parent].status!=='HOLD' && r.id.startsWith(r.parent+'.'),id)
  assert(['INDEPENDENT','MOCK_READY','DEPENDENCY_REQUIRED','INTEGRATION'].includes(r.classification),id)
  if(r.classification==='INDEPENDENT')assert.equal(r.dependsOn.length,0)
  r.dependsOn.forEach(visit)
  stack.delete(id)
  seen.add(id)
}
rows.forEach(r=>visit(r.id))
function save(name,lines){
  const file=path.join(__dirname,name+'.md'),body=lines.join('\n').trimEnd()+'\n'
  if(process.argv.includes('--write')) fs.writeFileSync(file,body)
  else assert.equal(fs.readFileSync(file,'utf8').replace(/\r/g,''),body,'Regenerate '+name)
}
const cross=r=>r.dependsOn.filter(k=>ids.get(k).assignee!==r.assignee)
for(const [i,count] of [336,125,128].entries()){
  const tv='TV'+(i+1),mine=rows.filter(r=>r.assignee===tv)
  assert.equal(mine.length,count)
  const lines=['# '+tv+' · '+count+' subtask','','[Hướng dẫn Codex](prompts/member-'+(i+1)+'.md) · [Phụ thuộc](integration.md) · [Quy ước](README.md)','']
  for(const kind of ['INDEPENDENT','MOCK_READY','DEPENDENCY_REQUIRED','INTEGRATION']){
    const group=mine.filter(r=>r.classification===kind)
    lines.push('## '+kind+' · '+group.length,'')
    for(const r of group) lines.push('- '+r.id+' ['+r.role+'] '+r.title)
    lines.push('')
  }
  save('member-'+(i+1),lines)
  console.log(tv,count,'tasks,',mine.filter(r=>r.classification==='INDEPENDENT').length,'independent')
  if(process.argv[2]===tv)for(const r of mine.filter(r=>r.classification==='INDEPENDENT'&&r.status==='TODO')) console.log(r.id,r.title)
}
const handoff=rows.filter(r=>cross(r).length)
save('integration',['# Bàn giao giữa các máy · '+handoff.length+' subtask','','Phụ thuộc trực tiếp từ ma trận. Xem thêm điều kiện theo phase và môi trường ở tasks.md. TV1 duyệt hợp đồng chung.','','| Bên nhận | Task | Đầu vào cần có |','|---|---|---|',...handoff.map(r=>'| '+r.assignee+' | '+r.id+' | '+cross(r).map(k=>ids.get(k).assignee+' '+k).join(', ')+' |')])
console.log('OK',seen.size,'unique subtasks, acyclic,',handoff.length,'handoffs')
