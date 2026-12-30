import api from './api'

export interface User {
  id: string
  name: string
  email: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

interface LoginResponse {
  message: string
  token: string
  user: User
}

interface RegisterResponse {
  message: string
  user: User
}

export const login = async (
  credentials: LoginCredentials,
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    '/api/auth/login',
    credentials,
  )

  localStorage.setItem('taskflow_token', response.data.token)
  localStorage.setItem(
    'taskflow_user',
    JSON.stringify(response.data.user),
  )

  return response.data
}

export const register = async (
  data: RegisterData,
): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>(
    '/api/auth/register',
    data,
  )

  return response.data
}

export const logout = (): void => {
  localStorage.removeItem('taskflow_token')
  localStorage.removeItem('taskflow_user')
}

export const getStoredUser = (): User | null => {
  const storedUser = localStorage.getItem('taskflow_user')

  if (!storedUser) return null

  try {
    return JSON.parse(storedUser) as User
  } catch {
    logout()
    return null
  }
}

export const isAuthenticated = (): boolean => {
  return Boolean(
    localStorage.getItem('taskflow_token') &&
    getStoredUser(),
  )
}
