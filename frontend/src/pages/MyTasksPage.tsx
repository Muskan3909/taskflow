import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProjects, getProject } from '../api/client'
import { useAuthStore } from '../store/auth'
import { Task, Project } from '../types'
import s from './MyTasksPage.module.css'

const PRIORITY_META = {
  high:   { bg: '#2a0a12', color: '#fb7185' },
  medium: { bg: '#2a1a04', color: '#fbbf24' },
  low:    { bg: '#0d2818', color: '#4ade80' },
}
const STATUS_META = {
  todo:        { label: 'to do',       bg: '#1e2f42', color: '#7a90a8' },
  in_progress: { label: 'in progress', bg: '#132f4c', color: '#82c4ff' },
  done:        { label: 'done',        bg: '#0d2818', color: '#4ade80' },
}

export default function MyTasksPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: getProjects,
  })

  // Fetch all project details to get tasks
  const { data: allProjectDetails = [] } = useQuery({
    queryKey: ['all-projects-detail'],
    queryFn: async () => {
      const results = await Promise.all(projects.map((p: Project) => getProject(p.id)))
      return results
    },
    enabled: projects.length > 0,
  })

  const myTasks: Array<Task & { projectName: string; projectId: string }> = []
  allProjectDetails.forEach((proj: any) => {
    ;(proj.tasks || []).forEach((t: Task) => {
      if (t.assignee_id === user?.id) {
        myTasks.push({ ...t, projectName: proj.name, projectId: proj.id })
      }
    })
  })

  const active = myTasks.filter(t => t.status !== 'done')
  const done   = myTasks.filter(t => t.status === 'done')

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>My tasks</h1>
        <div className={s.sub}>{myTasks.length} total · {active.length} active</div>
      </div>

      {myTasks.length === 0 ? (
        <div className={s.empty}>
          <div className={s.emptyIcon}>
            <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm3.5 6.5l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L7 8.94l3.47-3.47a.75.75 0 011.06 1.06z"/>
            </svg>
          </div>
          <div className={s.emptyTitle}>No tasks assigned to you</div>
          <div className={s.emptySub}>Tasks assigned to you will appear here</div>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div className={s.section}>
              <div className={s.sectionLabel}>Active ({active.length})</div>
              {active.map(t => <TaskRow key={t.id} task={t} onNavigate={() => navigate(`/projects/${t.projectId}`)} />)}
            </div>
          )}
          {done.length > 0 && (
            <div className={s.section}>
              <div className={s.sectionLabel}>Completed ({done.length})</div>
              {done.map(t => <TaskRow key={t.id} task={t} onNavigate={() => navigate(`/projects/${t.projectId}`)} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function TaskRow({ task, onNavigate }: { task: any; onNavigate: () => void }) {
  const pm = PRIORITY_META[task.priority as keyof typeof PRIORITY_META]
  const sm = STATUS_META[task.status as keyof typeof STATUS_META]

  return (
    <div className={s.row} onClick={onNavigate}>
      <div className={s.rowLeft}>
        <div className={s.projLabel}>
          <div className={s.projDot} />
          {task.projectName}
        </div>
        <div className={s.rowTitle}>{task.title}</div>
      </div>
      <div className={s.rowRight}>
        <span className={s.pill} style={{ background: pm.bg, color: pm.color }}>{task.priority}</span>
        <span className={s.pill} style={{ background: sm.bg, color: sm.color }}>{sm.label}</span>
        {task.due_date && <span className={s.due}>{task.due_date}</span>}
      </div>
    </div>
  )
}
