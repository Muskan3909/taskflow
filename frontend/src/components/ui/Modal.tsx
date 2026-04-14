import { useEffect } from 'react'
import s from './Modal.module.css'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export default function Modal({ open, onClose, title, children }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className={s.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={s.modal} role="dialog" aria-modal="true">
        <div className={s.header}>
          <div className={s.title}>{title}</div>
          <button className={s.close} onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
