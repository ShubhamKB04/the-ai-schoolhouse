// import { createContext, useEffect, useState } from 'react'

// export const ThemeContext = createContext(undefined)

// const STORAGE_KEY = 'ai-schoolhouse-theme'

// const getInitialTheme = () => {
//   const stored = localStorage.getItem(STORAGE_KEY)
//   if (stored === 'dark' || stored === 'light') return stored

//   const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
//   return prefersDark ? 'dark' : 'light'
// }

// export function ThemeProvider({ children }) {
//   const [theme, setTheme] = useState(getInitialTheme)

//   useEffect(() => {
//     const root = document.documentElement
//     if (theme === 'dark') {
//       root.classList.add('dark')
//     } else {
//       root.classList.remove('dark')
//     }
//     localStorage.setItem(STORAGE_KEY, theme)
//   }, [theme])

//   const toggleTheme = () => {
//     setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
//   }

//   return (
//     <ThemeContext.Provider value={{ theme, toggleTheme }}>
//       {children}
//     </ThemeContext.Provider>
//   )
// }




// import { createContext, useEffect, useState, useCallback } from 'react'
// import { getSettings } from '../services/settingsService.js'

// export const ThemeContext = createContext(undefined)

// const STORAGE_KEY = 'ai-schoolhouse-theme'
// const FONT_KEY = 'ai-schoolhouse-font-size'
// const READING_KEY = 'ai-schoolhouse-reading-mode'

// const getInitialValue = (key, allowed, fallback) => {
//   const stored = localStorage.getItem(key)
//   return allowed.includes(stored) ? stored : fallback
// }

// const getInitialTheme = () => {
//   const stored = localStorage.getItem(STORAGE_KEY)
//   if (stored === 'dark' || stored === 'light' || stored === 'system') return stored

//   const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
//   return prefersDark ? 'dark' : 'light'
// }

// const resolveDarkClass = (theme) => {
//   if (theme === 'system') {
//     return window.matchMedia('(prefers-color-scheme: dark)').matches
//   }
//   return theme === 'dark'
// }

// export function ThemeProvider({ children }) {
//   const [theme, setThemeState] = useState(getInitialTheme)
//   const [fontSize, setFontSizeState] = useState(() =>
//     getInitialValue(FONT_KEY, ['small', 'medium', 'large'], 'medium')
//   )
//   const [readingMode, setReadingModeState] = useState(() =>
//     getInitialValue(READING_KEY, ['normal', 'focus', 'sepia'], 'normal')
//   )
//   const [preferredLanguage, setPreferredLanguageState] = useState('english')
//   const [teacherPersonality, setTeacherPersonalityState] = useState('friendly')
//   const [preferencesLoaded, setPreferencesLoaded] = useState(false)

//   // Apply theme class to <html>
//   useEffect(() => {
//     const root = document.documentElement
//     root.classList.toggle('dark', resolveDarkClass(theme))
//     localStorage.setItem(STORAGE_KEY, theme)

//     if (theme !== 'system') return

//     // Live-update if OS theme changes while "system" is selected
//     const mql = window.matchMedia('(prefers-color-scheme: dark)')
//     const handleChange = () => root.classList.toggle('dark', mql.matches)
//     mql.addEventListener('change', handleChange)
//     return () => mql.removeEventListener('change', handleChange)
//   }, [theme])

//   // Apply font size class to <html>
//   useEffect(() => {
//     const root = document.documentElement
//     root.classList.remove('font-size-small', 'font-size-medium', 'font-size-large')
//     root.classList.add(`font-size-${fontSize}`)
//     localStorage.setItem(FONT_KEY, fontSize)
//   }, [fontSize])

//   // Apply reading mode class to <html>
//   useEffect(() => {
//     const root = document.documentElement
//     root.classList.remove('reading-normal', 'reading-focus', 'reading-sepia')
//     root.classList.add(`reading-${readingMode}`)
//     localStorage.setItem(READING_KEY, readingMode)
//   }, [readingMode])

//   // Auto-load preferences from backend after login (token present)
//   useEffect(() => {
//     const token = localStorage.getItem('aiSchoolhouseToken')
//     if (!token) {
//       setPreferencesLoaded(true)
//       return
//     }

//     let cancelled = false

//     getSettings()
//       .then(({ settings }) => {
//         if (cancelled || !settings) return
//         setThemeState(settings.theme)
//         setFontSizeState(settings.fontSize)
//         setReadingModeState(settings.readingMode)
//         setPreferredLanguageState(settings.preferredLanguage)
//         setTeacherPersonalityState(settings.teacherPersonality)
//       })
//       .catch(() => {
//         // Silent fail — fall back to local/cached values, don't block the app
//       })
//       .finally(() => {
//         if (!cancelled) setPreferencesLoaded(true)
//       })

//     return () => {
//       cancelled = true
//     }
//   }, [])

//   const toggleTheme = () => {
//     setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
//   }

//   const setTheme = useCallback((value) => setThemeState(value), [])
//   const setFontSize = useCallback((value) => setFontSizeState(value), [])
//   const setReadingMode = useCallback((value) => setReadingModeState(value), [])
//   const setPreferredLanguage = useCallback((value) => setPreferredLanguageState(value), [])
//   const setTeacherPersonality = useCallback((value) => setTeacherPersonalityState(value), [])

//   return (
//     <ThemeContext.Provider
//       value={{
//         theme,
//         toggleTheme,
//         setTheme,
//         fontSize,
//         setFontSize,
//         readingMode,
//         setReadingMode,
//         preferredLanguage,
//         setPreferredLanguage,
//         teacherPersonality,
//         setTeacherPersonality,
//         preferencesLoaded,
//       }}
//     >
//       {children}
//     </ThemeContext.Provider>
//   )
// }




import { createContext, useEffect, useState, useCallback } from 'react'
import { getSettings } from '../services/settingsService.js'

export const ThemeContext = createContext(undefined)

const STORAGE_KEY = 'ai-schoolhouse-theme'
const FONT_KEY = 'ai-schoolhouse-font-size'
const READING_KEY = 'ai-schoolhouse-reading-mode'

const getInitialValue = (key, allowed, fallback) => {
  const stored = localStorage.getItem(key)
  return allowed.includes(stored) ? stored : fallback
}

const getInitialTheme = () => {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'dark' || stored === 'light' || stored === 'system') return stored

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

const resolveDarkClass = (theme) => {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return theme === 'dark'
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme)
  const [fontSize, setFontSizeState] = useState(() =>
    getInitialValue(FONT_KEY, ['small', 'medium', 'large'], 'medium')
  )
  const [readingMode, setReadingModeState] = useState(() =>
    getInitialValue(READING_KEY, ['normal', 'focus', 'sepia'], 'normal')
  )
  const [preferredLanguage, setPreferredLanguageState] = useState('english')
  const [teacherPersonality, setTeacherPersonalityState] = useState('friendly')
  const [preferencesLoaded, setPreferencesLoaded] = useState(false)

  // Capture — BEFORE any effect runs — whether this device already had a
  // saved theme preference. This is the one true signal for "has the user
  // ever chosen a theme on this device before?"
  const [hadStoredThemeOnLoad] = useState(() => localStorage.getItem(STORAGE_KEY) !== null)

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolveDarkClass(theme))
    localStorage.setItem(STORAGE_KEY, theme)

    if (theme !== 'system') return

    // Live-update if OS theme changes while "system" is selected
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => root.classList.toggle('dark', mql.matches)
    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [theme])

  // Apply font size class to <html>
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('font-size-small', 'font-size-medium', 'font-size-large')
    root.classList.add(`font-size-${fontSize}`)
    localStorage.setItem(FONT_KEY, fontSize)
  }, [fontSize])

  // Apply reading mode class to <html>
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('reading-normal', 'reading-focus', 'reading-sepia')
    root.classList.add(`reading-${readingMode}`)
    localStorage.setItem(READING_KEY, readingMode)
  }, [readingMode])

  // Auto-load preferences from backend after login (token present)
  useEffect(() => {
    const token = localStorage.getItem('aiSchoolhouseToken')
    if (!token) {
      setPreferencesLoaded(true)
      return
    }

    let cancelled = false

    getSettings()
      .then(({ settings }) => {
        if (cancelled || !settings) return

        // --- Fix: don't let a stale backend theme silently override a
        // theme the user has already chosen on this device. Backend theme
        // only applies on this device's very first-ever load.
        if (!hadStoredThemeOnLoad) {
          setThemeState(settings.theme)
        }

        setFontSizeState(settings.fontSize)
        setReadingModeState(settings.readingMode)
        setPreferredLanguageState(settings.preferredLanguage)
        setTeacherPersonalityState(settings.teacherPersonality)
      })
      .catch(() => {
        // Silent fail — fall back to local/cached values, don't block the app
      })
      .finally(() => {
        if (!cancelled) setPreferencesLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [hadStoredThemeOnLoad])

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const setTheme = useCallback((value) => setThemeState(value), [])
  const setFontSize = useCallback((value) => setFontSizeState(value), [])
  const setReadingMode = useCallback((value) => setReadingModeState(value), [])
  const setPreferredLanguage = useCallback((value) => setPreferredLanguageState(value), [])
  const setTeacherPersonality = useCallback((value) => setTeacherPersonalityState(value), [])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        fontSize,
        setFontSize,
        readingMode,
        setReadingMode,
        preferredLanguage,
        setPreferredLanguage,
        teacherPersonality,
        setTeacherPersonality,
        preferencesLoaded,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}