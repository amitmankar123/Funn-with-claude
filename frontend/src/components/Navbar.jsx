import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FlagMark from './FlagMark'

const linkClass = ({ isActive }) =>
  `transition-colors hover:text-haldi ${isActive ? 'text-haldi' : 'text-chuna-dim'}`

export default function Navbar() {
  const { isMember, isAdmin, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const links = (
    <>
      <NavLink to="/programs" className={linkClass} onClick={() => setOpen(false)}>Diet & cardio</NavLink>
      <NavLink to="/plans" className={linkClass} onClick={() => setOpen(false)}>Memberships</NavLink>
      {isMember && <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>My membership</NavLink>}
      {isAdmin && <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Admin panel</NavLink>}
      {isMember ? (
        <button type="button" onClick={handleLogout} className="text-left text-chuna-dim transition-colors hover:text-haldi">
          Log out
        </button>
      ) : (
        <>
          <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>Log in</NavLink>
          <Link to="/register" className="btn-primary px-5 py-2" onClick={() => setOpen(false)}>Join the gym</Link>
        </>
      )}
    </>
  )

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-laterite/90 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8" aria-label="Main">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <FlagMark className="h-9 w-8" />
          <span className="leading-tight">
            <span className="block font-display text-lg text-chuna">Chhatrapati Shivaji Gym</span>
            <span className="block text-xs text-chuna-dim" lang="mr">छत्रपती शिवाजी व्यायामशाळा</span>
          </span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">{links}</div>
        <button
          type="button"
          className="rounded-lg p-2 text-chuna md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div id="mobile-menu" className="flex flex-col gap-5 border-t border-chuna/10 px-5 pb-6 pt-4 md:hidden">
          {links}
        </div>
      )}
    </header>
  )
}
