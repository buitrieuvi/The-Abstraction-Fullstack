import type * as React from 'react'
import { NavLink } from 'react-router'
import { FiLogOut } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type NavItem = { to: string; label: string; icon: React.ComponentType }

export function AppShell({ items, onSignOut, children }: { items: NavItem[]; onSignOut: () => void; children: React.ReactNode }) {
  const links = (className: string) => items.map(({ to, label, icon: Icon }) =>
    <NavLink key={to} to={to} end className={({ isActive }) => cn(className, isActive && 'bg-accent font-bold text-primary')}><Icon/><span>{label}</span></NavLink>)
  return <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
    <aside className="sticky top-0 hidden h-dvh flex-col gap-1 border-r bg-white p-4 md:flex">
      <strong className="mb-4 text-xl text-primary">Chợ mở</strong>
      <nav className="grid gap-1">{links('flex items-center gap-3 rounded-lg px-3 py-2')}</nav>
      <Button variant="ghost" className="mt-auto justify-start" onClick={onSignOut}><FiLogOut/>Đăng xuất</Button>
    </aside>
    <div className="min-w-0">
      <header className="flex items-center justify-between border-b bg-white px-4 py-2 md:hidden"><strong className="text-primary">Chợ mở</strong><Button variant="ghost" size="icon-lg" aria-label="Đăng xuất" onClick={onSignOut}><FiLogOut/></Button></header>
      <main className="mx-auto max-w-6xl p-4 pb-24 md:p-8">{children}</main>
    </div>
    <nav className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden">{links('flex flex-col items-center gap-0.5 py-2 text-xs')}</nav>
  </div>
}
