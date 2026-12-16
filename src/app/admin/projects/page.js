'use client'

import { useState, useEffect, useRef } from 'react'
import { apiGet, apiPost, apiPut, apiDelete, apiTranslate, inputStyle, textareaStyle, buttonStyle, secondaryButtonStyle, translateButtonStyle, labelStyle } from '@/lib/admin-utils'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import AdminSelect from '@/components/admin/AdminSelect'
import ProjectCapabilitiesEditor from '@/components/admin/ProjectCapabilitiesEditor'
import ProjectStatusBadge from '@/components/ui/ProjectStatusBadge'
import ProjectOpenSourceBadge from '@/components/ui/ProjectOpenSourceBadge'
import { updateCapability } from '@/lib/project-capability-editor'
import { getProjectCategory, projectCategories } from '@/lib/project-categories'
import { getProjectStatusLabel } from '@/lib/project-showcase'

const emptyProject = {
  name_zh: '', name_en: '',
  description_zh: '', description_en: '',
  content_zh: '', content_en: '',
  tags_zh: [], tags_en: [],
  deadline_zh: '', deadline_en: '',
  link: '', github: '', mobile_url: '', demo_qr_url: '', pc_url: '', video_url: '',
  cover_url: '', cover_width: null, cover_height: null,
  project_type: 'pc', category: 'other', status: 'planning', is_open_source: false, recent_focus: false, sortOrder: 0,
  capabilities: [],
}

const typeOptions = [
  { value: 'mobile', label: '手机' },
  { value: 'pc', label: 'PC' },
  { value: 'dashboard', label: '大屏' },
  { value: 'integrated', label: '软硬一体' },
]

const categoryOptions = projectCategories.map(category => ({ value: category.id, label: category.zh }))

const statusOptions = [
  { value: 'planning', label: '规划中' },
  { value: 'in_progress', label: '执行中' },
  { value: 'completed', label: '已完成' },
]

export default function AdminProjects() {
  const [projects, setProjects] = useState([])
  const [editing, setEditing] = useState(null)
  const initialProject = useRef(null)
  const [msg, setMsg] = useState('')
  const [translating, setTranslating] = useState({})
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingQr, setUploadingQr] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(20)
  const [searchKeyword, setSearchKeyword] = useState('')

  const load = () => apiGet('/api/projects').then(setProjects).catch(console.error)
  useEffect(() => { load() }, [])

  const handleChange = (field, value) => {
    setEditing(prev => ({ ...prev, [field]: value }))
  }

  const handleTagsChange = (lang, value) => {
    const key = `tags_${lang}`
    setEditing(prev => ({ ...prev, [key]: value.split(',').map(s => s.trim()).filter(Boolean) }))
  }

  const handleTranslate = async (fromField, toField) => {
    const raw = editing?.[fromField]
    if (!raw) return
    const text = Array.isArray(raw) ? raw.join(', ') : raw
    if (!text) return
    const key = `${fromField}->${toField}`
    setTranslating(prev => ({ ...prev, [key]: true }))
    try {
      const from = fromField.endsWith('_zh') ? 'zh' : 'en'
      const to = fromField.endsWith('_zh') ? 'en' : 'zh'
      const translated = await apiTranslate(text, from, to)
      if (Array.isArray(raw)) {
        handleChange(toField, translated.split(',').map(s => s.trim()).filter(Boolean))
      } else {
        handleChange(toField, translated)
      }
    } catch (e) {
      setMsg('翻译失败: ' + e.message)
    }
    setTranslating(prev => ({ ...prev, [key]: false }))
  }

  const handleCapabilityTranslate = async (index, fromField, toField) => {
    const raw = editing?.capabilities?.[index]?.[fromField]
    if (!raw) return
    const key = `capabilities.${index}.${fromField}->${toField}`
    setTranslating(prev => ({ ...prev, [key]: true }))
    try {
      const from = fromField.endsWith('_zh') ? 'zh' : 'en'
      const to = fromField.endsWith('_zh') ? 'en' : 'zh'
      const translated = await apiTranslate(raw, from, to)
      setEditing(prev => ({
        ...prev,
        capabilities: updateCapability(prev.capabilities || [], index, toField, translated),
      }))
    } catch (e) {
      setMsg('翻译失败: ' + e.message)
    }
    setTranslating(prev => ({ ...prev, [key]: false }))
  }

  const handleSave = async () => {
    try {
      if (editing.id) {
        const changes = Object.entries(editing).filter(([key, value]) => initialProject.current[key] !== value)
        if (changes.length > 0) await apiPut('/api/projects', { id: editing.id, ...Object.fromEntries(changes) })
      } else {
        await apiPost('/api/projects', editing)
      }
      setEditing(null)
      setMsg('保存成功 ✓')
      setCurrentPage(1)
      load()
    } catch (e) {
      setMsg('保存失败: ' + e.message)
    }
  }

  const handleCoverUpload = async event => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadingCover(true)
    try {
      const bitmap = await createImageBitmap(file)
      const width = bitmap.width
      const height = bitmap.height
      bitmap.close()

      const formData = new FormData()
      formData.set('file', file)
      const response = await fetch('/api/projects/cover', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token') || ''}` },
        body: formData,
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.error || '上传失败')

      setEditing(current => ({
        ...current,
        cover_url: result.cover_url,
        cover_width: width,
        cover_height: height,
      }))
      setMsg('封面上传成功，保存项目后生效 ✓')
    } catch (error) {
      setMsg('封面上传失败: ' + error.message)
    } finally {
      setUploadingCover(false)
      event.target.value = ''
    }
  }

  const handleQrUpload = async event => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadingQr(true)
    try {
      const bitmap = await createImageBitmap(file)
      bitmap.close()
      const formData = new FormData()
      formData.set('file', file)
      formData.set('purpose', 'demo-qr')
      const response = await fetch('/api/projects/cover', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token') || ''}` },
        body: formData,
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.error || '上传失败')
      handleChange('demo_qr_url', result.demo_qr_url)
      setMsg('二维码附件上传成功，保存项目后生效 ✓')
    } catch (error) {
      setMsg('二维码附件上传失败: ' + error.message)
    } finally {
      setUploadingQr(false)
      event.target.value = ''
    }
  }

  const clearCover = () => {
    setEditing(current => ({
      ...current,
      cover_url: null,
      cover_width: null,
      cover_height: null,
    }))
  }

  const handleEdit = async (p) => {
    try {
      const full = await apiGet(`/api/projects?id=${p.id}`)
      const project = { ...full, capabilities: full.capabilities || [] }
      initialProject.current = project
      setEditing(project)
    } catch (e) {
      setMsg('加载详情失败: ' + e.message)
    }
  }

  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleDelete = (id) => {
    setDeleteTarget(id)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await apiDelete('/api/projects', deleteTarget)
      setMsg('已删除 ✓')
      load()
    } catch (e) {
      setMsg('删除失败: ' + e.message)
    }
    setDeleteTarget(null)
  }

  // 过滤和分页
  const filteredProjects = projects.filter(p => 
    !searchKeyword || 
    p.name_zh.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    p.name_en?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    (p.tags_zh && p.tags_zh.some(tag => tag.toLowerCase().includes(searchKeyword.toLowerCase()))) ||
    (p.tags_en && p.tags_en.some(tag => tag.toLowerCase().includes(searchKeyword.toLowerCase())))
  )
  const totalPages = Math.ceil(filteredProjects.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedProjects = filteredProjects.slice(startIndex, endIndex)

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.5rem', color: 'var(--fg)' }}>
          作品管理
        </h1>
        <button style={buttonStyle} onClick={() => setEditing({ ...emptyProject })}>
          + 新增项目
        </button>
      </div>

      {msg && <p style={{ fontSize: '0.85rem', color: msg.includes('✓') ? '#38a169' : '#e53e3e', marginBottom: '16px' }}>{msg}</p>}

      {/* 搜索框 - 移动端显示 */}
      <div className="mobile-search" style={{ marginBottom: '16px', display: 'none' }}>
        <input
          type="text"
          placeholder="搜索项目名称或标签..."
          value={searchKeyword}
          onChange={(e) => { setSearchKeyword(e.target.value); setCurrentPage(1) }}
          style={{
            ...inputStyle,
            width: '100%',
          }}
        />
      </div>

      {/* 项目列表 */}
      {!editing && (
        <div>
          <div style={{ display: 'grid', gap: '8px' }}>
            {paginatedProjects.map(p => {
              const deadline = p.deadline_zh?.trim()
              return (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px 12px',
                  padding: '12px 16px', border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 8px', minWidth: 0, overflowWrap: 'anywhere' }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--fg)' }}>{p.name_zh}</span>
                    {deadline && deadline !== getProjectStatusLabel(p.status, 'zh') && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{deadline}</span>
                    )}
                    <ProjectStatusBadge status={p.status} lang="zh" />
                    <ProjectOpenSourceBadge isOpenSource={p.is_open_source} lang="zh" />
                    {p.recent_focus && (
                      <span style={{ fontSize: '0.7rem', padding: '1px 6px', backgroundColor: 'var(--fg)', color: 'var(--bg)', borderRadius: '2px' }}>聚焦</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', minWidth: 0 }}>
                    <button style={secondaryButtonStyle} onClick={() => handleEdit(p)}>编辑</button>
                    <button style={secondaryButtonStyle} onClick={() => handleDelete(p.id)}>删除</button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 分页控件 */}
          {totalPages > 1 && (
            <div style={{ 
              marginTop: '24px', 
              paddingTop: '16px', 
              borderTop: '1px solid var(--border)',
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  ...secondaryButtonStyle,
                  opacity: currentPage === 1 ? 0.5 : 1,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                ← 上一页
              </button>
              
              <span className="font-mono" style={{ fontSize: '0.85rem', color: 'var(--muted)', minWidth: '80px', textAlign: 'center' }}>
                {currentPage} / {totalPages}
              </span>
              
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  ...secondaryButtonStyle,
                  opacity: currentPage === totalPages ? 0.5 : 1,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                下一页 →
              </button>
            </div>
          )}
        </div>
      )}

      {/* 编辑表单 */}
      {editing && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <h2 style={{ fontFamily: 'monospace', fontSize: '1rem', color: 'var(--fg)' }}>
            {editing.id ? '编辑项目' : '新增项目'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                名称（中文）
                <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['name_zh->name_en']}
                  onClick={() => handleTranslate('name_zh', 'name_en')}>
                  {translating['name_zh->name_en'] ? '...' : '译→'}
                </button>
              </label>
              <input style={inputStyle} value={editing.name_zh} onChange={e => handleChange('name_zh', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>
                Name (English)
                <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['name_en->name_zh']}
                  onClick={() => handleTranslate('name_en', 'name_zh')}>
                  {translating['name_en->name_zh'] ? '...' : '←译'}
                </button>
              </label>
              <input style={inputStyle} value={editing.name_en} onChange={e => handleChange('name_en', e.target.value)} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>
              描述（中文）
              <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['description_zh->description_en']}
                onClick={() => handleTranslate('description_zh', 'description_en')}>
                {translating['description_zh->description_en'] ? '翻译中...' : '译→'}
              </button>
            </label>
            <textarea style={textareaStyle} value={editing.description_zh} onChange={e => handleChange('description_zh', e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>
              Description (English)
              <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['description_en->description_zh']}
                onClick={() => handleTranslate('description_en', 'description_zh')}>
                {translating['description_en->description_zh'] ? '翻译中...' : '←译'}
              </button>
            </label>
            <textarea style={{ ...textareaStyle, minHeight: '120px' }} value={editing.description_en} onChange={e => handleChange('description_en', e.target.value)} />
          </div>

          <div>
            <label style={labelStyle}>项目封面</label>
            {editing.cover_url && editing.cover_width > 0 && editing.cover_height > 0 && (
              <div style={{ maxWidth: '560px', marginBottom: '10px' }}>
                <img
                  src={editing.cover_url}
                  alt="项目封面预览"
                  width={editing.cover_width}
                  height={editing.cover_height}
                  style={{ display: 'block', width: '100%', height: 'auto', border: '1px solid var(--border)' }}
                />
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleCoverUpload} disabled={uploadingCover} />
              {editing.cover_url && <button type="button" style={secondaryButtonStyle} onClick={clearCover}>清除封面</button>}
              {uploadingCover && <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>上传中...</span>}
            </div>
          </div>

          <ProjectCapabilitiesEditor
            value={editing.capabilities || []}
            onChange={capabilities => handleChange('capabilities', capabilities)}
            translating={translating}
            onTranslate={handleCapabilityTranslate}
          />

          <div>
            <label style={labelStyle}>
              案例介绍（中文 Markdown，建议 400–800 字）
              <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['content_zh->content_en']}
                onClick={() => handleTranslate('content_zh', 'content_en')}>
                {translating['content_zh->content_en'] ? '翻译中...' : '译→'}
              </button>
            </label>
            <textarea style={{ ...textareaStyle, minHeight: '200px', fontFamily: 'monospace' }} value={editing.content_zh || ''} onChange={e => handleChange('content_zh', e.target.value)} placeholder={'建议结构：\n## 做了什么\n## 解决的问题\n## 核心能力\n## 带来的价值'} />
          </div>
          <div>
            <label style={labelStyle}>
              Case study (English Markdown, 250–500 words)
              <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['content_en->content_zh']}
                onClick={() => handleTranslate('content_en', 'content_zh')}>
                {translating['content_en->content_zh'] ? '翻译中...' : '←译'}
              </button>
            </label>
            <textarea style={{ ...textareaStyle, minHeight: '200px', fontFamily: 'monospace' }} value={editing.content_en || ''} onChange={e => handleChange('content_en', e.target.value)} placeholder="Supports Markdown format..." />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                标签（中文，逗号分隔）
                <button type="button" style={translateButtonStyle} data-tooltip="将中文标签翻译为英文" disabled={translating['tags_zh->tags_en']}
                  onClick={() => handleTranslate('tags_zh', 'tags_en')}>
                  {translating['tags_zh->tags_en'] ? '...' : '译→'}
                </button>
              </label>
              <input style={inputStyle} value={(editing.tags_zh || []).join(', ')} onChange={e => handleTagsChange('zh', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>
                Tags (English, comma separated)
                <button type="button" style={translateButtonStyle} data-tooltip="将英文标签翻译为中文" disabled={translating['tags_en->tags_zh']}
                  onClick={() => handleTranslate('tags_en', 'tags_zh')}>
                  {translating['tags_en->tags_zh'] ? '...' : '←译'}
                </button>
              </label>
              <input style={inputStyle} value={(editing.tags_en || []).join(', ')} onChange={e => handleTagsChange('en', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                计划时间（中文）
                <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['deadline_zh->deadline_en']}
                  onClick={() => handleTranslate('deadline_zh', 'deadline_en')}>
                  {translating['deadline_zh->deadline_en'] ? '...' : '译→'}
                </button>
              </label>
              <input style={inputStyle} value={editing.deadline_zh} onChange={e => handleChange('deadline_zh', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>
                Deadline (English)
                <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['deadline_en->deadline_zh']}
                  onClick={() => handleTranslate('deadline_en', 'deadline_zh')}>
                  {translating['deadline_en->deadline_zh'] ? '...' : '←译'}
                </button>
              </label>
              <input style={inputStyle} value={editing.deadline_en} onChange={e => handleChange('deadline_en', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>GitHub 地址</label>
              <input style={inputStyle} value={editing.github || ''} onChange={e => handleChange('github', e.target.value)} placeholder="https://github.com/..." />
            </div>
            <div>
              <label style={labelStyle}>移动端入口链接（可选）</label>
              <input style={inputStyle} value={editing.mobile_url || ''} onChange={e => handleChange('mobile_url', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label style={labelStyle} htmlFor="pc-url">PC 端入口链接（可选）</label>
              <input id="pc-url" type="url" style={inputStyle} value={editing.pc_url || ''} onChange={e => handleChange('pc_url', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label style={labelStyle}>演示视频地址</label>
              <input style={inputStyle} value={editing.video_url || ''} onChange={e => handleChange('video_url', e.target.value)} placeholder="https://...mp4" />
            </div>
            <div>
              <label style={labelStyle}>项目类型</label>
              <div style={{ display: 'flex', gap: '0', border: '1px solid var(--border)' }}>
                {typeOptions.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleChange('project_type', opt.value)}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      fontFamily: 'monospace',
                      fontSize: '0.8rem',
                      fontWeight: editing.project_type === opt.value ? 700 : 400,
                      backgroundColor: editing.project_type === opt.value ? 'var(--fg)' : 'transparent',
                      color: editing.project_type === opt.value ? 'var(--bg)' : 'var(--muted)',
                      border: 'none',
                      borderRight: opt !== typeOptions[typeOptions.length - 1] ? '1px solid var(--border)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label style={labelStyle} htmlFor="demo-qr-upload">移动端入口二维码（二维码或小程序码原图，可选）</label>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: '10px' }}>
              填写 tbtparent.me 的 HTTPS 移动网页地址后，电脑用户可在手机框里操作，也可扫码。外部地址提供跳转和扫码。上传二维码或小程序码后优先展示原图，只有图片时仅支持扫码。PC 端链接单独保留。
            </p>
            {editing.demo_qr_url && <img src={editing.demo_qr_url} alt="移动端入口二维码预览" style={{ display: 'block', width: '180px', height: '180px', objectFit: 'contain', background: '#fff', marginBottom: '10px' }} />}
            <input id="demo-qr-upload" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleQrUpload} disabled={uploadingQr} />
            {editing.demo_qr_url && <button type="button" style={secondaryButtonStyle} onClick={() => handleChange('demo_qr_url', null)}>清除二维码附件</button>}
            {uploadingQr && <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>上传中...</span>}
          </div>

          <div>
            <AdminSelect
              id="project-category"
              label="作品分类"
              options={categoryOptions}
              value={getProjectCategory(editing)}
              onValueChange={value => handleChange('category', value)}
            />
          </div>

          <div>
            <AdminSelect
              id="project-status"
              label="项目状态"
              options={statusOptions}
              value={editing.status}
              fallbackValue="planning"
              onValueChange={value => handleChange('status', value)}
            />
          </div>

          <div>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={editing.is_open_source || false}
                onChange={e => handleChange('is_open_source', e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <span>开源（关闭时不展示标签）</span>
            </label>
          </div>

          {/* 近期聚焦开关 */}
          <div>
            <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={editing.recent_focus || false}
                onChange={e => handleChange('recent_focus', e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <span>设为近期聚焦（首页展示）</span>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>链接</label>
              <input style={inputStyle} value={editing.link} onChange={e => handleChange('link', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>排序</label>
              <input style={inputStyle} type="number" value={editing.sortOrder} onChange={e => handleChange('sortOrder', parseInt(e.target.value))} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={buttonStyle} onClick={handleSave} disabled={uploadingCover || uploadingQr}>保存</button>
            <button style={secondaryButtonStyle} onClick={() => { setEditing(null); setMsg('') }}>取消</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="确认删除"
        message="确定要删除这个项目吗？删除后无法恢复。"
      />

      <style jsx global>{`
        @media (max-width: 768px) {
          .mobile-search {
            display: block !important;
          }
        }
      `}</style>
    </div>
  )
}
