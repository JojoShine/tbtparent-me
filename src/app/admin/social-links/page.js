'use client'

import { useState, useEffect } from 'react'
import { apiGet, apiPost, apiPut, apiDelete, inputStyle, buttonStyle, secondaryButtonStyle, labelStyle } from '@/lib/admin-utils'
import AdminSelect from '@/components/admin/AdminSelect'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

const emptyLink = {
  name: '', url: '', icon: 'mail', sortOrder: 0,
}

const iconOptions = [
  { value: 'mail', label: '邮箱' },
  { value: 'wechat', label: '微信' },
]

export default function AdminSocialLinks() {
  const [links, setLinks] = useState([])
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')

  const load = () => apiGet('/api/social-links').then(setLinks).catch(console.error)
  useEffect(() => { load() }, [])

  const handleChange = (field, value) => {
    setEditing(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    try {
      if (editing.id) {
        await apiPut('/api/social-links', editing)
      } else {
        await apiPost('/api/social-links', editing)
      }
      setEditing(null)
      setMsg('保存成功 ✓')
      load()
    } catch (e) {
      setMsg('保存失败: ' + e.message)
    }
  }

  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleDelete = (id) => {
    setDeleteTarget(id)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await apiDelete('/api/social-links', deleteTarget)
      setMsg('已删除 ✓')
      load()
    } catch (e) {
      setMsg('删除失败: ' + e.message)
    }
    setDeleteTarget(null)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.5rem', color: 'var(--fg)' }}>
          社交链接
        </h1>
        <button style={buttonStyle} onClick={() => setEditing({ ...emptyLink })}>
          + 新增链接
        </button>
      </div>

      {msg && <p style={{ fontSize: '0.85rem', color: msg.includes('✓') ? '#38a169' : '#e53e3e', marginBottom: '16px' }}>{msg}</p>}

      {/* 列表 */}
      {!editing && (
        <div style={{ display: 'grid', gap: '8px' }}>
          {links.map(l => (
            <div key={l.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 16px', border: '1px solid var(--border)',
            }}>
              <div>
                <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--fg)' }}>{l.name}</span>
                <span style={{ marginLeft: '12px', fontSize: '0.8rem', color: 'var(--muted)' }}>{l.icon}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={secondaryButtonStyle} onClick={() => setEditing(l)}>编辑</button>
                <button style={secondaryButtonStyle} onClick={() => handleDelete(l.id)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 编辑表单 */}
      {editing && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <h2 style={{ fontFamily: 'monospace', fontSize: '1rem', color: 'var(--fg)' }}>
            {editing.id ? '编辑链接' : '新增链接'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>显示名称</label>
              <input style={inputStyle} value={editing.name} onChange={e => handleChange('name', e.target.value)} placeholder="如: tbtparent@163.com" />
            </div>
            <div>
              <label style={labelStyle}>链接地址</label>
              <input style={inputStyle} value={editing.url} onChange={e => handleChange('url', e.target.value)} placeholder="mailto:xxx 或 #" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <AdminSelect
                id="social-link-icon"
                label="图标类型"
                options={iconOptions}
                value={editing.icon}
                onValueChange={value => handleChange('icon', value)}
              />
            </div>
            <div>
              <label style={labelStyle}>排序</label>
              <input style={inputStyle} type="number" value={editing.sortOrder} onChange={e => handleChange('sortOrder', parseInt(e.target.value))} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={buttonStyle} onClick={handleSave}>保存</button>
            <button style={secondaryButtonStyle} onClick={() => { setEditing(null); setMsg('') }}>取消</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="确认删除"
        message="确定要删除这个链接吗？删除后无法恢复。"
      />
    </div>
  )
}
