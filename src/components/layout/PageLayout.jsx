// import { Outlet } from 'react-router-dom'
// import Navbar from './Navbar.jsx'
// import Footer from './Footer.jsx'

// function PageLayout() {
//   return (
//     <div className="flex min-h-screen flex-col bg-amber-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
//       <Navbar />
//       <main className="flex-1">
//         <Outlet />
//       </main>
//       <Footer />
//     </div>
//   )
// }

// export default PageLayout



import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'

function PageLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-amber-50 text-stone-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default PageLayout






