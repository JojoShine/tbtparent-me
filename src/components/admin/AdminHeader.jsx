import Link from 'next/link'
import { ArrowUpRight, LogOut } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import ThemeToggle from '@/components/ui/ThemeToggle'
import './admin.css'

export default function AdminHeader({ onLogout }) {
  return <header className="admin-header">
    <Logo />
    <span className="admin-brand">管理后台</span>
    <ThemeToggle />
    <Link href="/">返回前台 <ArrowUpRight size={16} /></Link>
    {onLogout && <button onClick={onLogout} aria-label="退出登录">
      <LogOut size={16} /><span>退出登录</span>
    </button>}
  </header>
}
