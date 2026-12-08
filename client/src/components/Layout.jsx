
import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { getStudent, logout } from '../auth'
import { Icon, Logo } from './ui'

const navItems = [
  { label: 'Home', path: '/dashboard', icon: 'home' },
  { label: 'Resources', path: '/resources', icon: 'book' },
  { label: 'Guidance', path: '/guidance', icon: 'users' },
  { label: 'Reviews', path: '/reviews', icon: 'star' },
  { label: 'Complaints', path: '/complaints', icon: 'shield' },
]

const rowClass =
  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors '

function linkClass({ isActive }, collapsed) {
  return (
    rowClass +
    (collapsed ? 'lg:justify-center lg:px-2 ' : '') +
    (isActive
      ? 'bg-brand-100 text-brand-900'
      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-900')
  )
}

function Layout() {
  const student = getStudent()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true)
  const [searchText, setSearchText] = useState('')

  const [resourcesOpen, setResourcesOpen] = useState(
    window.location.pathname === '/resources' ||
    window.location.pathname === '/saved'
  )

  if (!student) {
    return <Navigate to="/login" />
  }

  const isSuperAdmin = student.role === 'super_admin'
  const isUniversityAdmin = student.role === 'university_admin'

  function handleSearch(event) {
    event.preventDefault()
    navigate('/resources?search=' + encodeURIComponent(searchText.trim()))
    setSearchText('')
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function toggleResources() {
    if (sidebarCollapsed) {
      setSidebarCollapsed(false)
      setResourcesOpen(true)
    } else {
      setResourcesOpen(!resourcesOpen)
    }
  }

  return (
    <div className="min-h-screen lg:flex">
      {menuOpen && (
        <div
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
        ></div>
      )}

      <aside
        className={
          'fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-white border-r border-line flex flex-col p-5 transition-all duration-300 ' +
          'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ' +
          (sidebarCollapsed ? 'lg:w-20' : 'lg:w-64') +
          ' ' +
          (menuOpen ? 'translate-x-0' : '-translate-x-full')
        }
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between gap-2">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Open sidebar"
              aria-label="Open sidebar"
              className="hidden lg:flex w-10 h-10 mx-auto rounded-xl bg-brand-100 items-center justify-center text-brand-900 hover:bg-brand-200 transition-colors"
            >
              <Icon name="graduation-cap" className="w-6 h-6" />
            </button>
          ) : (
            <>
              <Link
                to={isSuperAdmin ? '/super-admin' : '/dashboard'}
                onClick={closeMenu}
              >
                <Logo />
              </Link>

              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden lg:flex w-8 h-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-brand-100 hover:text-brand-900 transition-colors"
              >
                <Icon name="chevron-left" className="w-5 h-5" />
              </button>
            </>
          )}

          <button
            onClick={closeMenu}
            aria-label="Close menu"
            className="p-1 lg:hidden"
          >
            <Icon name="close" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-8 space-y-1">
          {isSuperAdmin ? (
            <NavLink
              to="/super-admin"
              onClick={closeMenu}
              title={sidebarCollapsed ? 'Platform Overview' : undefined}
              className={(props) => linkClass(props, sidebarCollapsed)}
            >
              <Icon name="layout-dashboard" />
              <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
                Platform Overview
              </span>
            </NavLink>
          ) : (
            <>
              {navItems.map((item) => {
                if (item.label === 'Resources') {
                  const resourcesActive =
                    window.location.pathname === '/resources' ||
                    window.location.pathname === '/saved'

                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        onClick={toggleResources}
                        title={sidebarCollapsed ? 'Resources' : undefined}
                        className={
                          rowClass +
                          'w-full ' +
                          (sidebarCollapsed
                            ? 'lg:justify-center lg:px-2 '
                            : 'justify-between ') +
                          (resourcesActive
                            ? 'bg-brand-100 text-brand-900'
                            : 'text-slate-600 hover:bg-brand-50 hover:text-brand-900')
                        }
                      >
                        <span className="flex items-center gap-3">
                          <Icon name="book" />
                          <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
                            Resources
                          </span>
                        </span>

                        <span className={sidebarCollapsed ? 'lg:hidden text-xs' : 'text-xs'}>
                          {resourcesOpen ? '−' : '+'}
                        </span>
                      </button>

                      {resourcesOpen && (
                        <div
                          className={
                            'ml-5 mt-1 pl-4 border-l border-line space-y-1 ' +
                            (sidebarCollapsed ? 'lg:hidden' : '')
                          }
                        >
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

                return (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    onClick={closeMenu}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={(props) => linkClass(props, sidebarCollapsed)}
                  >
                    <Icon name={item.icon} />
                    <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
                      {item.label}
                    </span>
                  </NavLink>
                )
              })}

              {isUniversityAdmin && (
                <>
                  <NavLink
                    to="/admin/review"
                    onClick={closeMenu}
                    title={sidebarCollapsed ? 'Review uploads' : undefined}
                    className={(props) => linkClass(props, sidebarCollapsed)}
                  >
                    <Icon name="check" />
                    <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
                      Review uploads
                    </span>
                  </NavLink>

                  <NavLink
                    to="/admin/complaints"
                    onClick={closeMenu}
                    title={sidebarCollapsed ? 'Manage complaints' : undefined}
                    className={(props) => linkClass(props, sidebarCollapsed)}
                  >
                    <Icon name="shield" />
                    <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
                      Manage complaints
                    </span>
                  </NavLink>
                </>
              )}
            </>
          )}
        </nav>

        {/* Bottom section */}
        <div className="mt-auto">
          <div
            className={
              'rounded-2xl bg-gradient-to-br from-brand-200 to-brand-100 p-4 text-center ' +
              (sidebarCollapsed ? 'lg:px-2 lg:py-3' : '')
            }
            title={
              sidebarCollapsed
                ? (isSuperAdmin ? 'Super Admin' : student.universityName || 'University')
                : undefined
            }
          >
            <Icon
              name={isSuperAdmin ? 'shield-check' : 'users'}
              className="w-7 h-7 mx-auto text-brand-700"
            />

            <p className={'mt-2 text-sm font-bold text-ink ' + (sidebarCollapsed ? 'lg:hidden' : '')}>
              {isSuperAdmin
                ? 'Super Admin'
                : student.universityName || 'University'}
            </p>

            <p className={'text-xs text-slate-600 mt-0.5 ' + (sidebarCollapsed ? 'lg:hidden' : '')}>
              {isSuperAdmin ? 'Platform Management' : 'Learn, share, grow'}
            </p>
          </div>

          <Link
            to="/login"
            onClick={logout}
            title={sidebarCollapsed ? 'Log out' : undefined}
            className={
              rowClass +
              'mt-3 text-slate-600 hover:bg-brand-50 hover:text-brand-900 ' +
              (sidebarCollapsed ? 'lg:justify-center lg:px-2' : '')
            }
          >
            <Icon name="logout" />
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>
              Log out
            </span>
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-page px-4 md:px-8 py-4">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-2 lg:hidden"
          >
            <Icon name="menu" className="w-6 h-6" />
          </button>

          {isSuperAdmin ? (
            <div className="flex-1">
              <p className="font-bold text-ink">Platform Administration</p>
              <p className="text-xs text-slate-500">
                Manage the UniSphere platform
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSearch}
              className="flex-1 max-w-2xl flex items-center gap-3 bg-white border border-line rounded-full px-5 py-2.5 focus-within:ring-4 focus-within:ring-brand-500/15 focus-within:border-brand-500"
            >
              <Icon
                name="search"
                className="w-5 h-5 shrink-0 text-slate-400"
              />

              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search notes, courses, resources..."
                aria-label="Search resources"
                className="flex-1 min-w-0 bg-transparent text-sm focus:outline-none placeholder:text-slate-400"
              />
            </form>
          )}

          <span
            title={student.fullName}
            className="ml-auto w-10 h-10 shrink-0 rounded-full bg-brand-500 text-white font-bold flex items-center justify-center"
          >
            {student.fullName?.charAt(0).toUpperCase() || 'S'}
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
