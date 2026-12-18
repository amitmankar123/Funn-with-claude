import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import MemberChat from '../chat/MemberChat'
import { useAuth } from '../context/AuthContext'

export default function SiteLayout() {
  const { pathname } = useLocation()
  const { member } = useAuth()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-haldi focus:px-4 focus:py-2 focus:text-laterite">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {member && <MemberChat key={member.id} />}
    </div>
  )
}
