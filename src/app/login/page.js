'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AdminHeader from '@/components/admin/AdminHeader'
import Artwork from '@/components/inn/Artwork'
import { inputStyle } from '@/lib/admin-utils'

export default function AdminLogin() {
  const router = useRouter()
  const [secret, setSecret] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!secret.trim()) {
      setError('请输入密钥')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: secret.trim() }),
      })
      if (!res.ok) {
        setError('密钥错误，请重试')
        setLoading(false)
        return
      }
      const data = await res.json()
      localStorage.setItem('admin_token', data.token)
      const next = new URLSearchParams(window.location.search).get('next')
      router.replace(next === 'inquiries' ? '/admin/inquiries' : '/admin/home')
    } catch {
      setError('网络错误，请重试')
      setLoading(false)
    }
  }

  return (
    <div className="inn-admin">
      <AdminHeader />
      <main className="admin-login">
        <form onSubmit={handleLogin}>
          <h1>登录后台</h1>
          <label htmlFor="secret">管理员密钥</label>
          <input
            id="secret"
            type="password"
            autoComplete="current-password"
            value={secret}
            onChange={(e) => { setSecret(e.target.value); setError('') }}
            placeholder="请输入密钥"
            style={inputStyle}
          />
          {error && <p role="alert">{error}</p>}
          <button className="inn-cta" type="submit" disabled={loading}>
            {loading ? '验证中…' : '登录'}
          </button>
        </form>
        <div className="inn-illustration"><Artwork name="desk" /></div>
      </main>
    </div>
  )
}
