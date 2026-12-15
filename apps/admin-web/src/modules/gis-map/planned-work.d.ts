export type PlannedScope = {tenantId:string; siteId:string; userId:string; generation:number}
export type PlannedWorkView = {version:string;rows:Array<{
 id:string;label:string;source:string;location:'unlocated'|'road-reference'|'endpoints-verified';
 quantities:Array<{metres:number;source:string}>;lengthConflict:boolean
}>}
export function projectPlannedWork(active:PlannedScope|null,request:PlannedScope|null,snapshot:unknown):PlannedWorkView|null
export function loadPlannedWork(request:PlannedScope,read:(signal:AbortSignal)=>Promise<unknown>,
 active:()=>PlannedScope|null,signal:AbortSignal):Promise<{
 view:PlannedWorkView|null; status:'missing'|'ready'|'invalid'|'denied'|'failed'
 }|null>
