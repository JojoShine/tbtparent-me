export const oculaProjectData = {
  name_zh: 'Ocula',
  name_en: 'Ocula',
  description_zh: '面向研发与安全团队的 API 与数据安全图谱。用流量发现接口、识别敏感数据流转，并沿图谱追查风险证据。',
  description_en: 'An API and data security graph for engineering and security teams. Discover endpoints from traffic, identify sensitive data flows, and trace findings back to their evidence.',
  tags_zh: ['API 安全', '数据安全图谱', '资产发现', '风险溯源'],
  tags_en: ['API Security', 'Data Security Graph', 'Asset Discovery', 'Risk Traceability'],
  deadline_zh: '已完成',
  deadline_en: 'Completed',
  link: '',
  github: 'https://github.com/JojoShine/ocula',
  project_type: 'dashboard',
  status: 'completed',
  is_open_source: false,
  sortOrder: 0,
  content_zh: `## 从流量建立 API 资产台账

Ocula 面向需要盘点接口和排查数据风险的研发与安全团队。通过 Go 采集探针接入代理流量或旁路镜像，也可以导入 HAR 进行离线回放。控制台把观测到的服务和接口归并到资产台账，帮助团队发现还未登记的接口。

## 看清敏感数据流转

识别请求和响应中的敏感字段，记录字段位置、数据类型和命中情况。工作台把资产、API 接口、敏感字段、风险事实和检测规则连接成图谱，便于从一条风险回到具体接口和触发证据。

## 沿证据跟踪风险处置

将重复命中聚合为风险事实并按优先级排序。控制台默认展示脱敏证据，可记录确认、误报和修复等处置状态，追踪修复后再次出现的风险。

## 对授权资产做受控自查

控制台支持对明确授权的资产发起自查、安排每周体检，并导出整改清单供后续处理。

## 当前进度

项目已完成。封面以 Ocula 的实际标志和图谱结构为基础绘制。`,
  content_en: `## Build an API inventory from observed traffic

Ocula is designed for engineering and security teams that need to inventory endpoints and investigate data risks. A Go collector accepts proxy or mirrored traffic, and HAR captures can be replayed offline. The console groups observed services and endpoints into an inventory so teams can spot undocumented APIs.

## Follow sensitive data flows

Identify sensitive fields in requests and responses and record their locations, types, and matches. The graph connects assets, API endpoints, sensitive fields, findings, and rules so a team can trace each finding to the affected endpoint and supporting evidence.

## Track remediation with evidence

Ocula groups repeated rule matches into prioritized findings. The console displays masked evidence by default and records which findings were confirmed, dismissed as false positives, or fixed. It can flag a recurrence after a fix.

## Run controlled checks on authorized assets

The console supports checks for explicitly authorized assets, weekly scheduled reviews, and exportable remediation checklists.

## Project status

Ocula is complete. The cover illustration uses the project's brand mark and graph structure.`,
}

export const oculaCapabilities = [
  {
    title_zh: 'API 资产发现',
    title_en: 'API Asset Discovery',
    description_zh: '从观测流量和 HAR 回放中归集服务与 API 端点，帮助发现未登记的接口。',
    description_en: 'Build a service and endpoint inventory from observed traffic and HAR replay to surface undocumented APIs.',
    icon: 'layers',
  },
  {
    title_zh: '敏感数据流转',
    title_en: 'Sensitive Data Flows',
    description_zh: '识别请求与响应中的敏感字段，并把字段位置、类型与接口关联。',
    description_en: 'Identify sensitive fields in requests and responses, and associate their locations and types with endpoints.',
    icon: 'workflow',
  },
  {
    title_zh: '风险证据溯源',
    title_en: 'Finding and Evidence Traceability',
    description_zh: '沿图谱回查命中证据与规则，按优先级跟踪修复和复发。',
    description_en: 'Trace findings to supporting evidence and rules, then track remediation and recurrence by priority.',
    icon: 'database',
  },
  {
    title_zh: '授权资产自查',
    title_en: 'Authorized Asset Checks',
    description_zh: '对明确授权的资产开展受控自查，支持定时体检和整改清单导出。',
    description_en: 'Run controlled checks on explicitly authorized assets, schedule reviews, and export remediation checklists.',
    icon: 'shield',
  },
]
