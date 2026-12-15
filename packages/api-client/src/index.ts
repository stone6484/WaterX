export type TokenPair = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType: 'Bearer'
}

export type Site = { id: string; code: string; name: string; timeZone: string }
export type OrgUnit = {
  id: string; parentId?: string; code: string; name: string; unitType: string; sortOrder: number
}
export type Employee = {
  id: string; employeeNo: string; displayName: string; status: string;
  organization?: string; position?: string
}
export type SafetyArchiveItem={name:string;status:string;detail:string;recordedAt?:string}
export type EmployeeSafetyArchive={employee:Employee;trainings:SafetyArchiveItem[];qualifications:SafetyArchiveItem[];commitments:SafetyArchiveItem[];healthExams:SafetyArchiveItem[]}
export type RiskSummary = { total: number; pending: number; red: number; orange: number; yellow: number; blue: number }
export type Hazard = {
  id: string; code: string; objectName: string; areaName?: string; hazardFactor: string;
  possibleAccident: string; accidentType: string; status: string; nextReviewOn?: string;
  method?: string; riskValue?: number; riskLevel?: number; riskColor?: 'RED' | 'ORANGE' | 'YELLOW' | 'BLUE';
  controlLevel?: string; measureCount: number
}
export type RiskObject = { id: string; code: string; name: string; objectType: string; areaName?: string }
export type CreateHazardInput = {
  riskObjectId: string; code: string; hazardFactor: string; possibleAccident: string;
  accidentType: string; identificationBasis?: string; identifiedOn: string; nextReviewOn?: string
}
export type AssessmentInput = {
  method: 'LS' | 'LEC'; likelihood: number; severity?: number; exposure?: number; consequence?: number
}
export type AssessmentResult = {
  id: string; riskValue: number; riskLevel: number; riskColor: 'RED' | 'ORANGE' | 'YELLOW' | 'BLUE'; controlLevel: string
}
export type ControlMeasureInput = {
  measureType: 'ENGINEERING' | 'MANAGEMENT' | 'TRAINING' | 'PPE' | 'EMERGENCY'; content: string
}
export type ControlMeasure = ControlMeasureInput & { id: string; sortOrder: number }
export type RiskAcknowledgement = { hazardId: string; assessmentId: string; acknowledgedAt: string }
export type Area = { id: string; parentId?: string; code: string; name: string; areaType: string; status: string; objectCount: number }
export type AssessmentHistory = {
  id: string; method: 'LS' | 'LEC'; likelihood: number; severity?: number; exposure?: number; consequence?: number;
  riskValue: number; riskLevel: number; riskColor: 'RED' | 'ORANGE' | 'YELLOW' | 'BLUE'; controlLevel: string;
  approvalStatus: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'RETURNED'; assessmentReason?: string;
  reviewComment?: string; assessedAt: string; reviewedAt?: string; current: boolean; assessedByName?: string
}
export type InspectionSummary = { pendingTasks: number; completedTasks: number; openHazards: number; pendingReview: number; overdueHazards: number }
export type InspectionStatistics = { totalHazards:number; closedHazards:number; generalHazards:number; seriousHazards:number; majorHazards:number; inspectionSource:number; employeeSource:number; reminderLevel:number; departmentLevel:number; plantLevel:number }
export type InspectionTemplate = { id: string; code: string; name: string; inspectionType: string; frequency: string; itemCount: number }
export type InspectionTask = { id: string; taskNo: string; title: string; templateName: string; inspectionType: string; plannedStart: string; dueAt: string; status: string; assigneeName?: string; hazardCount: number }
export type InspectionTaskItem = { id: string; category: string; content: string; required: boolean; sortOrder: number; result?: 'COMPLIANT'|'NON_COMPLIANT'|'NOT_APPLICABLE'; problemDescription?: string; handlingMeasure?: string }
export type InspectionPlan = { id:string; code:string; name:string; templateName:string; scheduleType:'DAILY'|'WEEKLY'|'MONTHLY'|'ONCE'; intervalValue:number; nextRunDate:string; dueHours:number; assigneeName?:string; status:string; lastGeneratedAt?:string; generatedCount:number; lastActionAt?:string; changeCount:number }
export type SafetyHazard = {
  id: string; hazardNo: string; sourceType: string; location: string; name: string; categoryMajor: string; categoryMinor?: string;
  description: string; hazardLevel: string; rectificationMeasure: string; temporaryMeasure?: string; dueDate: string;
  estimatedCost: number; status: string; responsibleOrg?: string; responsiblePerson?: string; discoveredAt: string;
  completedAt?: string; completionNote?: string; reviewedAt?: string; reviewResult?: string; reviewComment?: string;
  reminderCount: number; lastRemindedAt?: string; overdueDays:number; escalationLevel?:'REMINDER'|'DEPARTMENT'|'PLANT'
}
export type SafetyAttachment = { id:string; stage:'DISCOVERY'|'RECTIFICATION'|'REVIEW'; originalName:string; contentType:string; fileSize:number; uploadedAt:string; uploadedByName?:string }
export type WorkPermitTemplate={id:string;permitType:string;name:string;measureCount:number}
export type WorkPermit={id:string;permitNo:string;permitType:string;permitTypeName:string;workUnit:string;location:string;workContent:string;workLevel:string;startAt:string;endAt:string;responsiblePerson:string;guardian:string;status:string;confirmedCount:number;involvedCount:number;gasTestCount:number;briefingCount:number}
export type WorkPermitMeasure={measureId:string;content:string;required:boolean;involved:boolean;confirmed:boolean;confirmedAt?:string}
export type TrainingSummary={courseCount:number;pendingAssignments:number;completedAssignments:number;expiringQualifications:number}
export type TrainingStatistics={from:string;to:string;assignedCount:number;completedCount:number;failedCount:number;averageScore:number}
export type TrainingCourse={id:string;code:string;name:string;courseType:string;materialType:string;durationMinutes:number;passingScore:number;status:string}
export type TrainingAssignment={id:string;courseName:string;employeeName:string;dueAt:string;studyProgress:number;examScore?:number;status:string;completedAt?:string}
export type EmployeeQualification={id:string;employeeName:string;qualificationType:string;certificateName:string;certificateNo:string;issuingAuthority?:string;issuedOn?:string;expiresOn:string;reminderDays:number;status:'VALID'|'EXPIRING'|'EXPIRED'}
export type SafetyAssetSummary={total:number;specialEquipment:number;emergencyAndFire:number;dueSoon:number}
export type SafetyAsset={id:string;assetNo:string;assetName:string;assetType:string;category?:string;location:string;responsiblePerson?:string;modelSpec?:string;registrationNo?:string;quantity:number;unit:string;lastInspectedOn?:string;nextInspectionOn?:string;expiresOn?:string;reminderDays:number;status:string;dueStatus:'NORMAL'|'DUE_SOON'|'OVERDUE';maintenanceCount:number}
export type OccupationalHealthSummary={activeFactors:number;monitoringDue:number;examRecords:number;examDue:number}
export type OccupationalFactor={id:string;factorName:string;factorType:string;location:string;exposedPositions:string;exposureLevel?:string;limitValue?:string;controlMeasures:string;monitoringFrequency:string;lastMonitoredOn?:string;nextMonitoringOn?:string;dueStatus:'NORMAL'|'DUE_SOON'|'OVERDUE'}
export type OccupationalExam={id:string;employeeName:string;examType:string;examDate:string;medicalInstitution:string;conclusion:string;restrictedItems?:string;followUpAction?:string;nextExamOn?:string}
export type InvestmentSummary={year:number;plannedAmount:number;spentAmount:number;remainingAmount:number;executionRate:number}
export type SafetyBudget={id:string;budgetYear:number;category:string;plannedAmount:number;description:string;status:string;spentAmount:number}
export type SafetyExpense={id:string;category:string;expenseDate:string;amount:number;purpose:string;vendor?:string;invoiceNo?:string;recordedBy:string}
export type TrainingMaterial={id:string;originalName:string;contentType:string;fileSize:number;uploadedAt:string}
export type SafetyCommitment={id:string;name:string;version:string;positionScope:string;content:string;employeeName:string;dueAt:string;status:'PENDING'|'SIGNED';signedAt?:string;signatureText?:string}
export type SafetyCommitmentTemplate={id:string;code:string;name:string;positionScope:string;content:string;version:string;status:string}
export type VisitorBriefing={id:string;tenantId:string;siteId:string;siteName:string;accessToken:string;title:string;briefingContent:string;riskMapDescription?:string;evacuationDescription?:string;emergencyContact?:string;riskMapUrl?:string;evacuationMapUrl?:string}
export type VisitorRecord={id:string;visitorName:string;mobile?:string;companyName?:string;visitPurpose:string;hostName:string;registeredAt:string;status:string}


export type SafetyContext = { employeeId:string;userId:string;displayName:string;canManage:boolean;canReport?:boolean }
export type WorkflowHazard = SafetyHazard & { revision:number;responsibleEmployeeId?:string;responsibleOrgId?:string;reportedBy?:string;legalMajorStatus:'UNDETERMINED'|'YES'|'NO';legalMajorBasis?:string;riskHazardId?:string;riskName?:string;legacyCategoryMajor?:string;canAssign:boolean;canReceive:boolean;canRectify:boolean;canReview:boolean;rectificationSignature?:string;reviewSignature?:string }
export type HazardEvent = { id:string;action:string;actorName:string;note:string;revision:number;occurredAt:string;snapshot:Record<string,unknown>;evidenceIds:string[] }
export type HazardDetail = { hazard:WorkflowHazard;events:HazardEvent[];origins:Array<{taskNo:string;taskId:string;itemId:string;description:string}> }
export type WorkflowTemplate = InspectionTemplate & { version:number;familyCode:string;sourceName:string;instructions:string }
export type WorkflowTask = InspectionTask & {templateVersion:number;snapshotOrigin:string;canExecute:boolean;assigneeEmployeeId?:string;completedBy?:string;completedAt?:string;inspectionLocation?:string;participants?:string;signatureData?:string}
export type QuestionType = 'COMPLIANCE'|'CONDITION'|'OBSERVATION'|'TEXT'|'NUMBER'
export type WorkflowItem = {id:string;category:string;content:string;required:boolean;sortOrder:number;questionType:QuestionType;conditionItemId?:string;sourceRef?:string;result?:string;answer?:string;notApplicableReason?:string;problemDescription?:string;handlingMeasure?:string;linkedHazardId?:string}
export type WorkflowAnswer = { itemId:string;result?:string;answer?:string;notApplicableReason?:string;problemDescription?:string;handlingMeasure?:string;linkedHazardId?:string }
export type HazardAssignment = {revision:number;categoryMajor:string;hazardLevel:string;rectificationMeasure:string;temporaryMeasure:string;dueDate:string;estimatedCost?:number;responsibleOrgId:string;responsibleEmployeeId:string;legalMajorStatus:string;legalMajorBasis?:string;riskHazardId?:string;note:string}
export type WorkflowAction = {revision:number;note:string;accepted?:boolean;signatureData?:string}
export type TemplateRevision = {version:number;name:string;reason:string;items:Array<{category:string;content:string;questionType:QuestionType;conditionIndex?:number;sourceRef?:string}>}
export type SafetyDirectory = {employees:Array<Employee & {orgId:string}>;units:OrgUnit[];risks:Array<{id:string;name:string}>}


export type DailyCell={value:string;state:'VALID'|'INVALID'|'NA';source:'MANUAL'|'IMPORT'|'DEMO';note:string}
export type DailyMetric={id:string;code:string;category:string;name:string;unit:string;design:string;target:string;actual:string;meaning:string;formula:string;scopes:Array<'design'|'condition'|'entry'|'diagnosis'>;source:'MANUAL'|'CALCULATED'|'DESIGN';text:boolean}
export type DailyLine={id:string;name:string;template:DailyMetric[];template_version:number;permissions:string[];employeeId:string;actors:Array<{id:string;name:string;execute:boolean;review:boolean}>}
export type DailyVersion={version:number;candidate:number;cells:Record<string,DailyCell>;template:DailyMetric[];confirmed_at:string;confirmed_by:string;reason:string}
export type DailyRecord={id:string;business_date:string;line_id:string;revision:number;state:string;candidate:number;confirmed_version:number;assignee_id:string;reviewer_id:string;assigneeName:string;reviewerName:string;analysisBlocked:boolean;actions:string[];correction_reason:string;review_note:string;cells:Record<string,DailyCell>;template:DailyMetric[];versions:DailyVersion[];events:Array<{revision:number;action:string;actor_name:string;created_at:string;note:string;snapshot:{cells:Record<string,DailyCell>;template:DailyMetric[]}}>}
export type DailySummary=Omit<DailyRecord,'cells'|'template'|'versions'|'events'>
export type DailyAssignment={lineId:string;date:string;assigneeId:string;reviewerId:string;note:string}
export type DailyAction={revision:number;note:string;assigneeId?:string;reviewerId?:string;cells?:Record<string,DailyCell>}

export type ProcessTarget={value:string;mode:'POINT'|'RANGE'|'UPPER'|'LOWER'|'TEXT'|'REFERENCE';warning:number;alarm:number}
export type ProcessParameterContent={name:string;basis:string;reason:string;from:string;to:string;status:'ACTIVE'|'RETIRED';impact:'ROUTINE'|'MAJOR';values?:Record<string,string>;targets?:Record<string,ProcessTarget>}
export type ProcessParameterVersion={parameter_id:string;version:number;content:ProcessParameterContent;published_by:string;actor_name:string;published_at:string}
export type ProcessParameter={id:string;line_id:string;kind:'DESIGN'|'TARGET';revision:number;published_version:number;draft?:ProcessParameterContent;versions:ProcessParameterVersion[];events?:Array<{revision:number;action:string;actor_name:string;note:string;created_at:string;content:ProcessParameterContent}>}
export type ProcessResultRow={id:string;code:string;category:string;name:string;unit:string;design:string;target:string;actual:string;data:'VALID'|'MISSING'|'INVALID'|'NA'|'CALC_INVALID'|'UNCONFIGURED';state:'normal'|'warning'|'alarm'|'pending'|'reference';deviation:number|null;difference:number|null;explanation:string;source:string;formula:string;rule:string}
export type ProcessReport={id:string;record_id:string;version:number;status:'DRAFT'|'SAVED';source_stamp:string;source:{recordId:string;lineId:string;date:string;ruleVersion:string;entry:DailyVersion;design:ProcessParameterVersion;target:ProcessParameterVersion};rows:ProcessResultRow[];rule_version:string;creator_name:string;created_at:string;saved_at:string|null;note:string;sourceChanged:boolean;sourceNotice:string;canSave:boolean;canExport:boolean}
export type ProcessReportSummary=Omit<ProcessReport,'rows'>

export class ApiClient {
  processParameters(line:string):Promise<ProcessParameter[]>{return this.request(`/v1/process/archive/parameters?line=${encodeURIComponent(line)}`)}
  processParameterSave(line:string,kind:'DESIGN'|'TARGET',publish:boolean,revision:number,content:ProcessParameterContent):Promise<ProcessParameter[]>{return this.request(`/v1/process/archive/parameters/${encodeURIComponent(line)}/${kind}/${publish?'publish':'draft'}`,{method:'POST',body:JSON.stringify({revision,content})})}
  private matchesReport(report:ProcessReportSummary):boolean {
    const scope=this.confirmedDay
    return !scope || (report.record_id===scope.record && report.source.recordId===scope.record &&
      report.source.date===scope.day && report.source.lineId===scope.line && report.status==='SAVED')
  }
  async processReports(record:string):Promise<ProcessReportSummary[]> {
    if(this.confirmedDay && record!==this.confirmedDay.record) throw Error('日报与确认来源不符')
    const reports=await this.request<ProcessReportSummary[]>(`/v1/process/archive/reports?record=${encodeURIComponent(record)}`)
    return this.confirmedDay ? reports.filter(report=>this.matchesReport(report)) : reports
  }
  async processReport(id:string):Promise<ProcessReport> {
    const report=await this.request<ProcessReport>(`/v1/process/archive/reports/${encodeURIComponent(id)}`)
    if(!this.matchesReport(report)) throw Error('日报与确认来源不符')
    return report
  }
  processReportGenerate(recordId:string,note:string):Promise<ProcessReport>{return this.request('/v1/process/archive/reports',{method:'POST',body:JSON.stringify({recordId,note})})}
  processReportSave(id:string,sourceStamp:string,note:string):Promise<ProcessReport>{return this.request(`/v1/process/archive/reports/${encodeURIComponent(id)}/save`,{method:'POST',body:JSON.stringify({sourceStamp,note})})}
  processReportExport(id:string):Promise<ProcessReport>{return this.request(`/v1/process/archive/reports/${encodeURIComponent(id)}/export`)}

  private confirmedDay?: {site:string; line:string; day:string; record:string; version:number; revision:number; signal:AbortSignal; onChange:()=>void}
  forConfirmedDay(site:string, record:DailySummary, signal:AbortSignal, onChange:()=>void):ApiClient {
    const client=this.forSite(site)
    client.confirmedDay={site,line:record.line_id,day:record.business_date,record:record.id,version:record.confirmed_version,revision:record.revision,signal,onChange}
    return client
  }
  private matchesDay(row:DailySummary):boolean {
    const scope=this.confirmedDay
    return !scope || (row.line_id===scope.line && row.business_date===scope.day && row.id===scope.record &&
      row.confirmed_version===scope.version && row.state==='CONFIRMED' && row.analysisBlocked===false)
  }
  async processDailyContext():Promise<DailyLine[]> {
    const lines=await this.request<DailyLine[]>('/v1/process/daily/context')
    return this.confirmedDay ? lines.filter(line=>line.id===this.confirmedDay!.line) : lines
  }
  async processDailyList(line:string):Promise<DailySummary[]> {
    if(this.confirmedDay && line!==this.confirmedDay.line) throw Error('厂线与确认来源不符')
    const rows=await this.request<DailySummary[]>(`/v1/process/daily?line=${encodeURIComponent(line)}`)
    const scope=this.confirmedDay
    if(!scope) return rows
    scope.signal.throwIfAborted()
    const selected=Array.isArray(rows) ? rows.filter(row=>row?.line_id===scope.line && row.business_date===scope.day) : []
    if(selected.length===1 && this.matchesDay(selected[0]) && selected[0].revision===scope.revision) return selected
    // A panel refresh found a different source. Only the owning scope can bind a new version.
    scope.onChange()
    throw Error('确认来源已变化，正在重新核对')
  }
  async processDailyDetail(id:string):Promise<DailyRecord> {
    if(this.confirmedDay && id!==this.confirmedDay.record) throw Error('日记录与确认来源不符')
    const row=await this.request<DailyRecord>(`/v1/process/daily/${encodeURIComponent(id)}`)
    if(!this.matchesDay(row)) throw Error('确认来源已变化，请刷新')
    return row
  }
  processDailyCreate(input:DailyAssignment):Promise<{id:string}>{return this.request('/v1/process/daily',{method:'POST',body:JSON.stringify(input)})}
  processDailyAction(id:string,action:string,input:DailyAction):Promise<DailyRecord>{return this.request(`/v1/process/daily/${encodeURIComponent(id)}/${encodeURIComponent(action)}`,{method:'POST',body:JSON.stringify(input)})}
  processDailySource(id:string):Promise<DailyVersion>{return this.request(`/v1/process/daily/${encodeURIComponent(id)}/analysis-source`)}
  processDailyExport(id:string):Promise<DailyRecord>{return this.request(`/v1/process/daily/${encodeURIComponent(id)}/export`)}

  private accessToken = ''
  private refreshToken = ''
  private siteId = ''
  private tokenRefreshHandler?: (pair: TokenPair) => void

  constructor(private readonly baseUrl = '/api') {}

  setSession(accessToken: string, siteId = '', refreshToken = '') {
    this.accessToken = accessToken
    this.refreshToken = refreshToken
    this.siteId = siteId
  }

  gisPlannedWork(signal:AbortSignal):Promise<unknown> {
    return this.request('/v1/platform/sites/gis-planned-work',{signal})
  }

  projectGisScene(signal: AbortSignal): Promise<{ html: string; displayProject: string } | undefined> {
    return this.request('/v1/platform/sites/gis-scene', { signal })
  }

  projectTwinScene(signal: AbortSignal): Promise<{ html: string; displayProject?: string | null } | undefined> {
    return this.request('/v1/platform/sites/twin-scene', { signal })
  }

  forSite(siteId:string):ApiClient {
    if(this.confirmedDay && this.confirmedDay.site!==siteId) throw Error('项目与确认来源不符')
    const scoped=new ApiClient(this.baseUrl);scoped.confirmedDay=this.confirmedDay;scoped.setSession(this.accessToken,siteId,this.refreshToken)
    scoped.onTokenRefresh(pair=>{this.accessToken=pair.accessToken;this.refreshToken=pair.refreshToken;this.tokenRefreshHandler?.(pair)})
    return scoped
  }
  onTokenRefresh(handler: (pair: TokenPair) => void) { this.tokenRefreshHandler = handler }

  setSite(siteId: string) { this.siteId = siteId }

  async login(username: string, password: string): Promise<TokenPair> {
    const pair = await this.request<TokenPair>('/v1/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }, false)
    this.accessToken = pair.accessToken; this.refreshToken = pair.refreshToken
    return pair
  }
  logoutSession(): Promise<void> { return this.request('/v1/auth/logout', {method:'POST'}, true, false) }
  currentUser(): Promise<{ userId:string; tenantId:string; username:string; displayName:string;permissions:string[] }> { return this.request('/v1/auth/me') }

  sites(): Promise<Site[]> { return this.request('/v1/platform/sites') }
  orgUnits(): Promise<OrgUnit[]> { return this.request('/v1/org/units') }
  employees(): Promise<Employee[]> { return this.request('/v1/org/employees') }
  employeeSafetyArchive(id:string):Promise<EmployeeSafetyArchive>{return this.request(`/v1/org/employees/${id}/safety-archive`)}
  riskSummary(): Promise<RiskSummary> { return this.request('/v1/risk/summary') }
  hazards(): Promise<Hazard[]> { return this.request('/v1/risk/hazards') }
  riskMeasures(id: string): Promise<ControlMeasure[]> { return this.request(`/v1/risk/hazards/${id}/measures`) }
  riskAcknowledgements(): Promise<RiskAcknowledgement[]> { return this.request('/v1/risk/acknowledgements/me') }
  acknowledgeRisk(id: string): Promise<void> { return this.request(`/v1/risk/hazards/${id}/acknowledge`, { method: 'POST', headers: { 'X-Client-Source': 'H5' } }) }
  areas(): Promise<Area[]> { return this.request('/v1/risk/areas') }
  createArea(input: { parentId?: string; code: string; name: string; areaType: string }): Promise<{ id: string }> {
    return this.request('/v1/risk/areas', { method: 'POST', body: JSON.stringify(input) })
  }
  assessmentHistory(hazardId: string): Promise<AssessmentHistory[]> { return this.request(`/v1/risk/hazards/${hazardId}/assessments`) }
  acknowledgementSummary(hazardId: string): Promise<{ acknowledgedCount: number; lastAcknowledgedAt?: string }> {
    return this.request(`/v1/risk/hazards/${hazardId}/acknowledgement-summary`)
  }
  reassessHazard(hazardId: string, input: AssessmentInput & { reason: string }): Promise<AssessmentResult> {
    return this.request(`/v1/risk/hazards/${hazardId}/reassess`, { method: 'POST', body: JSON.stringify(input) })
  }
  reviewReassessment(id: string, decision: 'APPROVE' | 'RETURN', comment = ''): Promise<void> {
    return this.request(`/v1/risk/assessments/${id}/review`, { method: 'POST', body: JSON.stringify({ decision, comment }) })
  }
  riskObjects(): Promise<RiskObject[]> { return this.request('/v1/risk/objects') }
  createHazard(input: CreateHazardInput): Promise<{ id: string }> {
    return this.request('/v1/risk/hazards', { method: 'POST', body: JSON.stringify(input) })
  }
  assessHazard(id: string, input: AssessmentInput): Promise<AssessmentResult> {
    return this.request(`/v1/risk/hazards/${id}/assessments`, { method: 'POST', body: JSON.stringify(input) })
  }
  replaceRiskMeasures(id: string, measures: ControlMeasureInput[]): Promise<void> {
    return this.request(`/v1/risk/hazards/${id}/measures`, { method: 'PUT', body: JSON.stringify(measures) })
  }
  submitHazard(id: string): Promise<void> {
    return this.request(`/v1/risk/hazards/${id}/submit`, { method: 'POST' })
  }
  reviewHazard(id: string, decision: 'APPROVE' | 'RETURN', comment = ''): Promise<void> {
    return this.request(`/v1/risk/hazards/${id}/review`, { method: 'POST', body: JSON.stringify({ decision, comment }) })
  }
  inspectionSummary(): Promise<InspectionSummary> { return this.request('/v1/safety/inspection/summary') }
  inspectionStatistics():Promise<InspectionStatistics>{return this.request('/v1/safety/inspection/statistics')}
  inspectionTemplates(): Promise<InspectionTemplate[]> { return this.request('/v1/safety/inspection/templates') }
  inspectionPlans(): Promise<InspectionPlan[]> { return this.request('/v1/safety/inspection/plans') }
  createInspectionPlan(input:{templateId:string;name:string;scheduleType:'DAILY'|'WEEKLY'|'MONTHLY'|'ONCE';intervalValue:number;nextRunDate:string;dueHours:number;assigneeEmployeeId?:string}):Promise<{id:string}>{
    return this.request('/v1/safety/inspection/plans',{method:'POST',body:JSON.stringify(input)})
  }
  generateInspectionPlans(throughDate?:string):Promise<{generatedCount:number}>{return this.request(`/v1/safety/inspection/plans/generate${throughDate?`?throughDate=${throughDate}`:''}`,{method:'POST'})}
  changeInspectionPlanStatus(id:string,action:'PAUSE'|'RESUME',reason:string):Promise<void>{return this.request(`/v1/safety/inspection/plans/${id}/status`,{method:'POST',body:JSON.stringify({action,reason})})}
  inspectionTasks(): Promise<InspectionTask[]> { return this.request('/v1/safety/inspection/tasks') }
  inspectionTaskItems(id: string): Promise<InspectionTaskItem[]> { return this.request(`/v1/safety/inspection/tasks/${id}/items`) }
  createInspectionTask(input: { templateId: string; title: string; plannedStart: string; dueAt: string; assigneeEmployeeId?: string }): Promise<{id:string}> {
    return this.request('/v1/safety/inspection/tasks', { method:'POST', body:JSON.stringify(input) })
  }
  completeInspectionTask(id: string, items: Array<{ itemId:string; result:'COMPLIANT'|'NON_COMPLIANT'|'NOT_APPLICABLE'; problemDescription?:string; handlingMeasure?:string; temporaryMeasure?:string; hazardLevel?:string; dueDate?:string }>): Promise<{hazardsCreated:number}> {
    return this.request(`/v1/safety/inspection/tasks/${id}/complete`, { method:'POST', body:JSON.stringify({items}) })
  }
  safetyHazards(): Promise<SafetyHazard[]> { return this.request('/v1/safety/hazards') }
  reportSafetyHazard(input: { requestKey?:string;location:string;name?:string;description:string;temporaryMeasure?:string;discoveredAt?:string;categoryMajor?:string;categoryMinor?:string;hazardLevel?:string;rectificationMeasure?:string;dueDate?:string;estimatedCost?:number }): Promise<{id: string}> {
    return this.request('/v1/safety/hazards', { method: 'POST', body: JSON.stringify(input) })
  }
  submitRectification(id: string, completionNote: string): Promise<void> {
    return this.request(`/v1/safety/hazards/${id}/rectification`, { method: 'POST', body: JSON.stringify({ completionNote }) })
  }
  reviewSafetyHazard(id: string, passed: boolean, comment: string): Promise<void> {
    return this.request(`/v1/safety/hazards/${id}/review`, { method: 'POST', body: JSON.stringify({ passed, comment }) })
  }
  remindSafetyHazard(id:string,message:string):Promise<void>{return this.request(`/v1/safety/hazards/${id}/reminders`,{method:'POST',body:JSON.stringify({message})})}
  hazardAttachments(id:string):Promise<SafetyAttachment[]>{return this.request(`/v1/safety/hazards/${id}/attachments`)}
  uploadHazardAttachment(id:string,stage:'DISCOVERY'|'RECTIFICATION'|'REVIEW',file:File):Promise<SafetyAttachment>{const body=new FormData();body.append('file',file);return this.request(`/v1/safety/hazards/${id}/attachments?stage=${stage}`,{method:'POST',body})}
  workPermitTemplates():Promise<WorkPermitTemplate[]>{return this.request('/v1/safety/work-permits/templates')}
  workPermits():Promise<WorkPermit[]>{return this.request('/v1/safety/work-permits')}
  createWorkPermit(input:{templateId:string;workUnit:string;location:string;workContent:string;workLevel:string;riskResult:string;startAt:string;endAt:string;responsiblePerson:string;guardian:string;workers:string;relatedPermits?:string}):Promise<{id:string}>{return this.request('/v1/safety/work-permits',{method:'POST',body:JSON.stringify(input)})}
  submitWorkPermit(id:string):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/submit`,{method:'POST'})}
  reviewWorkPermit(id:string,approved:boolean,comment:string):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/review`,{method:'POST',body:JSON.stringify({approved,comment})})}
  closeWorkPermit(id:string):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/close`,{method:'POST'})}
  workPermitMeasures(id:string):Promise<WorkPermitMeasure[]>{return this.request(`/v1/safety/work-permits/${id}/measures`)}
  confirmWorkPermitMeasures(id:string,items:Array<{measureId:string;involved:boolean;confirmed:boolean}>):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/measures`,{method:'PUT',body:JSON.stringify(items)})}
  addWorkPermitGasTest(id:string,input:{oxygen?:number;carbonMonoxide?:number;hydrogenSulfide?:number;combustibleGas?:number;otherGas?:string;testPoint:string;testedBy:string;testedAt:string}):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/gas-tests`,{method:'POST',body:JSON.stringify(input)})}
  confirmWorkPermitBriefing(id:string,content:string,participantNames:string):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/briefings`,{method:'POST',body:JSON.stringify({content,participantNames})})}
  startWorkPermit(id:string):Promise<void>{return this.request(`/v1/safety/work-permits/${id}/start`,{method:'POST'})}
  trainingSummary():Promise<TrainingSummary>{return this.request('/v1/safety/training/summary')}
  trainingCourses():Promise<TrainingCourse[]>{return this.request('/v1/safety/training/courses')}
  createTrainingCourse(input:{code:string;name:string;courseType:string;materialType:string;durationMinutes:number;passingScore:number}):Promise<{id:string}>{return this.request('/v1/safety/training/courses',{method:'POST',body:JSON.stringify(input)})}
  trainingAssignments():Promise<TrainingAssignment[]>{return this.request('/v1/safety/training/assignments')}
  assignTraining(courseId:string,employeeId:string,dueAt:string):Promise<{id:string}>{return this.request('/v1/safety/training/assignments',{method:'POST',body:JSON.stringify({courseId,employeeId,dueAt})})}
  completeTraining(id:string,score:number):Promise<void>{return this.request(`/v1/safety/training/assignments/${id}/complete`,{method:'POST',body:JSON.stringify({score})})}
  employeeQualifications():Promise<EmployeeQualification[]>{return this.request('/v1/safety/training/qualifications')}
  createEmployeeQualification(input:{employeeId:string;qualificationType:string;certificateName:string;certificateNo:string;issuingAuthority?:string;issuedOn?:string;expiresOn:string;reminderDays:number}):Promise<{id:string}>{return this.request('/v1/safety/training/qualifications',{method:'POST',body:JSON.stringify(input)})}
  trainingStatistics(from:string,to:string):Promise<TrainingStatistics>{return this.request(`/v1/safety/training/statistics?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)}
  safetyAssetSummary():Promise<SafetyAssetSummary>{return this.request('/v1/safety/assets/summary')}
  safetyAssets():Promise<SafetyAsset[]>{return this.request('/v1/safety/assets')}
  createSafetyAsset(input:{assetNo:string;assetName:string;assetType:string;category?:string;location:string;responsiblePerson?:string;manufacturer?:string;modelSpec?:string;registrationNo?:string;quantity:number;unit:string;commissionedOn?:string;lastInspectedOn?:string;nextInspectionOn?:string;expiresOn?:string;reminderDays:number;notes?:string}):Promise<{id:string}>{return this.request('/v1/safety/assets',{method:'POST',body:JSON.stringify(input)})}
  recordAssetMaintenance(id:string,input:{maintenanceType:string;performedOn:string;performedBy:string;result:string;description:string;nextDueOn?:string;cost:number}):Promise<{id:string}>{return this.request(`/v1/safety/assets/${id}/maintenance`,{method:'POST',body:JSON.stringify(input)})}
  occupationalHealthSummary():Promise<OccupationalHealthSummary>{return this.request('/v1/safety/occupational-health/summary')}
  occupationalFactors():Promise<OccupationalFactor[]>{return this.request('/v1/safety/occupational-health/factors')}
  createOccupationalFactor(input:{factorName:string;factorType:string;location:string;exposedPositions:string;exposureLevel?:string;limitValue?:string;controlMeasures:string;monitoringFrequency:string;lastMonitoredOn?:string;nextMonitoringOn?:string}):Promise<{id:string}>{return this.request('/v1/safety/occupational-health/factors',{method:'POST',body:JSON.stringify(input)})}
  recordFactorMonitoring(id:string,input:{monitoredOn:string;result:string;nextMonitoringOn:string}):Promise<void>{return this.request(`/v1/safety/occupational-health/factors/${id}/monitoring`,{method:'POST',body:JSON.stringify(input)})}
  occupationalExams():Promise<OccupationalExam[]>{return this.request('/v1/safety/occupational-health/exams')}
  recordOccupationalExam(input:{employeeId:string;examType:string;examDate:string;medicalInstitution:string;conclusion:string;restrictedItems?:string;followUpAction?:string;nextExamOn?:string}):Promise<{id:string}>{return this.request('/v1/safety/occupational-health/exams',{method:'POST',body:JSON.stringify(input)})}
  investmentSummary():Promise<InvestmentSummary>{return this.request('/v1/safety/investment/summary')}
  safetyBudgets():Promise<SafetyBudget[]>{return this.request('/v1/safety/investment/budgets')}
  createSafetyBudget(input:{budgetYear:number;category:string;plannedAmount:number;description:string}):Promise<{id:string}>{return this.request('/v1/safety/investment/budgets',{method:'POST',body:JSON.stringify(input)})}
  safetyExpenses():Promise<SafetyExpense[]>{return this.request('/v1/safety/investment/expenses')}
  recordSafetyExpense(input:{budgetId:string;expenseDate:string;amount:number;purpose:string;vendor?:string;invoiceNo?:string;recordedBy:string}):Promise<{id:string}>{return this.request('/v1/safety/investment/expenses',{method:'POST',body:JSON.stringify(input)})}
  trainingMaterials(courseId:string):Promise<TrainingMaterial[]>{return this.request(`/v1/safety/education/courses/${courseId}/materials`)}
  uploadTrainingMaterial(courseId:string,file:File):Promise<TrainingMaterial>{const body=new FormData();body.append('file',file);return this.request(`/v1/safety/education/courses/${courseId}/materials`,{method:'POST',body})}
  safetyCommitments():Promise<SafetyCommitment[]>{return this.request('/v1/safety/education/commitments')}
  safetyCommitmentTemplates():Promise<SafetyCommitmentTemplate[]>{return this.request('/v1/safety/education/commitment-templates')}
  createSafetyCommitmentTemplate(input:{code:string;name:string;positionScope:string;content:string;version:string}):Promise<{id:string}>{return this.request('/v1/safety/education/commitment-templates',{method:'POST',body:JSON.stringify(input)})}
  assignSafetyCommitment(input:{templateId:string;employeeId:string;dueAt:string}):Promise<{id:string}>{return this.request('/v1/safety/education/commitments',{method:'POST',body:JSON.stringify(input)})}
  signSafetyCommitment(id:string,signatureText:string):Promise<void>{return this.request(`/v1/safety/education/commitments/${id}/sign`,{method:'POST',body:JSON.stringify({signatureText})})}
  visitorBriefing():Promise<VisitorBriefing>{return this.request('/v1/safety/visitors/briefing')}
  updateVisitorBriefing(input:{title:string;briefingContent:string;riskMapDescription?:string;evacuationDescription?:string;emergencyContact?:string}):Promise<void>{return this.request('/v1/safety/visitors/briefing',{method:'PUT',body:JSON.stringify(input)})}
  visitorRecords():Promise<VisitorRecord[]>{return this.request('/v1/safety/visitors/records')}
  publicVisitorBriefing(token:string):Promise<VisitorBriefing>{return this.request(`/v1/public/visitor/${encodeURIComponent(token)}`,{},false)}
  registerVisitor(token:string,input:{visitorName:string;mobile?:string;companyName?:string;visitPurpose:string;hostName:string;acknowledged:boolean}):Promise<{id:string}>{return this.request(`/v1/public/visitor/${encodeURIComponent(token)}/register`,{method:'POST',body:JSON.stringify(input)},false)}


  safetyContext():Promise<SafetyContext>{return this.request('/v1/safety/workflow/context')}
  safetyDirectory():Promise<SafetyDirectory>{return this.request('/v1/safety/workflow/directory')}
  workflowHazards():Promise<WorkflowHazard[]>{return this.request('/v1/safety/hazards')}
  hazardDetail(id:string):Promise<HazardDetail>{return this.request(`/v1/safety/workflow/hazards/${id}`)}
  assignHazard(id:string,input:HazardAssignment):Promise<void>{return this.request(`/v1/safety/workflow/hazards/${id}/assignment`,{method:'POST',body:JSON.stringify(input)})}
  receiveHazard(id:string,input:WorkflowAction):Promise<void>{return this.request(`/v1/safety/workflow/hazards/${id}/receipt`,{method:'POST',body:JSON.stringify(input)})}
  rectifyHazard(id:string,input:WorkflowAction):Promise<void>{return this.request(`/v1/safety/workflow/hazards/${id}/rectification`,{method:'POST',body:JSON.stringify(input)})}
  reviewWorkflowHazard(id:string,input:WorkflowAction):Promise<void>{return this.request(`/v1/safety/workflow/hazards/${id}/review`,{method:'POST',body:JSON.stringify(input)})}
  workflowTasks():Promise<WorkflowTask[]>{return this.request('/v1/safety/inspection/tasks')}
  workflowTaskItems(id:string):Promise<WorkflowItem[]>{return this.request(`/v1/safety/inspection/tasks/${id}/items`)}
  workflowTemplates():Promise<WorkflowTemplate[]>{return this.request('/v1/safety/inspection/templates')}
  workflowTemplateItems(id:string):Promise<WorkflowItem[]>{return this.request(`/v1/safety/inspection/templates/${id}/items`)}
  reviseInspectionTemplate(id:string,input:TemplateRevision):Promise<{id:string}>{return this.request(`/v1/safety/workflow/templates/${id}`,{method:'PUT',body:JSON.stringify(input)})}
  completeWorkflowTask(id:string,input:{items:WorkflowAnswer[];location:string;participants:string;signatureData:string}):Promise<{hazardsCreated:number}>{return this.request(`/v1/safety/workflow/tasks/${id}/complete`,{method:'POST',body:JSON.stringify(input)})}
  async downloadHazardAttachment(hazardId:string,file:SafetyAttachment):Promise<void>{
    const response=await fetch(`${this.baseUrl}/v1/safety/hazards/${hazardId}/attachments/${file.id}/download`,{headers:{Authorization:`Bearer ${this.accessToken}`,'X-Site-Id':this.siteId}})
    if(!response.ok)throw new Error('附件下载失败，请刷新会话后重试')
    const url=URL.createObjectURL(await response.blob());const a=document.createElement('a');a.href=url;a.download=file.originalName;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
  }

  private async request<T>(path: string, init: RequestInit = {}, authenticated = true, allowRefresh = true): Promise<T> {
    const signal=this.confirmedDay?.signal
    signal?.throwIfAborted()
    if(this.confirmedDay && path.startsWith('/v1/process/') && (init.method || 'GET')!=='GET')
      throw Error('确认版试点只允许读取')
    const headers = new Headers(init.headers)
    if (!(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
    if (authenticated && this.accessToken) headers.set('Authorization', `Bearer ${this.accessToken}`)
    if (authenticated && this.siteId) headers.set('X-Site-Id', this.siteId)
    const response = await fetch(`${this.baseUrl}${path}`, { ...init, headers, signal:signal ?? init.signal })
    signal?.throwIfAborted()
    if (response.status === 401 && authenticated && allowRefresh && this.refreshToken) {
      const refreshed = await fetch(`${this.baseUrl}/v1/auth/refresh`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:this.refreshToken})})
      if (refreshed.ok) {
        const pair = await refreshed.json() as TokenPair
        this.accessToken = pair.accessToken; this.refreshToken = pair.refreshToken; this.tokenRefreshHandler?.(pair)
        return this.request<T>(path, init, authenticated, false)
      }
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }))
      throw Object.assign(new Error(error.message || '请求失败'), {status:response.status})
    }
    if (response.status === 204 || response.headers.get('content-length') === '0') return undefined as T
    return response.json() as Promise<T>
  }
}
