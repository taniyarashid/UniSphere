import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { getStudent, logout } from '../auth'
import { Icon, Logo } from './ui'

// path: null means the page is not built yet
const navItems = [
  { label: 'Home', path: '/dashboard', icon: 'home' },
  { label: 'Resources', path: '/resources', icon: 'book' },
  { label: 'Guidance', path: null, icon: 'users' },
  { label: 'Reviews', path: null, icon: 'star' },
  { label: 'Complaints', path: null, icon: 'shield' },
]

const rowClass = 'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors '

function linkClass({ isActive }) {
  return rowClass + (isActive ? 'bg-brand-100 text-brand-900' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-900')
}

function Layout() {
  const student = getStudent()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [resourcesOpen, setResourcesOpen] = useState(
  window.location.pathname === '/resources' ||
  window.location.pathname === '/saved'
)

  if (!student) {
    return <Navigate to="/login" />
  }

  const isAdmin = student.role === 'university_admin' || student.role === 'super_admin'

  function handleSearch(event) {
    event.preventDefault()
    navigate('/resources?search=' + encodeURIComponent(searchText.trim()))
    setSearchText('')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="min-h-screen lg:flex">
      {menuOpen && <div onClick={closeMenu} className="fixed inset-0 z-40 bg-ink/40 lg:hidden"></div>}

      <aside
        className={
          'fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-white border-r border-line flex flex-col p-5 transition-transform ' +
          'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ' +
          (menuOpen ? 'translate-x-0' : '-translate-x-full')
        }
      >
        <div className="flex items-center justify-between">
          <Link to="/dashboard" onClick={closeMenu}>
            <Logo />
          </Link>
          <button onClick={closeMenu} aria-label="Close menu" className="p-1 lg:hidden">
            <Icon name="close" />
          </button>
        </div>

        
<nav className="mt-8 space-y-1">
  {navItems.map((item) => {
    if (item.label === 'Resources') {
      const resourcesActive =
        window.location.pathname === '/resources' ||
        window.location.pathname === '/saved'

      return (
        <div key={item.label}>
          <button
            type="button"
            onClick={() => setResourcesOpen(!resourcesOpen)}
            className={
              rowClass +
              'w-full justify-between ' +
              (resourcesActive
                ? 'bg-brand-100 text-brand-900'
                : 'text-slate-600 hover:bg-brand-50 hover:text-brand-900')
            }
          >
            <span className="flex items-center gap-3">
              <Icon name="book" />
              Resources
            </span>
            <span className="text-xs">
              {resourcesOpen ? '−' : '+'}
            </span>
          </button>

          {resourcesOpen && (
            <div className="ml-5 mt-1 pl-4 border-l border-line space-y-1">
              <NavLink
                to="/resources"
                onClick={closeMenu}
                className={linkClass}
              >
                All Resources
              </NavLink>

              <NavLink
                to="/saved"
                onClick={closeMenu}
                className={linkClass}
              >
                Saved Resources
              </NavLink>
            </div>
          )}
        </div>
      )
    }

    return item.path ? (
      <NavLink
        key={item.label}
        to={item.path}
        onClick={closeMenu}
        className={linkClass}
      >
        <Icon name={item.icon} />
        {item.label}
      </NavLink>
    ) : (
      <div
        key={item.label}
        aria-disabled="true"
        className={rowClass + 'text-slate-400 cursor-default'}
      >
        <Icon name={item.icon} />
        {item.label}
        <span className="ml-auto text-xs font-medium bg-slate-100 text-slate-500 rounded-full px-2 py-0.5">
          Soon
        </span>
      </div>
    )
  })}

  {isAdmin && (
    <NavLink
      to="/admin/review"
      onClick={closeMenu}
      className={linkClass}
    >
      <Icon name="check" />
      Review uploads
    </NavLink>
  )}
</nav>


      

        <div className="mt-auto">
          <div className="rounded-2xl bg-gradient-to-br from-brand-200 to-brand-100 p-4 text-center">
            <Icon name="users" className="w-7 h-7 mx-auto text-brand-700" />
            <p className="mt-2 text-sm font-bold text-ink">{student.universityName}</p>
            <p className="text-xs text-slate-600 mt-0.5">Learn, share, grow</p>
          </div>

          <Link
            to="/login"
            onClick={logout}
            className={rowClass + 'mt-3 text-slate-600 hover:bg-brand-50 hover:text-brand-900'}
          >
            <Icon name="logout" />
            Log out
          </Link>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-page px-4 md:px-8 py-4">
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className="p-2 -ml-2 lg:hidden">
            <Icon name="menu" className="w-6 h-6" />
          </button>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl flex items-center gap-3 bg-white border border-line rounded-full px-5 py-2.5 focus-within:ring-4 focus-within:ring-brand-500/15 focus-within:border-brand-500">
            <Icon name="search" className="w-5 h-5 shrink-0 text-slate-400" />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search notes, courses, resources..."
              aria-label="Search resources"
              className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none placeholder:text-slate-400"
            />
          </form>

          <span
            title={student.fullName}
            className="ml-auto w-10 h-10 shrink-0 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center"
          >
            {student.fullName.charAt(0).toUpperCase()}
          </span>
        </header>

        <main className="px-4 md:px-8 pb-12">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout