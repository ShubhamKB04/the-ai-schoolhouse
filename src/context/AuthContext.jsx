import { createContext, useCallback, useEffect, useState } from 'react'
import * as authService from '../services/authService.js'

const TOKEN_KEY = 'aiSchoolhouseToken'
const USER_KEY = 'aiSchoolhouseUser'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const persistAuth = (nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }

  const clearAuth = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  const register = async (name, email, password) => {
    const data = await authService.registerUser({ name, email, password })
    persistAuth(data.token, data.user)
    return data
  }

  const login = async (email, password) => {
    const data = await authService.loginUser({ email, password })
    persistAuth(data.token, data.user)
    return data
  }

  const logout = () => {
    clearAuth()
  }

  const refreshUser = useCallback(async (currentToken) => {
    try {
      const data = await authService.getCurrentUser(currentToken)
      setUser(data.user)
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    } catch (error) {
      clearAuth()
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY)
      const storedUser = localStorage.getItem(USER_KEY)

      if (!storedToken) {
        setLoading(false)
        return
      }

      setToken(storedToken)

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (error) {
          // ignore corrupted cache, refreshUser below will fix it
        }
      }

      await refreshUser(storedToken)
      setLoading(false)
    }

    init()
  }, [refreshUser])

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}