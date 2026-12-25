import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { TOKEN_STORAGE_KEY } from '../services/api.js'
import { fetchCurrentUser, loginUser, registerUser } from '../services/auth.service.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY))
  const [loading, setLoading] = useState(Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY)))

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => logout()
    window.addEventListener('studyvault:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('studyvault:unauthorized', handleUnauthorized)
  }, [logout])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

    fetchCurrentUser()
      .then((res) => {
        if (!cancelled) {
          setUser(res.data?.user || null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token, logout])

  const login = async (credentials) => {
    const res = await loginUser(credentials)
    const nextToken = res.data?.token
    const nextUser = res.data?.user

    if (nextToken) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
      setToken(nextToken)
    }
    setUser(nextUser || null)
    return nextUser
  }

  const register = async (payload) => {
    const res = await registerUser(payload)
    return res.data?.user
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
