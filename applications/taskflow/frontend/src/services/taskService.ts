import api from './api'

export type TaskStatus = 'pending' | 'in_progress' | 'completed'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface CreateTaskData {
  title: string
  description?: string | null
  priority?: TaskPriority
  due_date?: string | null
}

export interface UpdateTaskData {
  title?: string
  description?: string | null
  status?: TaskStatus
  priority?: TaskPriority
  due_date?: string | null
}

interface TasksResponse {
  count: number
  tasks: Task[]
}

interface TaskResponse {
  message?: string
  task: Task
}

export const getTasks = async (): Promise<Task[]> => {
  const response = await api.get<TasksResponse>('/api/tasks')
  return response.data.tasks
}

export const createTask = async (
  data: CreateTaskData,
): Promise<Task> => {
  const response = await api.post<TaskResponse>(
    '/api/tasks',
    data,
  )

  return response.data.task
}

export const updateTask = async (
  id: string,
  data: UpdateTaskData,
): Promise<Task> => {
  const response = await api.put<TaskResponse>(
    `/api/tasks/${id}`,
    data,
  )

  return response.data.task
}

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/api/tasks/${id}`)
}
