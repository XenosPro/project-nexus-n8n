// Run only with the trusted workflow shipped in this repository.
const assert = require('node:assert/strict')
const flow = require('./workflow.json')
const steps = flow.nodes
assert.equal(flow.active, false)
assert.equal(steps[0].type, 'n8n-nodes-base.manualTrigger')
for (let i=1; i<steps.length; i++) {
  assert.equal(steps[i].type, 'n8n-nodes-base.code')
  assert.equal(flow.connections[steps[i-1].name].main[0][0].node,steps[i].name)
}
const run = (data, start=2) => steps.slice(start).reduce((items,node) =>
  new Function('$input', node.parameters.jsCode)({all:()=>items}), data.map(json=>({json}))).map(x=>x.json)
const batch = run([],1)
assert.deepEqual(batch.map(x=>x.state),['needs_review','needs_review','needs_review','duplicate','invalid'])
assert.deepEqual(batch.slice(0,3).map(x=>x.queue),['sales','support','general'])
assert.match(batch[1].draft,/Bonjour Lina/)
assert.equal(batch[3].draft,null)
assert.equal(batch[4].draft,null)
const extra = run([{id:'1',message:'Devis demandé'}, {id:'1',message:'Separate text'}, {id:'2',message:'price and login error'}, {id:'3',message:'x'.repeat(2001)}, {message:'hello'}])
assert.equal(extra[0].language,'fr')
assert.equal(extra[0].queue,'sales')
assert.equal(extra[1].state,'id_conflict')
assert.equal(extra[1].draft,null)
assert.equal(extra[2].queue,'general')
assert.ok(extra.slice(3).every(x=>x.state==='invalid' && x.draft===null))
console.log('Passed 10 sample cases and workflow connection checks')
