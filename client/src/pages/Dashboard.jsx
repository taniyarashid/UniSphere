import { Link } from 'react-router-dom'
import { getStudent } from '../auth'
import { useResources } from '../useResources'
import { card, typeStyle, timeAgo } from '../helpers'
import { Icon, CountUp } from '../components/ui'

const features = [
  { title: 'Resources', text: 'Notes and study materials', icon: 'book', path: '/resources', tint: 'bg-brand-100', box: 'bg-brand-500' },
  { title: 'Guidance', text: 'Connect with seniors', icon: 'users', path: null, tint: 'bg-mint-100', box: 'bg-mint-700' },
  { title: 'Reviews', text: 'Courses and teachers', icon: 'star', path: null, tint: 'bg-peach-100', box: 'bg-peach-700' },
  { title: 'Complaints', text: 'Share concerns anonymously', icon: 'shield', path: null, tint: 'bg-brand-200', box: 'bg-brand-900' },
]

const panelTitle = 'font-bold text-lg text-ink border-l-4 border-brand-700 pl-3'

function Dashboard() {
  const student = getStudent()
  const { resources, loading, failed } = useResources()

  const rawName = student.fullName.split(' ')[0]
  const firstName = rawName.charAt(0).toUpperCase() + rawName.slice(1)
  const recent = resources.slice(0, 4)

  const counts = {}
  resources.forEach((item) => {
    counts[item.course] = (counts[item.course] || 0) + 1
  })
  const topCourses = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxCount = topCourses.length > 0 ? topCourses[0][1] : 1

  const stats = [
    { label: 'Resources', value: resources.length, icon: 'file', box: 'bg-brand-100 text-brand-700' },
    { label: 'Courses', value: Object.keys(counts).length, icon: 'book', box: 'bg-mint-100 text-mint-700' },
    { label: 'Universities', value: new Set(resources.map((item) => item.university)).size, icon: 'building', box: 'bg-peach-100 text-peach-700' },
  ]

  return (
    <>
      <section className="rise relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-100 to-brand-200 px-6 py-8 md:px-10 md:py-12">
        <div className="absolute right-6 inset-y-0 w-72 hidden md:block" aria-hidden="true">
          <span className="absolute right-0 top-6 w-44 h-44 rounded-full bg-white/50"></span>
          <span className="absolute right-28 bottom-3 w-24 h-24 rounded-full bg-brand-500/20"></span>
          <span className="bob absolute right-32 top-8 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-brand-700">
            <Icon name="book" className="w-7 h-7" />
          </span>
          <span className="bob absolute right-4 top-24 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-peach-700" style={{ animationDelay: '-1.5s' }}>
            <Icon name="star" className="w-7 h-7" />
          </span>
          <span className="bob absolute right-36 bottom-8 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-mint-700" style={{ animationDelay: '-3s' }}>
            <Icon name="file" className="w-7 h-7" />
          </span>
        </div>

        <div className="relative max-w-xl">
          <h1 className="text-3xl md:text-4xl font-extrabold text-ink">
            Welcome back, {firstName}! <span className="wave">👋</span>
          </h1>
          <p className="mt-3 text-slate-700">
            Find notes, share study material and keep up with your university community.
          </p>
          <Link
            to="/resources"
            className="inline-block mt-6 bg-brand-900 hover:bg-brand-700 text-white font-semibold rounded-full px-7 py-3 transition-colors"
          >
            Explore resources
          </Link>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {features.map((feature, index) => {
          const body = (
            <>
              <span className={'w-12 h-12 rounded-xl text-white flex items-center justify-center ' + feature.box}>
                <Icon name={feature.icon} className="w-6 h-6" />
              </span>
              <p className="mt-4 font-bold text-lg text-ink">{feature.title}</p>
              <p className="text-sm text-slate-600">{feature.text}</p>
              {!feature.path && (
                <span className="absolute right-4 top-4 text-xs font-semibold bg-white/70 text-slate-600 rounded-full px-2.5 py-1">
                  Coming soon
                </span>
              )}
            </>
          )
          const style = { animationDelay: 100 + index * 80 + 'ms' }
          const base = 'rise relative rounded-2xl p-5 ' + feature.tint

          return feature.path ? (
            <Link key={feature.title} to={feature.path} className={base + ' hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-900/10 transition'} style={style}>
              {body}
            </Link>
          ) : (
            <div key={feature.title} className={base} style={style}>
              {body}
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className={'rise p-5 ' + card} style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between">
            <h2 className={panelTitle}>Recently shared</h2>
            <Link to="/resources" className="text-sm font-semibold text-brand-700 hover:underline">
              View all
            </Link>
          </div>

          {loading && <p className="mt-4 text-sm text-slate-500">Loading...</p>}
          {failed && <p className="mt-4 text-sm text-red-700">Could not load resources. Is the server running?</p>}
          {!loading && !failed && recent.length === 0 && (
            <p className="mt-4 text-sm text-slate-600">Nothing has been approved yet.</p>
          )}

          <ul className="mt-3 divide-y divide-line">
            {recent.map((item) => {
              const type = typeStyle(item.resourceType)
              return (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <span className={'w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ' + type.box}>
                    <Icon name={type.icon} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.course}, {item.department} semester {item.semester}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">{timeAgo(item.createdAt)}</span>
                  <a
                    href={'http://localhost:5000/api/resources/' + item.id + '/download'}
                    aria-label={'Download ' + item.title}
                    className="shrink-0 p-2 rounded-lg text-brand-700 hover:bg-brand-100 transition-colors"
                  >
                    <Icon name="download" className="w-4 h-4" />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={'rise p-5 ' + card} style={{ animationDelay: '380ms' }}>
          <h2 className={panelTitle}>Popular courses</h2>

          {topCourses.length === 0 && (
            <p className="mt-4 text-sm text-slate-600">Courses appear here once notes are approved.</p>
          )}

          <ul className="mt-4 space-y-4">
            {topCourses.map(([course, count]) => (
              <li key={course}>
                <Link to={'/resources?search=' + encodeURIComponent(course)} className="block group">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-ink group-hover:text-brand-700 transition-colors">{course}</span>
                    <span className="text-slate-500">{count === 1 ? '1 resource' : count + ' resources'}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-brand-100 overflow-hidden">
                    <div className="bar h-full rounded-full bg-brand-500" style={{ width: (count / maxCount) * 100 + '%' }}></div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className={'rise p-5 ' + card} style={{ animationDelay: '460ms' }}>
            <h2 className={panelTitle}>Quick stats</h2>
            <ul className="mt-4 space-y-3">
              {stats.map((stat) => (
                <li key={stat.label} className="flex items-center gap-3">
                  <span className={'w-11 h-11 rounded-xl flex items-center justify-center ' + stat.box}>
                    <Icon name={stat.icon} className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-extrabold leading-none text-ink">
                      {loading ? 0 : <CountUp value={stat.value} />}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rise rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-white p-5" style={{ animationDelay: '540ms' }}>
            <p className="font-bold text-lg">Have notes to share?</p>
            <p className="text-sm text-brand-100 mt-1">An admin checks every file before it goes live.</p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 mt-4 bg-white text-brand-900 hover:bg-brand-100 text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors"
            >
              <Icon name="upload" className="w-4 h-4" />
              Upload a resource
            </Link>
          </section>
        </div>
      </div>
    </>
  )
}

export default Dashboard