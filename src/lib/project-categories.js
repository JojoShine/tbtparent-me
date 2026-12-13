export const projectCategories = [
  { id: 'mobile', zh: '移动应用', en: 'Mobile Apps' },
  { id: 'personal', zh: '个人工具与创作', en: 'Personal & Creative' },
  { id: 'development', zh: '产品与开发底座', en: 'Product & Development' },
  { id: 'data', zh: '数据与业务服务', en: 'Data & Business' },
  { id: 'security', zh: '运维与安全', en: 'Operations & Security' },
  { id: 'other', zh: '其他作品', en: 'Other Works' },
]

export function isProjectCategory(id) {
  return projectCategories.some(category => category.id === id)
}

export function getProjectCategory(project) {
  return isProjectCategory(project.category) ? project.category : 'other'
}
