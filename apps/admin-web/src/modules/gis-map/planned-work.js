// The server still authorizes every read. This is a fail-closed UI projection,
// not an authorization check or a converter from proposals to active pipes.
const text = value => typeof value === 'string' && value.trim() ? value.trim() : null
const length = value => typeof value === 'number' && Number.isFinite(value) && value >= 0
const identityFields = ['tenantId', 'siteId', 'userId']

function sameRequest(active, request) {
 return Boolean(active && request && identityFields.every(key =>
  text(active[key]) && active[key] === request[key]
 ) && Number.isSafeInteger(active.generation) && active.generation >= 0 &&
 active.generation === request.generation)
}

function note(entry) {
 if (!entry || !length(entry.metres) || !text(entry.source)) return null
 return {metres:entry.metres,source:text(entry.source)}
}

function projectRow(row) {
 if (!row || row.kind !== 'planned' || !text(row.id) || !text(row.label) ||
  !text(row.source) || !['unlocated','road-reference','endpoints-verified'].includes(row.location) ||
  !Array.isArray(row.quantities)) return null
 const quantities = row.quantities.map(note)
 if (quantities.some(value => value === null)) return null
 return {
  id:text(row.id),label:text(row.label),source:text(row.source),location:row.location,quantities,
  lengthConflict:new Set(quantities.map(value => value.metres)).size > 1
 }
}

// Advance generation on every load/scope change, even when returning to the same
// site. Each request owns its captured scope. An old result never repopulates it.
// No coordinates, connectivity, prediction, or operational status are exported.
export function projectPlannedWork(active, request, snapshot) {
 if (!sameRequest(active, request) || !snapshot ||
  snapshot.tenantId !== request.tenantId || snapshot.siteId !== request.siteId ||
  !text(snapshot.version) || !Array.isArray(snapshot.rows)) return null
 const rows = snapshot.rows.map(projectRow)
 if (rows.some(value => value === null) || new Set(rows.map(row => row.id)).size !== rows.length) return null
 return {version:text(snapshot.version),rows}
}

export async function loadPlannedWork(request, read, active, signal) {
 const current=()=>!signal.aborted && sameRequest(active(),request)
 try {
  const data=await read(signal)
  if(!current())return null
  if(data===undefined)return {view:null,status:'missing'}
  const view=projectPlannedWork(active(),request,data)
  return {view,status:view?'ready':'invalid'}
 } catch(e) {
  if(!current())return null
  return {view:null,status:e?.status===403?'denied':'failed'}
 }
}
