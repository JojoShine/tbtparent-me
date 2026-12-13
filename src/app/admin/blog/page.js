'use client'

import { useState, useEffect } from 'react'
import { apiGet, apiPost, apiPut, apiDelete, apiTranslate, inputStyle, textareaStyle, buttonStyle, secondaryButtonStyle, translateButtonStyle, labelStyle } from '@/lib/admin-utils'
import { PUBLIC_ESSAY_STATUS } from '@/lib/site-features'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

const emptyBlog = {
  title_zh: '', title_en: '',
  slug: '',
  tags_zh: '', tags_en: '',
  excerpt_zh: '', excerpt_en: '',
  content_zh: '', content_en: '',
  status: 'draft',
  pinned: false,
}

function tags(value) {
  return [...new Set(value.split(/[,，]/).map(tag => tag.trim()).filter(Boolean))]
}

export default function AdminBlog() {
  const [blogs, setBlogs] = useState([])
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [uploading, setUploading] = useState(false)
  const [translating, setTranslating] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(20)
  const [searchKeyword, setSearchKeyword] = useState('')

  const load = () => apiGet('/api/blog?pageSize=100').then(data => setBlogs(data.blogs)).catch(console.error)
  useEffect(() => { load() }, [])

  const handleChange = (field, value) => {
    setEditing(prev => ({ ...prev, [field]: value }))
  }

  const handleEdit = async (blog) => {
    try {
      const data = await apiGet(`/api/blog?slug=${blog.slug}`)
      setEditing({ ...data, tags_zh: data.tags_zh.join(', '), tags_en: data.tags_en.join(', ') })
      setMsg('')
    } catch (e) {
      setMsg('加载文章失败: ' + e.message)
    }
  }

  const published = editing?.status === PUBLIC_ESSAY_STATUS
  const handleSave = async (status) => {
    if (!editing.title_zh.trim()) return setMsg('请填写标题')
    if (status === PUBLIC_ESSAY_STATUS && !editing.content_zh.trim()) return setMsg('发布前请填写正文')
    const data = {
      ...editing, status, slug: editing.slug.trim(),
      tags_zh: tags(editing.tags_zh), tags_en: tags(editing.tags_en),
    }
    if (editing.id && !data.slug) return setMsg('请保留文章链接')
    if (data.slug && !/^[\p{L}\p{N}_-]+$/u.test(data.slug)) return setMsg('链接只能使用文字、数字、短横线和下划线')
    setSaving(true)
    try {
      if (editing.id) {
        await apiPut('/api/blog', data)
      } else {
        await apiPost('/api/blog', data)
      }
      setEditing(null)
      setMsg(status === PUBLIC_ESSAY_STATUS ? '随笔已发布 ✓' : '草稿已保存 ✓')
      setCurrentPage(1)
      load()
    } catch (e) {
      setMsg('保存失败，请检查文章链接是否重复。' + e.message)
    } finally {
      setSaving(false)
    }
  }

  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleDelete = (id) => {
    setDeleteTarget(id)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await apiDelete('/api/blog', deleteTarget)
      setMsg('已删除 ✓')
      load()
    } catch (e) {
      setMsg('删除失败: ' + e.message)
    }
    setDeleteTarget(null)
  }

  const handleTranslate = async (fromField, toField) => {
    const text = editing?.[fromField]
    if (!text) return
    const key = `${fromField}->${toField}`
    setTranslating(prev => ({ ...prev, [key]: true }))
    try {
      const from = fromField.endsWith('_zh') ? 'zh' : 'en'
      const to = fromField.endsWith('_zh') ? 'en' : 'zh'
      const translated = await apiTranslate(text, from, to)
      handleChange(toField, translated)
    } catch (e) {
      setMsg('翻译失败: ' + e.message)
    }
    setTranslating(prev => ({ ...prev, [key]: false }))
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !editing?.id) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('blogId', editing.id)
      const res = await fetch('/api/blog/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('admin_token')}` },
        body: formData,
      })
      const data = await res.json()
      if (data.url) {
        setMsg(`图片已上传: ${data.url}`)
      }
    } catch (e) {
      setMsg('上传失败: ' + e.message)
    }
    setUploading(false)
  }

  const statusLabel = (s) => s === PUBLIC_ESSAY_STATUS ? '已发布' : s === 'published' ? '旧博客 · 未公开' : '草稿'

  // 过滤和分页
  const filteredBlogs = blogs.filter(b => 
    !searchKeyword || 
    b.title_zh.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    b.title_en?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    b.slug?.toLowerCase().includes(searchKeyword.toLowerCase())
  )
  const totalPages = Math.ceil(filteredBlogs.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedBlogs = filteredBlogs.slice(startIndex, endIndex)

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.5rem', color: 'var(--fg)' }}>
          随笔管理
        </h1>
        {!editing && <button style={buttonStyle} onClick={() => { setEditing({ ...emptyBlog }); setMsg('') }}>
          + 写随笔
        </button>}
      </div>

      {msg && <p style={{ fontSize: '0.85rem', color: msg.includes('✓') ? '#38a169' : '#e53e3e', marginBottom: '16px' }}>{msg}</p>}

      {/* 搜索框 - 移动端显示 */}
      <div className="mobile-search" style={{ marginBottom: '16px', display: 'none' }}>
        <input
          type="text"
          placeholder="搜索随笔标题或链接…"
          value={searchKeyword}
          onChange={(e) => { setSearchKeyword(e.target.value); setCurrentPage(1) }}
          style={{
            ...inputStyle,
            width: '100%',
          }}
        />
      </div>

      {/* 文章列表 */}
      {!editing && (
        <div>
          <div style={{ display: 'grid', gap: '8px' }}>
            {paginatedBlogs.map(b => (
            <div key={b.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 16px', border: '1px solid var(--border)',
            }}>
              <div>
                <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--fg)' }}>{b.title_zh}</span>
                {b.pinned && (
                  <span style={{ marginLeft: '8px', fontSize: '0.7rem', color: '#d69e2e', padding: '2px 6px', border: '1px solid #d69e2e', borderRadius: '2px' }}>
                    置顶
                  </span>
                )}
                <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: 'var(--muted)', padding: '2px 6px', border: '1px solid var(--border)', borderRadius: '2px' }}>
                  {statusLabel(b.status)}
                </span>
                <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: 'var(--muted)' }}>/{b.slug}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={secondaryButtonStyle} onClick={() => handleEdit(b)}>编辑</button>
                <button style={secondaryButtonStyle} onClick={() => handleDelete(b.id)}>删除</button>
              </div>
            </div>
            ))}
            {paginatedBlogs.length === 0 && <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>还没有随笔</p>}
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
            {editing.id ? '编辑随笔' : '写随笔'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>
                标题（中文）
                <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['title_zh->title_en']}
                  onClick={() => handleTranslate('title_zh', 'title_en')}>
                  {translating['title_zh->title_en'] ? '...' : '译→'}
                </button>
              </label>
              <input style={inputStyle} aria-label="标题" value={editing.title_zh} onChange={e => handleChange('title_zh', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>
                Title (English)
                <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['title_en->title_zh']}
                  onClick={() => handleTranslate('title_en', 'title_zh')}>
                  {translating['title_en->title_zh'] ? '...' : '←译'}
                </button>
              </label>
              <input style={inputStyle} value={editing.title_en} onChange={e => handleChange('title_en', e.target.value)} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>
              正文（支持 Markdown）
              <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['content_zh->content_en']}
                onClick={() => handleTranslate('content_zh', 'content_en')}>
                {translating['content_zh->content_en'] ? '翻译中...' : '译→'}
              </button>
            </label>
            <textarea style={{ ...textareaStyle, minHeight: '280px', lineHeight: 1.8 }} aria-label="正文" value={editing.content_zh} onChange={e => handleChange('content_zh', e.target.value)} />
          </div>
          <details>
            <summary className="cursor-pointer text-sm text-[var(--muted)]">标签、摘要、英文正文与文章链接</summary>
            <div className="grid gap-3 mt-4">
              <div>
                <label style={labelStyle}>文章链接（可选）</label>
                <input style={inputStyle} placeholder="留空自动生成" value={editing.slug} onChange={e => handleChange('slug', e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>标签（中文，逗号分隔）</label>
                  <input
                    style={inputStyle}
                    value={editing.tags_zh}
                    onChange={e => handleChange('tags_zh', e.target.value)}
                    placeholder="工作总结，阶段回顾"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Tags (English, comma separated)</label>
                  <input
                    style={inputStyle}
                    value={editing.tags_en}
                    onChange={e => handleChange('tags_en', e.target.value)}
                    placeholder="Work, Reflections"
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>
                  摘要（中文）
                  <button type="button" style={translateButtonStyle} data-tooltip="将中文翻译为英文" disabled={translating['excerpt_zh->excerpt_en']}
                    onClick={() => handleTranslate('excerpt_zh', 'excerpt_en')}>
                    {translating['excerpt_zh->excerpt_en'] ? '...' : '译→'}
                  </button>
                </label>
                <textarea style={textareaStyle} value={editing.excerpt_zh} onChange={e => handleChange('excerpt_zh', e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>
                  Excerpt (English)
                  <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['excerpt_en->excerpt_zh']}
                    onClick={() => handleTranslate('excerpt_en', 'excerpt_zh')}>
                    {translating['excerpt_en->excerpt_zh'] ? '...' : '←译'}
                  </button>
                </label>
                <textarea style={textareaStyle} value={editing.excerpt_en} onChange={e => handleChange('excerpt_en', e.target.value)} />
              </div>

              <div>
                <label style={labelStyle}>
                  Content Markdown (English)
                  <button type="button" style={translateButtonStyle} data-tooltip="将英文翻译为中文" disabled={translating['content_en->content_zh']}
                    onClick={() => handleTranslate('content_en', 'content_zh')}>
                    {translating['content_en->content_zh'] ? '翻译中...' : '←译'}
                  </button>
                </label>
                <textarea style={{ ...textareaStyle, minHeight: '200px' }} value={editing.content_en} onChange={e => handleChange('content_en', e.target.value)} />
              </div>

            </div>
          </details>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--fg)' }}>
                <input
                  type="checkbox"
                  checked={editing.pinned || false}
                  onChange={e => handleChange('pinned', e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                置顶
              </label>
              {editing.id && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--fg)' }}>
                  <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} style={{ fontSize: '0.8rem' }} />
                </label>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={buttonStyle} disabled={saving} onClick={() => handleSave(PUBLIC_ESSAY_STATUS)}>
              {published ? '保存修改' : '发布随笔'}
            </button>
            <button style={secondaryButtonStyle} disabled={saving} onClick={() => handleSave('draft')}>
              {published ? '转为草稿' : '保存草稿'}
            </button>
            <button style={secondaryButtonStyle} onClick={() => { setEditing(null); setMsg('') }}>取消</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="确认删除"
        message="确定要删除这篇文章吗？删除后无法恢复。"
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
