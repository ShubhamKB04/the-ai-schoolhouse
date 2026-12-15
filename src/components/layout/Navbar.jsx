// import { useState, useEffect } from 'react'
// import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
// import { School, Menu, X, LogOut, UserRound } from 'lucide-react'
// import toast from 'react-hot-toast'
// import { useAuth } from '../../hooks/useAuth.js'

// const navLinks = [
//   { label: 'Home', to: '/', end: true },
//   { label: 'Dashboard', to: '/dashboard' },
//   { label: 'Upload Book', to: '/upload' },
//   { label: 'Study Room', to: '/study' },
//   { label: 'Ask Mr. AI', to: '/ask-teacher' },
//   { label: 'Quiz', to: '/quiz' },
// ]

// function Navbar() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false)
//   const location = useLocation()
//   const navigate = useNavigate()
//   const { user, isAuthenticated, logout } = useAuth()

//   const closeMenu = () => setIsMenuOpen(false)

//   useEffect(() => {
//     closeMenu()
//   }, [location.pathname])

//   const handleLogout = () => {
//     logout()
//     closeMenu()
//     toast.success('Logged out successfully')
//     navigate('/')
//   }

//   const desktopLinkClasses = ({ isActive }) =>
//     `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
//       isActive
//         ? 'bg-amber-100 text-amber-900'
//         : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900'
//     }`

//   const mobileLinkClasses = ({ isActive }) =>
//     `block rounded-lg px-4 py-3 text-base font-medium transition-colors ${
//       isActive
//         ? 'bg-amber-100 text-amber-900'
//         : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900'
//     }`

//   return (
//     <header className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50/95 backdrop-blur">
//       <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
//         <Link
//           to="/"
//           onClick={closeMenu}
//           className="flex items-center gap-2 rounded-lg text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//         >
//           <School className="h-7 w-7 text-amber-800" aria-hidden="true" />
//           <span className="text-lg font-bold sm:text-xl">The AI Schoolhouse</span>
//         </Link>

//         <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
//           {navLinks.map((link) => (
//             <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClasses}>
//               {link.label}
//             </NavLink>
//           ))}
//         </nav>

//         <div className="hidden items-center gap-3 lg:flex">
//           {isAuthenticated ? (
//             <>
//               <span className="flex items-center gap-2 text-sm font-medium text-stone-700">
//                 <UserRound className="h-4 w-4 text-amber-800" aria-hidden="true" />
//                 {user?.name}
//               </span>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//               >
//                 <LogOut className="h-4 w-4" aria-hidden="true" />
//                 Logout
//               </button>
//             </>
//           ) : (
//             <>
//               <Link
//                 to="/login"
//                 className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-amber-100/60 hover:text-amber-900"
//               >
//                 Login
//               </Link>
//               <Link
//                 to="/register"
//                 className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//               >
//                 Start Learning
//               </Link>
//             </>
//           )}
//         </div>

//         <button
//           type="button"
//           onClick={() => setIsMenuOpen((prev) => !prev)}
//           aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
//           aria-expanded={isMenuOpen}
//           aria-controls="mobile-menu"
//           className="inline-flex items-center justify-center rounded-lg p-2 text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 lg:hidden"
//         >
//           {isMenuOpen ? (
//             <X className="h-6 w-6" aria-hidden="true" />
//           ) : (
//             <Menu className="h-6 w-6" aria-hidden="true" />
//           )}
//         </button>
//       </div>

//       {isMenuOpen && (
//         <div id="mobile-menu" className="border-t border-amber-200 bg-amber-50 px-4 pb-4 pt-2 lg:hidden">
//           <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
//             {navLinks.map((link) => (
//               <NavLink
//                 key={link.to}
//                 to={link.to}
//                 end={link.end}
//                 className={mobileLinkClasses}
//                 onClick={closeMenu}
//               >
//                 {link.label}
//               </NavLink>
//             ))}
//           </nav>

//           {isAuthenticated ? (
//             <div className="mt-3 space-y-2">
//               <p className="flex items-center gap-2 px-4 text-sm font-medium text-stone-700">
//                 <UserRound className="h-4 w-4 text-amber-800" aria-hidden="true" />
//                 {user?.name}
//               </p>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//               >
//                 <LogOut className="h-4 w-4" aria-hidden="true" />
//                 Logout
//               </button>
//             </div>
//           ) : (
//             <div className="mt-3 space-y-2">
//               <Link
//                 to="/login"
//                 onClick={closeMenu}
//                 className="block rounded-lg px-4 py-3 text-center text-sm font-medium text-stone-700 hover:bg-amber-100/60"
//               >
//                 Login
//               </Link>
//               <Link
//                 to="/register"
//                 onClick={closeMenu}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
//               >
//                 Start Learning
//               </Link>
//             </div>
//           )}
//         </div>
//       )}
//     </header>
//   )
// }

// export default Navbar








// part 2

// import { useState, useEffect } from 'react'
// import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
// import { School, Menu, X, LogOut, UserRound, Sun, Moon } from 'lucide-react'
// import toast from 'react-hot-toast'
// import { useAuth } from '../../hooks/useAuth.js'
// import { useTheme } from '../../hooks/useTheme.js'

// const navLinks = [
//   { label: 'Home', to: '/', end: true },
//   { label: 'Dashboard', to: '/dashboard' },
//   { label: 'Upload Book', to: '/upload' },
//   { label: 'Study Room', to: '/study' },
//   { label: 'Ask Mr. AI', to: '/ask-teacher' },
//   { label: 'Quiz', to: '/quiz' },
//   { label: 'Settings', to: '/settings' },
// ]

// function Navbar() {
//   const [isMenuOpen, setIsMenuOpen] = useState(false)
//   const location = useLocation()
//   const navigate = useNavigate()
//   const { user, isAuthenticated, logout } = useAuth()
//   const { theme, toggleTheme } = useTheme()

//    const navLinks =
//     isAuthenticated && user?.role === 'admin'
//       ? [...baseNavLinks, { label: 'Admin', to: '/admin', icon: ShieldCheck }]
//       : baseNavLinks

//   const closeMenu = () => setIsMenuOpen(false)

//   useEffect(() => {
//     closeMenu()
//   }, [location.pathname])

//   const handleLogout = () => {
//     logout()
//     closeMenu()
//     toast.success('Logged out successfully')
//     navigate('/')
//   }

//   const desktopLinkClasses = ({ isActive }) =>
//     `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
//       isActive
//         ? 'bg-amber-100 text-amber-900 dark:bg-stone-800 dark:text-amber-200'
//         : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200'
//     }`

//   const mobileLinkClasses = ({ isActive }) =>
//     `block rounded-lg px-4 py-3 text-base font-medium transition-colors ${
//       isActive
//         ? 'bg-amber-100 text-amber-900 dark:bg-stone-800 dark:text-amber-200'
//         : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200'
//     }`

//   const ThemeToggleButton = ({ className = '' }) => (
//     <button
//       type="button"
//       onClick={toggleTheme}
//       aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
//       className={`inline-flex items-center justify-center rounded-xl border border-amber-300 bg-white p-2.5 text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-200 dark:hover:bg-stone-700 ${className}`}
//     >
//       {theme === 'dark' ? (
//         <Sun className="h-4 w-4" aria-hidden="true" />
//       ) : (
//         <Moon className="h-4 w-4" aria-hidden="true" />
//       )}
//     </button>
//   )

//   return (
//     <header className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50/95 backdrop-blur dark:border-stone-800 dark:bg-stone-950/95">
//       <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
//         <Link
//           to="/"
//           onClick={closeMenu}
//           className="flex items-center gap-2 rounded-lg text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:text-amber-50"
//         >
//           <School className="h-7 w-7 text-amber-800 dark:text-amber-500" aria-hidden="true" />
//           <span className="text-lg font-bold sm:text-xl">The AI Schoolhouse</span>
//         </Link>

//         <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
//           {navLinks.map((link) => (
//             <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClasses}>
//               {link.label}
//             </NavLink>
//           ))}
//         </nav>

//         <div className="hidden items-center gap-3 lg:flex">
//           <ThemeToggleButton />

//           {isAuthenticated ? (
//             <>
//               <span className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-300">
//                 <UserRound className="h-4 w-4 text-amber-800 dark:text-amber-500" aria-hidden="true" />
//                 {user?.name}
//               </span>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-100 dark:hover:bg-stone-700"
//               >
//                 <LogOut className="h-4 w-4" aria-hidden="true" />
//                 Logout
//               </button>
//             </>
//           ) : (
//             <>
//               <Link
//                 to="/login"
//                 className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200"
//               >
//                 Login
//               </Link>
//               <Link
//                 to="/register"
//                 className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:bg-amber-600 dark:hover:bg-amber-700"
//               >
//                 Start Learning
//               </Link>
//             </>
//           )}
//         </div>

//         <div className="flex items-center gap-2 lg:hidden">
//           <ThemeToggleButton />

//           <button
//             type="button"
//             onClick={() => setIsMenuOpen((prev) => !prev)}
//             aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
//             aria-expanded={isMenuOpen}
//             aria-controls="mobile-menu"
//             className="inline-flex items-center justify-center rounded-lg p-2 text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:text-amber-100 dark:hover:bg-stone-800"
//           >
//             {isMenuOpen ? (
//               <X className="h-6 w-6" aria-hidden="true" />
//             ) : (
//               <Menu className="h-6 w-6" aria-hidden="true" />
//             )}
//           </button>
//         </div>
//       </div>

//       {isMenuOpen && (
//         <div id="mobile-menu" className="border-t border-amber-200 bg-amber-50 px-4 pb-4 pt-2 lg:hidden dark:border-stone-800 dark:bg-stone-950">
//           <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
//             {navLinks.map((link) => (
//               <NavLink
//                 key={link.to}
//                 to={link.to}
//                 end={link.end}
//                 className={mobileLinkClasses}
//                 onClick={closeMenu}
//               >
//                  <span className="inline-flex items-center gap-2">
//                   {link.icon && <link.icon className="h-4 w-4" aria-hidden="true" />}
              
//                 {link.label}
//                  </span>
//               </NavLink>
//             ))}
//           </nav>

//           {isAuthenticated ? (
//             <div className="mt-3 space-y-2">
//               <p className="flex items-center gap-2 px-4 text-sm font-medium text-stone-700 dark:text-stone-300">
//                 <UserRound className="h-4 w-4 text-amber-800 dark:text-amber-500" aria-hidden="true" />
//                 {user?.name}
//               </p>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-100 dark:hover:bg-stone-700"
//               >
//                 <LogOut className="h-4 w-4" aria-hidden="true" />
//                 Logout
//               </button>
//             </div>
//           ) : (
//             <div className="mt-3 space-y-2">
//               <Link
//                 to="/login"
//                 onClick={closeMenu}
//                 className="block rounded-lg px-4 py-3 text-center text-sm font-medium text-stone-700 hover:bg-amber-100/60 dark:text-stone-300 dark:hover:bg-stone-800"
//               >
//                 Login
//               </Link>
//               <Link
//                 to="/register"
//                 onClick={closeMenu}
//                 className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:bg-amber-600 dark:hover:bg-amber-700"
//               >
//                 Start Learning
//               </Link>
//             </div>
//           )}
//         </div>
//       )}
//     </header>
//   )
// }



// part 3

import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { School, Menu, X, LogOut, UserRound, Sun, Moon, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../hooks/useTheme.js'

const baseNavLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Upload Book', to: '/upload' },
  { label: 'Study Room', to: '/study' },
  { label: 'Ask Mr. AI', to: '/ask-teacher' },
  { label: 'Quiz', to: '/quiz' },
  { label: 'Settings', to: '/settings' },
]

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const navLinks =
    isAuthenticated && user?.role === 'admin'
      ? [...baseNavLinks, { label: 'Admin', to: '/admin', icon: ShieldCheck }]
      : baseNavLinks

  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    closeMenu()
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    closeMenu()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const desktopLinkClasses = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-amber-100 text-amber-900 dark:bg-stone-800 dark:text-amber-200'
        : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200'
    }`

  const mobileLinkClasses = ({ isActive }) =>
    `block rounded-lg px-4 py-3 text-base font-medium transition-colors ${
      isActive
        ? 'bg-amber-100 text-amber-900 dark:bg-stone-800 dark:text-amber-200'
        : 'text-stone-700 hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200'
    }`

  const ThemeToggleButton = ({ className = '' }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center rounded-xl border border-amber-300 bg-white p-2.5 text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-200 dark:hover:bg-stone-700 ${className}`}
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50/95 backdrop-blur dark:border-stone-800 dark:bg-stone-950/95">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 rounded-lg text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:text-amber-50"
        >
          <School className="h-7 w-7 text-amber-800 dark:text-amber-500" aria-hidden="true" />
          <span className="text-lg font-bold sm:text-xl">The AI Schoolhouse</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClasses}>
              <span className="inline-flex items-center gap-1">
                {link.icon && <link.icon className="h-3.5 w-3.5" aria-hidden="true" />}
                {link.label}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggleButton />

          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2 text-sm font-medium text-stone-700 dark:text-stone-300">
                <UserRound className="h-4 w-4 text-amber-800 dark:text-amber-500" aria-hidden="true" />
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-100 dark:hover:bg-stone-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-amber-100/60 hover:text-amber-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-200"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:bg-amber-600 dark:hover:bg-amber-700"
              >
                Start Learning
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggleButton />

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            className="inline-flex items-center justify-center rounded-lg p-2 text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:text-amber-100 dark:hover:bg-stone-800"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-amber-200 bg-amber-50 px-4 pb-4 pt-2 lg:hidden dark:border-stone-800 dark:bg-stone-950">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={mobileLinkClasses}
                onClick={closeMenu}
              >
                <span className="inline-flex items-center gap-2">
                  {link.icon && <link.icon className="h-4 w-4" aria-hidden="true" />}
                  {link.label}
                </span>
              </NavLink>
            ))}
          </nav>

          {isAuthenticated ? (
            <div className="mt-3 space-y-2">
              <p className="flex items-center gap-2 px-4 text-sm font-medium text-stone-700 dark:text-stone-300">
                <UserRound className="h-4 w-4 text-amber-800 dark:text-amber-500" aria-hidden="true" />
                {user?.name}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-100 dark:hover:bg-stone-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="block rounded-lg px-4 py-3 text-center text-sm font-medium text-stone-700 hover:bg-amber-100/60 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 dark:bg-amber-600 dark:hover:bg-amber-700"
              >
                Start Learning
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default Navbar