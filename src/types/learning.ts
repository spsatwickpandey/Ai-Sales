export type ChapterId =
  | 'overview'
  | 'architecture'
  | 'execution-trace'
  | 'streamlit'
  | 'fastapi'
  | 'python-fundamentals'
  | 'langchain'
  | 'langgraph'
  | 'multi-agent'
  | 'agents'
  | 'rag'
  | 'embeddings-vector'
  | 'database'
  | 'llm'
  | 'code-explorer'
  | 'state-data-flow'
  | 'edge-cases'
  | 'security'
  | 'testing'
  | 'performance'
  | 'interview'

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  fileRef?: string
}

export interface ChapterMeta {
  id: ChapterId
  number: number
  title: string
  shortTitle: string
  group: 'Foundations' | 'Runtime & Core Stack' | 'Agents & RAG' | 'Code & State' | 'Audit & Mastery'
  summary: string
  objectives: string[]
  prerequisites: string[]
  keyFiles: string[]
  quiz?: QuizQuestion[]
}

export interface FileInventoryItem {
  filePath: string
  purpose: string
  classes: string[]
  functions: string[]
  dependencies: string[]
  callers: string[]
  callees: string[]
  dataHandled: string
  executionStage: 'Startup / Entry' | 'Presentation' | 'API Layer' | 'Service Layer' | 'Orchestration & Agents' | 'Tools' | 'RAG Pipeline' | 'Database & Memory' | 'Core & Config' | 'Tests'
  securityRelevance: string
  status: 'Active' | 'Partially Unused' | 'Test Suite'
  notes?: string
}

export interface DeadCodeItem {
  symbol: string
  filePath: string
  lineRange: [number, number]
  kind: 'Prompt' | 'Function' | 'Method' | 'Duplicate' | 'Limitation'
  description: string
  impact: string
}

export interface ArchNodeDetail {
  id: string
  label: string
  subtitle: string
  layer: 'client' | 'frontend' | 'api' | 'service' | 'orchestration' | 'agent' | 'tool' | 'data' | 'llm' | 'observability'
  filePath: string
  lineRange: [number, number]
  purpose: string
  classesAndFunctions: string[]
  incoming: string[]
  outgoing: string[]
  dataIn: string
  dataOut: string
  whyNecessary: string
  position: { x: number; y: number }
}

export interface ArchEdgeDetail {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
  label: string
  trigger: string
  functionExecuted: string
  payloadTransferred: string
  ioShape: string
  mode: 'Synchronous HTTP' | 'Synchronous Python Call' | 'Threadpool Sync' | 'SQLite Driver' | 'HTTPS API Call' | 'File I/O'
  fileRef: string
  lineRange: [number, number]
}

export interface ExecutionStep {
  stepNumber: number
  componentId: string
  componentName: string
  filePath: string
  className: string
  functionName: string
  highlightLines: [number, number]
  codeWindow: [number, number]
  lineExplanations: { lines: string; explanation: string }[]
  inputArguments: string
  inputDataStructure: string
  internalOperations: string[]
  stateBefore?: Record<string, unknown>
  stateAfter?: Record<string, unknown>
  outputOrStateMod: string
  nextDestination: string
  whyRequired: string
  callType: 'HTTP' | 'Sync Call' | 'LangGraph Node' | 'Conditional Edge' | 'SQL Query' | 'FAISS Search' | 'LLM Invoke' | 'File I/O'
}

export interface ExecutionScenario {
  id: string
  title: string
  badge: string
  query: string
  endpoint: string
  routeTaken: string
  description: string
  steps: ExecutionStep[]
}

export interface ClassSpec {
  id: string
  name: string
  filePath: string
  lineRange: [number, number]
  kind: 'Class' | 'TypedDict' | 'Dataclass' | 'ORM Model' | 'Pydantic Schema'
  whyNeeded: string
  responsibility: string
  instantiatedWhere: string
  storedWhere: string
  usedBy: string[]
  dependencies: string[]
  lifecycle: string
  initExplanation?: {
    lineRange: [number, number]
    params: { name: string; type: string; defaultVal?: string; purpose: string }[]
    instanceVars: { name: string; purpose: string }[]
    notes: string
  }
  methods: {
    name: string
    signature: string
    lineRange: [number, number]
    purpose: string
    params: string[]
    returns: string
    callers: string[]
    callees: string[]
    sideEffects: string
  }[]
}

export interface EdgeCaseItem {
  id: number
  scenario: string
  category: 'Input' | 'Routing & Graph' | 'LLM' | 'State' | 'RAG' | 'SQL & DB' | 'Infrastructure'
  howItOccurs: string
  filePath: string
  functionName: string
  lineRange: [number, number]
  currentImplementation: string
  status: 'Handled' | 'Partially Handled' | 'Unhandled'
  runtimeBehavior: string
  consequences: string
  recommendedImprovement: string
  recommendedCode: string
}

export interface SecurityFinding {
  id: string
  title: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational'
  domain: 'Input Security' | 'RAG Security' | 'LLM Security' | 'Multi-Agent Security' | 'Infrastructure Security'
  filePath: string
  lineRange: [number, number]
  attackScenario: string
  whyExists: string
  harmlessExample: string
  mitigation: string
  recommendedCode: string
  howToTest: string
}

export interface TechAlternative {
  id: string
  topic: string
  currentChoice: string
  problemSolved: string
  whySuitable: string
  weaknesses: string[]
  alternatives: string[]
  whenOtherBetter: string
  migrationEffort: string
}

export interface InterviewQuestion {
  id: string
  level: 'Level 1: Basic' | 'Level 2: Intermediate' | 'Level 3: Advanced' | 'Level 4: Implementation'
  question: string
  answer: string
  fileRefs: string[]
}

export interface PredictExercise {
  id: string
  title: string
  filePath: string
  lineRange: [number, number]
  scenarioPrompt: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface UserProgress {
  completedChapters: ChapterId[]
  quizAnswers: Record<string, number>
  predictAnswers: Record<string, number>
  revisionTopics: ChapterId[]
  lastVisitedChapter: ChapterId
}
