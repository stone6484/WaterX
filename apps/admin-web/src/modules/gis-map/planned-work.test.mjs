import assert from 'node:assert/strict'
import test from 'node:test'
import {loadPlannedWork,projectPlannedWork} from './planned-work.js'

const scope = {tenantId:'SIM-T',siteId:'SIM-A',userId:'SIM-U',generation:1}
const candidate = {
 id:'SIM-1', kind:'planned', label:'示例道路', location:'road-reference', source:'DEMO-P1',
 quantities:[{metres:10,source:'DEMO-P1'},{metres:13,source:'DEMO-P2'}],
 geometry:{coordinates:[[100,20],[101,21]]},active:true,operational:true
}
const snapshot = {tenantId:'SIM-T',siteId:'SIM-A',version:'SIM-V1',rows:[candidate]}

test('projects planned work with conflicting quantities and excludes geometry and live flags',()=>{
 const view = projectPlannedWork(scope,scope,snapshot)
 assert.deepEqual(view,{version:'SIM-V1',rows:[{
  id:'SIM-1',label:'示例道路',source:'DEMO-P1',location:'road-reference',
  quantities:[{metres:10,source:'DEMO-P1'},{metres:13,source:'DEMO-P2'}],lengthConflict:true
 }]})
})
test('does not reuse late responses across a project, user, or tenant change',()=>{
 for(const [key,value] of [['siteId','SIM-B'],['userId','SIM-V'],['tenantId','SIM-W']]){
  assert.equal(projectPlannedWork({...scope,[key]:value},scope,snapshot),null)
 }
})
test('also discards the original result after A–B–A or a new request in the same place',()=>{
 assert.equal(projectPlannedWork({...scope,generation:3},scope,snapshot),null)
})
test('rejects unbound requests and data labelled for another site or tenant',()=>{
 assert.equal(projectPlannedWork({...scope,userId:''},{...scope,userId:''},snapshot),null)
 for(const key of ['siteId','tenantId']) assert.equal(projectPlannedWork(scope,scope,{...snapshot,[key]:'other'}),null)
})
test('preserves an unlocated item as data without drawing it or inventing quantities',()=>{
 const view=projectPlannedWork(scope,scope,{...snapshot,rows:[{...candidate,location:'unlocated',quantities:[]}]})
 assert.equal(view.rows[0].location,'unlocated')
 assert.deepEqual(view.rows[0].quantities,[])
 assert.equal(Object.hasOwn(view.rows[0],'geometry'),false)
})
test('does not treat a measured zero as missing or equivalent sources as a conflict',()=>{
 const quantities=[{metres:0,source:'DEMO-P1'},{metres:0,source:'DEMO-P2'}]
 const [row]=projectPlannedWork(scope,scope,{...snapshot,rows:[{...candidate,quantities}]}).rows
 assert.deepEqual(row.quantities,quantities)
 assert.equal(row.lengthConflict,false)
})
test('rejects duplicate IDs, invalid lengths, missing source, and live records',()=>{
 for(const rows of [[candidate,candidate],[{...candidate,quantities:[{metres:Infinity,source:'DEMO'}]}],
  [{...candidate,source:''}],[{...candidate,kind:'active'}]]){
  assert.equal(projectPlannedWork(scope,scope,{...snapshot,rows}),null)
 }
})

test('maps authenticated API results without converting denial or corruption into empty data',async()=>{
 const signal=new AbortController().signal
 const load=read=>loadPlannedWork(scope,read,()=>scope,signal)
 assert.equal((await load(async()=>snapshot)).status,'ready')
 assert.deepEqual(await load(async()=>undefined),{view:null,status:'missing'})
 assert.deepEqual(await load(async()=>({...snapshot,siteId:'other'})),{view:null,status:'invalid'})
 assert.deepEqual(await load(async()=>{throw {status:403}}),{view:null,status:'denied'})
 assert.deepEqual(await load(async()=>{throw new Error('network')}),{view:null,status:'failed'})
})
test('rejects late results and errors after switching or aborting a scoped request',async()=>{
 const controller=new AbortController()
 let active=scope, finish
 const late=loadPlannedWork(scope,()=>new Promise(resolve=>{finish=resolve}),()=>active,controller.signal)
 active={...scope,generation:2}
 finish(snapshot)
 assert.equal(await late,null)
 controller.abort()
 assert.equal(await loadPlannedWork(scope,async()=>{throw {status:403}},()=>scope,controller.signal),null)
})
