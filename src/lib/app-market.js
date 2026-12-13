import { localizeProject } from './i18n-helpers.js'
import { getProjectCategory } from './project-categories.js'
import { getProjectEntrypoints, getProjectYear } from './project-showcase.js'
import { getProductHomePath } from './product-home.js'
import { BUILTIN_TOOLS, getToolPath } from './tool-catalog.js'
import { isValidUrl } from './validate-url.js'

const summaries = {
  qingwen: ['创建问卷与收集反馈', 'Create surveys and collect responses'],
  flowcraft: ['项目与任务协作', 'Coordinate projects and tasks'],
  datamesh: ['数据管理与分析', 'Manage and analyze data'],
  'app-portfolio': ['在手机或电脑上体验移动应用', 'Explore mobile apps on any device'],
  'image-compressor': ['批量减小图片体积', 'Compress multiple images'],
  'qrcode-generator': ['将文本或链接转为二维码', 'Turn text and URLs into QR codes'],
  'background-remover': ['一键移除图片背景', 'Remove image backgrounds'],
  'photo-tool': ['调整证件照尺寸和底色', 'Resize ID photos and change backgrounds'],
  'ip-query': ['查询 IP 地址信息', 'Look up address details'],
  'ip-calculator': ['计算子网和可用地址', 'Calculate subnets and address ranges'],
  'network-planning': ['规划网络地址段', 'Plan network address ranges'],
  'network-latency': ['测量网络延迟', 'Check network latency'],
  'dns-lookup': ['查询域名解析记录', 'Look up DNS records'],
}

export const featured = ['app-portfolio', 'image-compressor', 'qrcode-generator', 'qingwen', 'datamesh', 'background-remover']

export function projectApp(raw, lang) {
  const column = lang === 'zh' ? 0 : 1
  const project = localizeProject(raw, lang)
  const slug = (raw.name_en || raw.name_zh || '').toLowerCase()
  const entry = getProjectEntrypoints(project)
  const mobileUrl = isValidUrl(entry.mobileUrl) ? entry.mobileUrl : ''
  const pcUrl = isValidUrl(entry.pcUrl) ? entry.pcUrl : ''
  const url = mobileUrl || pcUrl || getProductHomePath(raw) || ''
  const site = url && new URL(url, 'https://tbtparent.me')
  let mode = 'external'
  if (site && site.origin === 'https://tbtparent.me') {
    if (mobileUrl && !/\.(apk|ipa|zip)$/i.test(site.pathname)) mode = 'phone'
    else if (/^\/surveys\/?$/.test(site.pathname)) mode = 'web'
  }
  return {
    ...project, slug, key: String(project.id), category: getProjectCategory(raw),
    mode, url, mobileUrl, pcUrl, mobileQrUrl: entry.mobileQrUrl,
    summary: summaries[slug]?.[column] || project.description,
    detail: '/projects/' + project.id,
    search: [raw.name_en, raw.name_zh, raw.description_en, raw.description_zh, raw.tags_zh, raw.tags_en].join(' '),
  }
}

export function marketApps(projects, lang) {
  const column = lang === 'zh' ? 0 : 1
  const apps = projects.map(raw => projectApp(raw, lang)).filter(app => !app.archived)
  for (const { key, label, label_en, category_zh } of BUILTIN_TOOLS) {
    const summary = summaries[key]?.[column] || (column ? label_en : label)
    apps.push({
      key, slug: key, tool: key, name: column ? label_en : label, mode: 'tool',
      category: category_zh === '网络' ? 'network' : 'office',
      summary, description: summary, search: [label, label_en, ...(summaries[key] || [])].join(' '),
      url: getToolPath(key), detail: '/projects?info=' + key,
    })
  }
  return apps
}

export function selectApps(apps, group, query = '', keys = [], year = '') {
  const list = ['recent', 'favorites'].includes(group)
    ? keys.map(key => apps.find(app => app.key === key)).filter(Boolean)
    : apps.filter(app => group === 'all' || app.category === group)
  const term = query.trim().toLowerCase()
  return list.filter(app => (!year || getProjectYear(app) === Number(year)) &&
    (app.search + ' ' + app.summary).toLowerCase().includes(term))
}
