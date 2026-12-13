import { localizeProject } from './i18n-helpers.js'
import { getProjectCategory } from './project-categories.js'
import { getProjectEntrypoints, getProjectYear } from './project-showcase.js'
import { getProductHomePath } from './product-home.js'
import { isValidUrl } from './validate-url.js'

const summaries = {
  qingwen: ['创建问卷与收集反馈', 'Create surveys and collect responses'],
  flowcraft: ['项目与任务协作', 'Coordinate projects and tasks'],
  datamesh: ['数据管理与分析', 'Manage and analyze data'],
}

export const featured = ['library', 'quiz', 'qingwen', 'green-points', 'datamesh', 'enrollment']

export function isAppCollection(project) {
  return project.name_en === 'app-portfolio'
}

export function projectApp(raw, lang) {
  const column = lang === 'zh' ? 0 : 1
  const project = localizeProject(raw, lang)
  const entry = getProjectEntrypoints(project)
  const mobileUrl = isValidUrl(entry.mobileUrl) ? entry.mobileUrl : ''
  const pcUrl = isValidUrl(entry.pcUrl) ? entry.pcUrl : ''
  const url = mobileUrl || pcUrl || getProductHomePath(raw) || ''
  const site = url && new URL(url, 'https://tbtparent.me')
  const mobileSlug = mobileUrl && site.origin === 'https://tbtparent.me' && site.pathname.match(/^\/app-portfolio\/([a-z-]+)\/?$/)?.[1]
  const slug = mobileSlug || (raw.name_en || raw.name_zh || '').toLowerCase()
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
  return projects.filter(raw => !isAppCollection(raw)).map(raw => projectApp(raw, lang)).filter(app => !app.archived)
}

export function selectApps(apps, group, query = '', keys = [], year = '') {
  const list = ['recent', 'favorites'].includes(group)
    ? keys.map(key => apps.find(app => app.key === key)).filter(Boolean)
    : apps.filter(app => group === 'all' || app.category === group)
  const term = query.trim().toLowerCase()
  return list.filter(app => (!year || getProjectYear(app) === Number(year)) &&
    (app.search + ' ' + app.summary).toLowerCase().includes(term))
}
