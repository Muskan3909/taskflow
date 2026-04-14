import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProjects, createProject } from '../api/client'
import { Project } from '../types'
import Modal from '../components/ui/Modal'
import s from './ProjectsPage.module.css'

const COLORS = ['#3b9eff','#a78bfa','#22c55e','#f59e0b']
const ICONS_BG = ['#132f4c','#1a1035','#0d2818','#2a1a04']

export default function ProjectsPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')

  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: getProjects,
  })

  const mutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] })
      setShowModal(false)
      setForm({ name: '', description: '' })
    },
    onError: (err: any) => {
      setError(err.response?.data?.error || 'Failed to create project')
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Project name is required'); return }
    setError('')
    mutation.mutate({ name: form.name.trim(), description: form.description || undefined })
  }

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Projects</h1>
          <div className={s.sub}>{projects.length} project{projects.length !== 1 ? 's' : ''}</div>
        </div>
        <button className={s.newBtn} onClick={() => setShowModal(true)}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 2a.75.75 0 01.75.75v4.5h4.5a.75.75 0 010 1.5h-4.5v4.5a.75.75 0 01-1.5 0v-4.5h-4.5a.75.75 0 010-1.5h4.5v-4.5A.75.75 0 018 2z"/>
          </svg>
          New project
        </button>
      </div>

      {isLoading ? (
        <div className={s.loading}>Loading projects…</div>
      ) : projects.length === 0 ? (
        <div className={s.empty}>
          <div className={s.emptyIcon}>
            <svg width="24" height="24" viewBox="0 0 16 16" fill="currentColor">
              <path d="M1 2.5A1.5 1.5 0 012.5 1h3A1.5 1.5 0 017 2.5v3A1.5 1.5 0 015.5 7h-3A1.5 1.5 0 011 5.5v-3zm8 0A1.5 1.5 0 0110.5 1h3A1.5 1.5 0 0115 2.5v3A1.5 1.5 0 0113.5 7h-3A1.5 1.5 0 019 5.5v-3zm-8 8A1.5 1.5 0 012.5 9h3A1.5 1.5 0 017 10.5v3A1.5 1.5 0 015.5 15h-3A1.5 1.5 0 011 13.5v-3zm8 0A1.5 1.5 0 0110.5 9h3a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 13.5v-3z"/>
            </svg>
          </div>
          <div className={s.emptyTitle}>No projects yet</div>
          <div className={s.emptySub}>Create your first project to get started</div>
          <button className={s.newBtn} onClick={() => setShowModal(true)}>+ New project</button>
        </div>
      ) : (
        <div className={s.grid}>
          {projects.map((p, i) => {
            const color = COLORS[i % 4]
            const iconBg = ICONS_BG[i % 4]
            return (
              <div key={p.id} className={s.card} onClick={() => navigate(`/projects/${p.id}`)}
                style={{ '--accent': color } as any}>
                <div className={s.cardStripe} style={{ background: color }} />
                <div className={s.cardIcon} style={{ background: iconBg }}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill={color}>
                    <path d="M2 2h5v5H2zm7 0h5v5H9zM2 9h5v5H2zm7 2h2v2H9zm3 0h2v2h-2zm0-3h2v2h-2zm-3 0h2v2H9z"/>
                  </svg>
                </div>
                <div className={s.cardName}>{p.name}</div>
                <div className={s.cardDesc}>{p.description || 'No description'}</div>
                <div className={s.cardBar}>
                  <div className={s.cardBarFill} style={{ width: '50%', background: color }} />
                </div>
                <div className={s.cardFoot}>
                  <span className={s.cardCnt}>View board →</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New project">
        <form onSubmit={handleCreate}>
          <div className={s.mField}>
            <label className={s.mLabel}>Project name</label>
            <input className={s.mInput} placeholder="e.g. Website Redesign"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} autoFocus />
          </div>
          <div className={s.mField}>
            <label className={s.mLabel}>Description</label>
            <input className={s.mInput} placeholder="Optional description"
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          {error && <div className={s.mError}>{error}</div>}
          <div className={s.mActions}>
            <button type="button" className={s.mCancel} onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className={s.mSave} disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
