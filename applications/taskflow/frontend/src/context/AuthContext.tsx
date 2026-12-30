import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import {
  login as loginRequest,
  logout as logoutRequest,
  getStoredUser,
  type User,
  type LoginCredentials,
} from '../services/authService'

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (credentials: LoginCredentials) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser())
  const [loading] = useState(false)

  const signIn = async (credentials: LoginCredentials) => {
    const response = await loginRequest(credentials)
    setUser(response.user)
  }

  const signOut = () => {
    logoutRequest()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
