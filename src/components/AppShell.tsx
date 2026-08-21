import { Bell, ChevronDown, ChevronRight, Clock3, FolderKanban, LayoutDashboard, LogOut, Menu, Moon, KeyRound, Plus, Search, Sparkles, Star, Sun, UserPlus, UserRound, UsersRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Avatar, Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import auroraMark from '@/assets/aurora-mark.png'

const links = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/notifications', label: 'Thông báo', icon: Bell },
  { to: '/profile', label: 'Hồ sơ', icon: UserRound },
]

const secondaryItems = [
  { label: 'Dự án gần đây', icon: Clock3 },
  { label: 'Đã đánh dấu', icon: Star },
]

export function AppShell() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [teamOpen, setTeamOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('aurora.theme') !== 'light')
  const unread = useQuery({ queryKey: ['notifications', 'unread-count'], queryFn: api.notifications.unreadCount, refetchInterval: 60_000 })
  const workspaceProjects = useQuery({ queryKey: ['projects'], queryFn: api.projects.list, staleTime: 60_000 })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('aurora.theme', dark ? 'dark' : 'light')
  }, [dark])

  const handleSignOut = async () => { setAccountOpen(false); await signOut(); navigate('/login') }
  const createProject = () => { setWorkspaceOpen(false); navigate('/', { state: { openCreate: true } }) }
  const openTeamPanel = () => {
    const target = workspaceProjects.data?.find((project) => project.status === 'ACTIVE') ?? workspaceProjects.data?.[0]
    setTeamOpen(false)
    setWorkspaceOpen(false)
    setMenuOpen(false)
    if (target) navigate(`/projects/${target.id}?tab=team`)
    else createProject()
  }

  return <div className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[15.75rem_minmax(0,1fr)]">
    <aside className={cn('aurora-sidebar fixed inset-y-0 left-0 z-40 flex w-[15.75rem] flex-col border-r px-3 py-3 transition-transform duration-200 lg:static lg:translate-x-0', menuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full')}>
      <div className="flex h-11 items-center justify-between px-1">
        <NavLink to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-white p-1 shadow-[0_5px_16px_-7px_var(--color-primary)]"><img src={auroraMark} alt="Aurora" className="size-full object-contain" /></span>
          <span className="text-[17px] font-bold tracking-tight text-foreground">Aurora</span>
          <span className="hidden rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground xl:block">Workspace</span>
        </NavLink>
        <Button className="lg:hidden" variant="ghost" size="sm" onClick={() => setMenuOpen(false)} aria-label="Đóng menu"><X className="size-4" /></Button>
      </div>

      <div className="mt-5 grid gap-1" aria-label="Điều hướng chính">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} end={end} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => cn('group flex min-h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors', isActive ? 'border border-primary/65 bg-primary/15 text-primary shadow-[0_0_0_2px_color-mix(in_srgb,var(--color-primary)_15%,transparent)]' : to === '/profile' ? 'border border-border bg-card/40 text-foreground hover:border-primary/55 hover:bg-primary/10 hover:text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
          <Icon className="size-[17px]" />
          <span>{label}</span>
          {to === '/notifications' && (unread.data?.count ?? 0) > 0 && <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">{Math.min(unread.data!.count, 99)}</span>}
        </NavLink>)}
      </div>

      <div className="mt-7">
        <div className="mb-2 px-2"><p className="text-[11px] font-bold uppercase tracking-[.14em] text-muted-foreground">Không gian</p></div>
        <div className="grid gap-0.5">{secondaryItems.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setMenuOpen(false); navigate(label === 'Đã đánh dấu' ? '/?view=starred' : '/') }} className="flex min-h-9 items-center gap-3 rounded-lg px-2.5 text-left text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"><Icon className="size-4" />{label}</button>)}<div className="relative mt-1 flex items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"><button onClick={openTeamPanel} className="flex min-h-9 min-w-0 flex-1 items-center gap-3 px-2.5 text-left text-sm"><UsersRound className="size-4 shrink-0" />Đội nhóm</button><button onClick={() => setTeamOpen((open) => !open)} className="mr-1 grid size-7 place-items-center rounded-md border border-transparent text-muted-foreground transition hover:border-primary/55 hover:bg-primary/10 hover:text-primary" aria-label="Mở menu đội nhóm" aria-expanded={teamOpen}><Plus className="size-4" /></button>{teamOpen && <div className="absolute left-[calc(100%+0.65rem)] top-0 z-50 w-56 rounded-xl border bg-card p-1.5 shadow-2xl"><button onClick={openTeamPanel} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-muted"><UserPlus className="size-4 text-primary" /><span><span className="block font-semibold">Mời thành viên</span><span className="block text-[11px] text-muted-foreground">Vào project đang chạy</span></span></button><button onClick={createProject} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-muted"><FolderKanban className="size-4 text-accent" /><span><span className="block font-semibold">Tạo project</span><span className="block text-[11px] text-muted-foreground">Bắt đầu không gian mới</span></span></button></div>}</div></div>
      </div>

      <div className="relative mt-6">
        <button onClick={() => setWorkspaceOpen((open) => !open)} className="flex w-full items-center gap-3 rounded-lg border border-dashed border-primary/25 bg-primary/[.045] px-3 py-3 text-left transition hover:border-primary/50 hover:bg-primary/[.08]" aria-expanded={workspaceOpen} aria-label="Mở danh sách project">
          <span className="grid size-7 place-items-center rounded-md bg-accent/15 text-accent"><Sparkles className="size-3.5" /></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">My workspace</span><span className="block text-[11px] text-muted-foreground">{workspaceProjects.data?.length ?? 0} project của bạn</span></span>
          <ChevronDown className={cn('size-3.5 text-muted-foreground transition-transform', workspaceOpen && 'rotate-180')} />
        </button>
        {workspaceOpen && <div className="absolute left-0 top-[calc(100%+0.55rem)] z-50 w-full overflow-hidden rounded-xl border bg-card p-1.5 shadow-2xl"><div className="flex items-center justify-between px-2.5 py-2"><span className="text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">Project của bạn</span><span className="text-[11px] text-muted-foreground">{workspaceProjects.data?.length ?? 0}</span></div><div className="max-h-56 overflow-y-auto">{workspaceProjects.isPending ? <p className="px-2.5 py-3 text-xs text-muted-foreground">Đang tải project…</p> : workspaceProjects.data?.length ? workspaceProjects.data.map((project) => <button key={project.id} onClick={() => { setWorkspaceOpen(false); setMenuOpen(false); navigate(`/projects/${project.id}`) }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-muted"><span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary/12 text-primary"><FolderKanban className="size-3.5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{project.name}</span><span className="block text-[11px] text-muted-foreground">{project.status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã hoàn thành'}</span></span></button>) : <p className="px-2.5 py-3 text-xs text-muted-foreground">Chưa có project nào.</p>}</div><div className="mt-1 border-t pt-1"><button onClick={createProject} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-primary transition hover:bg-primary/10"><Plus className="size-3.5" />Tạo project mới</button></div></div>}
      </div>


    </aside>

    {menuOpen && <button className="fixed inset-0 z-30 bg-black/55 backdrop-blur-[1px] lg:hidden" aria-label="Đóng menu" onClick={() => setMenuOpen(false)} />}

    <main className="min-w-0">
      <header className="aurora-topbar sticky top-0 z-20 flex h-16 items-center gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-7">
        <Button variant="ghost" size="sm" className="size-9 shrink-0 p-0 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Mở menu"><Menu className="size-5" /></Button>

        <div className="relative hidden min-w-0 max-w-3xl flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); setSearchOpen(true) }} onFocus={() => searchQuery && setSearchOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false) }} className="h-9 w-full rounded-lg border bg-card/70 pl-9 pr-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Tìm project..." aria-label="Tìm project" />
          {searchOpen && searchQuery.trim() && <div className="absolute left-0 right-0 top-[calc(100%+0.45rem)] z-50 overflow-hidden rounded-xl border bg-card p-1.5 shadow-2xl">{workspaceProjects.data?.filter((project) => (project.name + ' ' + (project.description ?? '')).toLocaleLowerCase().includes(searchQuery.trim().toLocaleLowerCase())).slice(0, 8).map((project) => <button key={project.id} onClick={() => { setSearchOpen(false); setSearchQuery(''); navigate('/projects/' + project.id) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-muted"><span className="grid size-7 place-items-center rounded-md bg-primary/10 text-primary"><FolderKanban className="size-3.5" /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold">{project.name}</span><span className="block truncate text-xs text-muted-foreground">{project.description || 'Project'}</span></span></button>) || <p className="px-3 py-3 text-sm text-muted-foreground">Không tìm thấy project phù hợp.</p>}</div>}
        </div>        <Button size="sm" className="ml-auto h-9 min-h-9 shrink-0 rounded-lg px-3 sm:px-4" onClick={createProject}><Plus className="size-4" /><span className="hidden sm:inline">Tạo mới</span></Button>
        <NavLink to="/notifications" className="relative grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground" aria-label="Thông báo"><Bell className="size-[18px]" />{(unread.data?.count ?? 0) > 0 && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent ring-2 ring-background" />}</NavLink>

        <div className="relative shrink-0"><button onClick={() => setAccountOpen((open) => !open)} className="rounded-full" aria-label="Mở menu tài khoản" aria-expanded={accountOpen}><Avatar name={profile!.fullName} src={profile!.avatarUrl} className="size-8 ring-2 ring-border transition hover:ring-primary" /></button>{accountOpen && <div className="absolute right-0 top-[calc(100%+0.55rem)] z-50 w-80 overflow-hidden rounded-xl border bg-card shadow-2xl"><div className="m-2 flex items-center gap-3 rounded-lg bg-muted/70 p-3"><Avatar name={profile!.fullName} src={profile!.avatarUrl} className="size-14 text-base" /><div className="min-w-0"><p className="truncate font-bold">{profile!.fullName}</p><p className="truncate text-sm text-muted-foreground">{profile!.email}</p></div></div><div className="border-y py-1.5"><NavLink to="/profile" onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-muted"><UserRound className="size-4.5" />Hồ sơ</NavLink><NavLink to="/account-settings" onClick={() => setAccountOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-muted"><KeyRound className="size-4.5" />Cài đặt tài khoản</NavLink><button onClick={() => setDark((value) => !value)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-muted"><Moon className="size-4.5" /><span className="flex-1">Giao diện</span><span className="text-xs text-muted-foreground">{dark ? 'Tối' : 'Sáng'}</span><ChevronRight className="size-4 text-muted-foreground" /></button></div><div className="py-1.5"><button onClick={() => void handleSignOut()} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-muted"><UsersRound className="size-4.5" />Chuyển đổi tài khoản</button><button onClick={() => void handleSignOut()} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-muted"><LogOut className="size-4.5" />Đăng xuất</button></div></div>}</div>
      </header>
      <div className="aurora-grid pointer-events-none fixed inset-x-[15.75rem] top-16 z-0 hidden h-48 lg:block" />
      <div className="relative z-10 mx-auto w-full max-w-[1800px] px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7"><Outlet /></div>
    </main>
  </div>
}
