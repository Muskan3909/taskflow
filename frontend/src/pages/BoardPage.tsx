import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProject, getUsers, createTask, updateTask, deleteTask } from '../api/client'
import { Task, User } from '../types'
import Modal from '../components/ui/Modal'
import s from './BoardPage.module.css'

const COLS = [
  { key: 'todo',        label: 'To do',       dot: '#445c72' },
  { key: 'in_progress', label: 'In progress',  dot: '#3b9eff' },
  { key: 'done',        label: 'Done',         dot: '#22c55e' },
] as const

const PRIORITY_META = {
  high:   { label: 'high',   bg: '#2a0a12', color: '#fb7185' },
  medium: { label: 'medium', bg: '#2a1a04', color: '#fbbf24' },
  low:    { label: 'low',    bg: '#0d2818', color: '#4ade80' },
}

const STATUS_META = {
  todo:        { label: 'to do',       bg: '#1e2f42', color: '#7a90a8' },
  in_progress: { label: 'in progress', bg: '#132f4c', color: '#82c4ff' },
  done:        { label: 'done',        bg: '#0d2818', color: '#4ade80' },
}

const AV_COLORS = ['#3b9eff','#a78bfa','#22c55e','#f59e0b','#f43f5e']

interface TaskForm {
  id?: string
  title: string
  description: string
  status: string
  priority: string
  assignee_id: string
  due_date: string
}

const EMPTY_FORM: TaskForm = {
  title: '', description: '', status: 'todo',
  priority: 'medium', assignee_id: '', due_date: '',
}

export default function BoardPage() {
  const { id: projectId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [statusFilter, setStatusFilter]   = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [showModal, setShowModal]         = useState(false)
  const [taskForm, setTaskForm]           = useState<TaskForm>(EMPTY_FORM)
  const [formError, setFormError]         = useState('')

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId!),
    enabled: !!projectId,
  })

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: getUsers,
  })

  const createMut = useMutation({
    mutationFn: (data: any) => createTask(projectId!, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', projectId] }); closeModal() },
    onError: (e: any) => setFormError(e.response?.data?.error || 'Failed to create task'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTask(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', projectId] }); closeModal() },
    onError: (e: any) => setFormError(e.response?.data?.error || 'Failed to update task'),
  })

  const deleteMut = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['project', projectId] }),
  })

  // Optimistic status change on pill click
  const quickStatusChange = (task: Task, newStatus: string) => {
    updateMut.mutate({ id: task.id, data: { status: newStatus } })
  }

  function openNewTask(defaultStatus = 'todo') {
    setTaskForm({ ...EMPTY_FORM, status: defaultStatus })
    setFormError('')
    setShowModal(true)
  }

  function openEditTask(task: Task) {
    setTaskForm({
      id: task.id,
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      assignee_id: task.assignee_id || '',
      due_date: task.due_date || '',
    })
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setTaskForm(EMPTY_FORM)
    setFormError('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!taskForm.title.trim()) { setFormError('Title is required'); return }
    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description || undefined,
      status: taskForm.status,
      priority: taskForm.priority,
      assignee_id: taskForm.assignee_id || undefined,
      due_date: taskForm.due_date || undefined,
    }
    if (taskForm.id) {
      updateMut.mutate({ id: taskForm.id, data: payload })
    } else {
      createMut.mutate(payload)
    }
  }

  function handleDelete() {
    if (!taskForm.id) return
    if (!window.confirm('Delete this task?')) return
    deleteMut.mutate(taskForm.id)
    closeModal()
  }

  const allTasks: Task[] = project?.tasks || []

  const filteredTasks = allTasks.filter(t => {
    if (statusFilter   && t.status   !== statusFilter)   return false
    if (priorityFilter && t.priority !== priorityFilter) return false
    return true
  })

  const stats = {
    todo:        allTasks.filter(t => t.status === 'todo').length,
    in_progress: allTasks.filter(t => t.status === 'in_progress').length,
    done:        allTasks.filter(t => t.status === 'done').length,
  }

  const userColorMap = Object.fromEntries(users.map((u, i) => [u.id, AV_COLORS[i % AV_COLORS.length]]))

  if (isLoading) return <div className={s.loading}>Loading board…</div>
  if (!project)  return <div className={s.loading}>Project not found.</div>

  return (
    <div className={s.page}>
      {/* TOPBAR */}
      <div className={s.topbar}>
        <button className={s.backBtn} onClick={() => navigate('/projects')}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M9.78 12.78a.75.75 0 01-1.06 0L4.47 8.53a.75.75 0 010-1.06l4.25-4.25a.75.75 0 011.06 1.06L6.06 8l3.72 3.72a.75.75 0 010 1.06z"/>
          </svg>
          All projects
        </button>
        <div className={s.sep} />
        <div className={s.projTitle}>{project.name}</div>
        <div className={s.chip}>{allTasks.length} task{allTasks.length !== 1 ? 's' : ''}</div>

        <div className={s.filters}>
          <select className={s.filt} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <select className={s.filt} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button className={s.addBtn} onClick={() => openNewTask()}>+ Add task</button>
        </div>
      </div>

      {/* STATS */}
      <div className={s.statsRow}>
        <div className={s.stat}><div className={s.statNum}>{stats.todo}</div><div className={s.statLbl}>To do</div></div>
        <div className={s.stat}><div className={s.statNum} style={{ color: '#3b9eff' }}>{stats.in_progress}</div><div className={s.statLbl}>In progress</div></div>
        <div className={s.stat}><div className={s.statNum} style={{ color: '#22c55e' }}>{stats.done}</div><div className={s.statLbl}>Done</div></div>
      </div>

      {/* BOARD */}
      <div className={s.board}>
        {COLS.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.key)
          return (
            <div key={col.key} className={s.col}>
              <div className={s.colHead}>
                <div className={s.colLabel}>
                  <div className={s.colDot} style={{ background: col.dot }} />
                  {col.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={s.colCnt}>{colTasks.length}</span>
                  <button className={s.colAdd} onClick={() => openNewTask(col.key)}>+</button>
                </div>
              </div>
              <div className={s.colBody}>
                {colTasks.length === 0
                  ? <div className={s.emptyCol}>No tasks here</div>
                  : colTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      userColorMap={userColorMap}
                      onEdit={() => openEditTask(task)}
                      onStatusChange={(s) => quickStatusChange(task, s)}
                    />
                  ))
                }
              </div>
            </div>
          )
        })}
      </div>

      {/* TASK MODAL */}
      <Modal open={showModal} onClose={closeModal} title={taskForm.id ? 'Edit task' : 'New task'}>
        <form onSubmit={handleSubmit}>
          <div className={s.mField}>
            <label className={s.mLabel}>Title</label>
            <input className={s.mInput} placeholder="What needs to be done?" autoFocus
              value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div className={s.mField}>
            <label className={s.mLabel}>Description</label>
            <input className={s.mInput} placeholder="Optional details"
              value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className={s.mRow}>
            <div className={s.mField}>
              <label className={s.mLabel}>Status</label>
              <select className={s.mSelect} value={taskForm.status}
                onChange={e => setTaskForm(f => ({ ...f, status: e.target.value }))}>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className={s.mField}>
              <label className={s.mLabel}>Priority</label>
              <select className={s.mSelect} value={taskForm.priority}
                onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className={s.mRow}>
            <div className={s.mField}>
              <label className={s.mLabel}>Assignee</label>
              <select className={s.mSelect} value={taskForm.assignee_id}
                onChange={e => setTaskForm(f => ({ ...f, assignee_id: e.target.value }))}>
                <option value="">Unassigned</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className={s.mField}>
              <label className={s.mLabel}>Due date</label>
              <input className={s.mInput} type="date"
                value={taskForm.due_date} onChange={e => setTaskForm(f => ({ ...f, due_date: e.target.value }))} />
            </div>
          </div>

          {/* Assignee preview */}
          {taskForm.assignee_id && (
            <div className={s.assigneePreview}>
              <div className={s.assigneeAv}
                style={{ background: userColorMap[taskForm.assignee_id] || '#3b9eff' }}>
                {users.find(u => u.id === taskForm.assignee_id)?.name.slice(0, 2).toUpperCase()}
              </div>
              <span>{users.find(u => u.id === taskForm.assignee_id)?.name}</span>
            </div>
          )}

          {formError && <div className={s.mError}>{formError}</div>}

          <div className={s.mActions}>
            {taskForm.id && (
              <button type="button" className={s.mDelete} onClick={handleDelete}>Delete</button>
            )}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button type="button" className={s.mCancel} onClick={closeModal}>Cancel</button>
              <button type="submit" className={s.mSave}
                disabled={createMut.isPending || updateMut.isPending}>
                {createMut.isPending || updateMut.isPending ? 'Saving…' : 'Save task'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function TaskCard({ task, userColorMap, onEdit, onStatusChange }: {
  task: Task
  userColorMap: Record<string, string>
  onEdit: () => void
  onStatusChange: (s: string) => void
}) {
  const pm = PRIORITY_META[task.priority]
  const NEXT_STATUS: Record<string, string> = {
    todo: 'in_progress', in_progress: 'done', done: 'todo'
  }

  return (
    <div className={s.taskCard} style={{ borderLeftColor: pm.color }} onClick={onEdit}>
      <div className={s.taskTitle}>{task.title}</div>
      <div className={s.taskRow}>
        <span className={s.pill} style={{ background: pm.bg, color: pm.color }}>{pm.label}</span>
        <span
          className={`${s.pill} ${s.statusPill}`}
          style={{ background: STATUS_META[task.status].bg, color: STATUS_META[task.status].color }}
          onClick={e => { e.stopPropagation(); onStatusChange(NEXT_STATUS[task.status]) }}
          title="Click to advance status"
        >
          {STATUS_META[task.status].label}
        </span>
{task.due_date && (() => {
  const due = new Date(task.due_date)
  const isOverdue = due < new Date() && task.status !== 'done'
  return (
    <span className={s.due} style={{ color: isOverdue ? '#fb7185' : undefined }}>
      {due.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
    </span>
  )
})()}      </div>
      {task.assignee && (
        <div className={s.assigneeRow}>
          <div className={s.taskAv} style={{ background: userColorMap[task.assignee.id] || '#3b9eff' }}>
            {task.assignee.name.slice(0, 2).toUpperCase()}
          </div>
          <span className={s.assigneeName}>{task.assignee.name}</span>
        </div>
      )}
    </div>
  )
}
