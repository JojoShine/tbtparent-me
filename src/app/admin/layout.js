'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { House, ChartColumn, Mail, LayoutGrid, BookOpen, Feather } from 'lucide-react'
import AdminHeader from '@/components/admin/AdminHeader'

const navItems = [
  { label: '首页', path: '/admin/home', icon: House },
  { label: '访问统计', path: '/admin/traffic', icon: ChartColumn },
  { label: '项目留言', path: '/admin/inquiries', icon: Mail },
  { label: '作品', path: '/admin/projects', icon: LayoutGrid },
  { label: '书影', path: '/admin/archive', icon: BookOpen },
  { label: '随笔', path: '/admin/blog', icon: Feather },
]

export default function AdminLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [token, setToken] = useState(null)

  useEffect(() => {
    const loginPath = window.location.pathname === '/admin/inquiries' ? '/login?next=inquiries' : '/login'
    const saved = localStorage.getItem('admin_token')
    if (!saved) {
      router.replace(loginPath)
      return
    }

    fetch('/api/auth', {
      headers: { Authorization: `Bearer ${saved}` },
    }).then((response) => {
      if (!response.ok) throw new Error('Unauthorized')
      setToken(saved)
    }).catch(() => {
      localStorage.removeItem('admin_token')
      router.replace(loginPath)
    })
  }, [router])

  if (!token) return null

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    router.push('/login')
  }

  return (
    <div className="inn-admin">
      <AdminHeader onLogout={handleLogout} />
      <div className="admin-body">
        <nav aria-label="后台导航" className="admin-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <Link key={path} href={path}
              aria-current={pathname === path || pathname.startsWith(path + '/') ? 'page' : undefined}>
              <Icon size={18} />{label}
            </Link>
          ))}
        </nav>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  )
}
