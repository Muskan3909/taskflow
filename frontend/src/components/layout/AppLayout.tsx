import { Outlet, useNavigate, useLocation, useParams } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'
import { useQuery } from '@tanstack/react-query'
import { getProjects } from '../../api/client'
import s from './AppLayout.module.css'

const PROJ_COLORS = ['#3b9eff','#a78bfa','#22c55e','#f59e0b']

export default function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, clearAuth } = useAuthStore()
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: getProjects })

  const isProjects = location.pathname === '/projects'
  const isMyTasks  = location.pathname === '/my-tasks'
  const isBoardPath = location.pathname.startsWith('/projects/') && location.pathname !== '/projects'

  const initials = user?.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U'

  function logout() { clearAuth(); navigate('/login') }

  const myTaskCount = 0 // updated by query in MyTasksPage

  return (
    <div className={s.shell}>
      {/* TOP NAV */}
      <nav className={s.topnav}>
        <div className={s.logo}>
          <div className={s.logoIcon}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="#fff">
              <path d="M2 2h5v5H2zm7 0h5v5H9zM2 9h5v5H2zm7 2h2v2H9zm3 0h2v2h-2zm0-3h2v2h-2zm-3 0h2v2H9z"/>
            </svg>
          </div>
          <span className={s.logoName}>TaskFlow</span>
        </div>
        <div className={s.vsep} />
        <Breadcrumb />
        <div className={s.navRight}>
          <div className={s.avatar} title={user?.name}>{initials}</div>
          <button className={s.signout} onClick={logout}>Sign out</button>
        </div>
      </nav>

      <div className={s.body}>
        {/* ICON RAIL */}
        <div className={s.rail}>
          <Tooltip label="All projects">
            <button
              className={`${s.ri} ${isProjects ? s.riOn : ''}`}
              onClick={() => navigate('/projects')}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z"/>
              </svg>
            </button>
          </Tooltip>
          <Tooltip label="My tasks">
            <button
              className={`${s.ri} ${isMyTasks ? s.riOn : ''}`}
              onClick={() => navigate('/my-tasks')}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm3.5 6.5l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L7 8.94l3.47-3.47a.75.75 0 011.06 1.06z"/>
              </svg>
            </button>
          </Tooltip>
          <div className={s.rdiv} />
          <Tooltip label="New project">
            <button className={s.ri} onClick={() => navigate('/projects')}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 2a.75.75 0 01.75.75v4.5h4.5a.75.75 0 010 1.5h-4.5v4.5a.75.75 0 01-1.5 0v-4.5h-4.5a.75.75 0 010-1.5h4.5v-4.5A.75.75 0 018 2z"/>
              </svg>
            </button>
          </Tooltip>
        </div>

        {/* CONTEXT PANEL */}
        <div className={s.cpanel}>
          <div className={s.cpInner}>
            <div className={s.cpSec}>Workspace</div>
            <button className={`${s.cpItem} ${isProjects ? s.cpOn : ''}`} onClick={() => navigate('/projects')}>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
                <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z"/>
              </svg>
              All projects
            </button>
            <button className={`${s.cpItem} ${isMyTasks ? s.cpOn : ''}`} onClick={() => navigate('/my-tasks')}>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm3.5 6.5l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L7 8.94l3.47-3.47a.75.75 0 011.06 1.06z"/>
              </svg>
              My tasks
            </button>

            <div className={s.cpSec} style={{ marginTop: 14 }}>Projects</div>
            {projects.map((p: any, i: number) => (
              <button
                key={p.id}
                className={`${s.cpItem} ${location.pathname === `/projects/${p.id}` ? s.cpOn : ''}`}
                onClick={() => navigate(`/projects/${p.id}`)}
              >
                <div className={s.cpDot} style={{ background: PROJ_COLORS[i % 4] }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
              </button>
            ))}

            <button className={s.cpNew} onClick={() => navigate('/projects')}>+ New project</button>

            {isBoardPath && (
              <>
                <div className={s.cpDiv} />
                <div className={s.cpSec}>Views</div>
                <button className={`${s.cpViewItem} ${s.cpViewOn}`}>
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z"/>
                  </svg>
                  Board
                </button>
              </>
            )}
          </div>
        </div>

        {/* MAIN CONTENT */}
        <main className={s.main}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function Breadcrumb() {
  const location = useLocation()
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: getProjects })
  const parts = location.pathname.split('/').filter(Boolean)

  if (parts[0] === 'projects' && parts[1]) {
    const proj = (projects as any[]).find((p: any) => p.id === parts[1])
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink3)' }}>
        <span>Projects</span>
        <span style={{ color: 'var(--ink4)' }}>›</span>
        <span style={{ color: 'var(--ink2)' }}>{proj?.name || '…'}</span>
      </div>
    )
  }
  const labels: Record<string, string> = { projects: 'Projects', 'my-tasks': 'My tasks' }
  return <span style={{ fontSize: 12, color: 'var(--ink2)' }}>{labels[parts[0]] || 'TaskFlow'}</span>
}

function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ position: 'relative' }} className="tooltip-wrap">
      {children}
      <div style={{
        position: 'absolute', left: 46, top: '50%', transform: 'translateY(-50%)',
        background: 'var(--n4)', color: 'var(--ink)', fontSize: 11,
        padding: '4px 9px', borderRadius: 6, whiteSpace: 'nowrap',
        border: '0.5px solid var(--b3)', pointerEvents: 'none',
        opacity: 0, transition: 'opacity 0.15s', zIndex: 50,
      }} className="tooltip-label">{label}</div>
    </div>
  )
}
