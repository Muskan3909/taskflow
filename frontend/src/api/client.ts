import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({ baseURL: BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('tf_token')
      localStorage.removeItem('tf_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const register = (data: { name: string; email: string; password: string }) =>
  api.post('/auth/register', data).then((r) => r.data)

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login', data).then((r) => r.data)

// Projects
export const getProjects = () =>
  api.get('/projects').then((r) => r.data.projects)

export const getProject = (id: string) =>
  api.get(`/projects/${id}`).then((r) => r.data)

export const createProject = (data: { name: string; description?: string }) =>
  api.post('/projects', data).then((r) => r.data)

export const updateProject = (id: string, data: { name?: string; description?: string }) =>
  api.patch(`/projects/${id}`, data).then((r) => r.data)

export const deleteProject = (id: string) =>
  api.delete(`/projects/${id}`)

export const getProjectStats = (id: string) =>
  api.get(`/projects/${id}/stats`).then((r) => r.data)

// Tasks
export const getTasks = (projectId: string, filters?: { status?: string; assignee?: string }) =>
  api.get(`/projects/${projectId}/tasks`, { params: filters }).then((r) => r.data.tasks)

export const createTask = (
  projectId: string,
  data: { title: string; description?: string; priority?: string; assignee_id?: string; due_date?: string }
) => api.post(`/projects/${projectId}/tasks`, data).then((r) => r.data)

export const updateTask = (
  id: string,
  data: { title?: string; description?: string; status?: string; priority?: string; assignee_id?: string | null; due_date?: string | null }
) => api.patch(`/tasks/${id}`, data).then((r) => r.data)

export const deleteTask = (id: string) => api.delete(`/tasks/${id}`)

// Users
export const getUsers = () =>
  api.get('/users').then((r) => r.data.users)

export default api
