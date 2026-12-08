
import { Link } from 'react-router-dom'
import { getStudent } from '../auth'
import { useResources } from '../useResources'
import { card, typeStyle, timeAgo } from '../helpers'
import { Icon, CountUp } from '../components/ui'

const features = [
  {
    title: 'Resources',
    text: 'Explore notes and study materials',
    icon: 'book',
    path: '/resources',
    tint: 'bg-brand-100',
    box: 'bg-brand-500',
  },
  {
    title: 'Guidance',
    text: 'Connect and learn from seniors',
    icon: 'users',
    path: '/guidance',
    tint: 'bg-mint-100',
    box: 'bg-mint-700',
  },
  {
    title: 'Reviews',
    text: 'Explore course and teacher reviews',
    icon: 'star',
    path: '/reviews',
    tint: 'bg-peach-100',
    box: 'bg-peach-700',
  },
  {
    title: 'Complaints',
    text: 'Share your concerns confidentially',
    icon: 'shield',
    path: '/complaints',
    tint: 'bg-brand-200',
    box: 'bg-brand-900',
  },
]

const panelTitle =
  'font-bold text-lg text-ink border-l-4 border-brand-700 pl-3'

function Dashboard() {
  const student = getStudent()
  const { resources, loading, failed } = useResources()

  const fullName = student?.fullName || 'Student'
  const firstName = fullName.trim().split(' ')[0]

  const recent = resources.slice(0, 4)

  // Count resources by course
  const counts = {}

  resources.forEach((item) => {
    const course = item.course?.trim()

    if (course) {
      counts[course] = (counts[course] || 0) + 1
    }
  })

  const topCourses = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  const maxCount = topCourses.length > 0 ? topCourses[0][1] : 1

  // Count universities represented in the resource list
  const universities = new Set(
    resources
      .map((item) => item.universityName || item.university)
      .filter(Boolean)
  )

  const stats = [
    {
      label: 'Resources',
      value: resources.length,
      icon: 'file',
      box: 'bg-brand-100 text-brand-700',
    },
    {
      label: 'Courses',
      value: Object.keys(counts).length,
      icon: 'book',
      box: 'bg-mint-100 text-mint-700',
    },
    {
      label: 'Universities',
      value: universities.size,
      icon: 'building',
      box: 'bg-peach-100 text-peach-700',
    },
  ]

  return (
    <>
      {/* Welcome section */}
      <section className="rise relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-100 to-brand-200 px-6 py-8 md:px-10 md:py-12">
        <div
          className="absolute right-6 inset-y-0 w-72 hidden md:block"
          aria-hidden="true"
        >
          <span className="absolute right-0 top-6 w-44 h-44 rounded-full bg-white/50"></span>
          <span className="absolute right-28 bottom-3 w-24 h-24 rounded-full bg-brand-500/20"></span>

          <span className="bob absolute right-32 top-8 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-brand-700">
            <Icon name="book" className="w-7 h-7" />
          </span>

          <span
            className="bob absolute right-4 top-24 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-peach-700"
            style={{ animationDelay: '-1.5s' }}
          >
            <Icon name="star" className="w-7 h-7" />
          </span>

          <span
            className="bob absolute right-36 bottom-8 w-14 h-14 rounded-2xl bg-white shadow-lg shadow-brand-900/10 flex items-center justify-center text-mint-700"
            style={{ animationDelay: '-3s' }}
          >
            <Icon name="file" className="w-7 h-7" />
          </span>
        </div>

        <div className="relative max-w-xl">
          <h1 className="text-3xl md:text-4xl font-extrabold text-ink">
            Welcome back, {firstName}! <span className="wave">👋</span>
          </h1>

          <p className="mt-3 text-slate-700">
            Find notes, share study material and stay connected with your
            university community.
          </p>

          <Link
            to="/resources"
            className="inline-block mt-6 bg-brand-900 hover:bg-brand-700 text-white font-semibold rounded-full px-7 py-3 transition-colors"
          >
            Explore resources
          </Link>
        </div>
      </section>

      {/* Main feature shortcuts */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {features.map((feature, index) => (
          <Link
            key={feature.title}
            to={feature.path}
            className={
              'rise relative rounded-2xl p-5 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-900/10 transition ' +
              feature.tint
            }
            style={{ animationDelay: 100 + index * 80 + 'ms' }}
          >
            <span
              className={
                'w-12 h-12 rounded-xl text-white flex items-center justify-center ' +
                feature.box
              }
            >
              <Icon name={feature.icon} className="w-6 h-6" />
            </span>

            <p className="mt-4 font-bold text-lg text-ink">
              {feature.title}
            </p>

            <p className="text-sm text-slate-600">{feature.text}</p>

            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
              Explore
              <Icon name="arrow-right" className="w-4 h-4" />
            </span>
          </Link>
        ))}
      </div>

      {/* Dashboard information */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recently shared resources */}
        <section
          className={'rise p-5 ' + card}
          style={{ animationDelay: '300ms' }}
        >
          <div className="flex items-center justify-between">
            <h2 className={panelTitle}>Recently shared</h2>

            <Link
              to="/resources"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {loading && (
            <p className="mt-4 text-sm text-slate-500">
              Loading resources...
            </p>
          )}

          {failed && (
            <p className="mt-4 text-sm text-red-700">
              Could not load resources. Please check your connection.
            </p>
          )}

          {!loading && !failed && recent.length === 0 && (
            <p className="mt-4 text-sm text-slate-600">
              No approved resources are available yet.
            </p>
          )}

          <ul className="mt-3 divide-y divide-line">
            {recent.map((item) => {
              const type = typeStyle(item.resourceType || '')

              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3 py-3"
                >
                  <span
                    className={
                      'w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ' +
                      type.box
                    }
                  >
                    <Icon name={type.icon} className="w-5 h-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">
                      {item.title || 'Untitled resource'}
                    </p>

                    <p className="text-xs text-slate-500 truncate">
                      {item.course || 'General'} · {item.department || 'N/A'}
                    </p>

                    <p className="text-xs text-slate-500">
                      Semester {item.semester || 'N/A'}
                    </p>
                  </div>

                  <span className="text-xs text-slate-500 shrink-0">
                    {item.createdAt ? timeAgo(item.createdAt) : ''}
                  </span>

                  <a
                    href={
                      'http://localhost:5000/api/resources/' +
                      item.id +
                      '/download'
                    }
                    aria-label={'Download ' + (item.title || 'resource')}
                    className="shrink-0 p-2 rounded-lg text-brand-700 hover:bg-brand-100 transition-colors"
                  >
                    <Icon name="download" className="w-4 h-4" />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>

        {/* Popular courses */}
        <section
          className={'rise p-5 ' + card}
          style={{ animationDelay: '380ms' }}
        >
          <h2 className={panelTitle}>Popular courses</h2>

          {loading && (
            <p className="mt-4 text-sm text-slate-500">
              Loading course information...
            </p>
          )}

          {!loading && topCourses.length === 0 && (
            <p className="mt-4 text-sm text-slate-600">
              Courses appear here once resources are approved.
            </p>
          )}

          <ul className="mt-4 space-y-4">
            {topCourses.map(([course, count]) => (
              <li key={course}>
                <Link
                  to={'/resources?search=' + encodeURIComponent(course)}
                  className="block group"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-ink group-hover:text-brand-700 transition-colors">
                      {course}
                    </span>

                    <span className="text-slate-500">
                      {count === 1 ? '1 resource' : count + ' resources'}
                    </span>
                  </div>

                  <div className="mt-1.5 h-2.5 rounded-full bg-brand-100 overflow-hidden">
                    <div
                      className="bar h-full rounded-full bg-brand-500"
                      style={{
                        width: (count / maxCount) * 100 + '%',
                      }}
                    ></div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Quick stats and upload shortcut */}
        <div className="space-y-6">
          <section
            className={'rise p-5 ' + card}
            style={{ animationDelay: '460ms' }}
          >
            <h2 className={panelTitle}>Quick stats</h2>

            <ul className="mt-4 space-y-3">
              {stats.map((stat) => (
                <li
                  key={stat.label}
                  className="flex items-center gap-3"
                >
                  <span
                    className={
                      'w-11 h-11 rounded-xl flex items-center justify-center ' +
                      stat.box
                    }
                  >
                    <Icon name={stat.icon} className="w-5 h-5" />
                  </span>

                  <div>
                    <p className="text-2xl font-extrabold leading-none text-ink">
                      {loading ? '—' : <CountUp value={stat.value} />}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {stat.label}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="rise rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 text-white p-5"
            style={{ animationDelay: '540ms' }}
          >
            <p className="font-bold text-lg">Have notes to share?</p>

            <p className="text-sm text-brand-100 mt-1">
              An admin reviews every file before it becomes available to
              students.
            </p>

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
