export interface User {
  id: string
  name: string
  email: string
  created_at: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  owner_id: string
  created_at: string
  tasks?: Task[]
}

export interface Task {
  id: string
  title: string
  description: string | null
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  project_id: string
  assignee_id: string | null
  assignee?: User | null
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface ProjectStats {
  total: number
  by_status: { todo: number; in_progress: number; done: number }
}

export type TaskStatus = Task['status']
export type TaskPriority = Task['priority']
