
import { useEffect, useState } from 'react'
import { authHeader } from '../auth'
import { card, inputClass } from '../helpers'
import { Icon } from '../components/ui'

const API = 'http://localhost:5000/api'

function Reviews() {
  const [activeTab, setActiveTab] = useState('courses')

  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])

  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const [selectedCourse, setSelectedCourse] = useState(null)

  const [courseForm, setCourseForm] = useState({
    rating: '5',
    difficulty: '3',
    workload: '3',
    comment: '',
  })

  const [teacherForm, setTeacherForm] = useState({
    teacherName: '',
    teachingQuality: '5',
    difficulty: '3',
    workload: '3',
    comment: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadCourses() {
    const response = await fetch(`${API}/reviews/courses`, {
      headers: authHeader(),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not load courses')
    }

    setCourses(data)
  }

  async function loadTeachers() {
    const response = await fetch(`${API}/reviews/teachers`, {
      headers: authHeader(),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not load teacher reviews')
    }

    setTeachers(data)
  }

  async function loadData() {
    try {
      setLoading(true)
      setFailed(false)

      await Promise.all([
        loadCourses(),
        loadTeachers(),
      ])
    } catch (error) {
      console.log(error)
      setFailed(true)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function switchTab(tab) {
    setActiveTab(tab)
    setError('')
    setSuccess('')
    setSelectedCourse(null)
  }

  function updateCourseForm(event) {
    const { name, value } = event.target

    setCourseForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function updateTeacherForm(event) {
    const { name, value } = event.target

    setTeacherForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function submitCourseReview(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedCourse) return

    try {
      setActionLoading(true)

      const response = await fetch(
        `${API}/reviews/courses/${selectedCourse.id}`,
        {
          method: 'POST',
          headers: {
            ...authHeader(),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(courseForm),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not submit course review')
      }

      setSuccess('Your course review was submitted successfully.')

      setSelectedCourse(null)

      setCourseForm({
        rating: '5',
        difficulty: '3',
        workload: '3',
        comment: '',
      })

      await loadCourses()
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function submitTeacherReview(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!teacherForm.teacherName.trim()) {
      setError('Please enter the teacher name.')
      return
    }

    try {
      setActionLoading(true)

      const response = await fetch(`${API}/reviews/teachers`, {
        method: 'POST',
        headers: {
          ...authHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(teacherForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not submit teacher review')
      }

      setSuccess('Your teacher review was submitted successfully.')

      setTeacherForm({
        teacherName: '',
        teachingQuality: '5',
        difficulty: '3',
        workload: '3',
        comment: '',
      })

      await loadTeachers()
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  function RatingField({ label, name, value, onChange }) {
    return (
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          {label}
        </label>

        <select
          name={name}
          value={value}
          onChange={onChange}
          className={inputClass}
        >
          <option value="1">1 - Very low</option>
          <option value="2">2 - Low</option>
          <option value="3">3 - Average</option>
          <option value="4">4 - Good</option>
          <option value="5">5 - Excellent</option>
        </select>
      </div>
    )
  }

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">
          Course & Teacher Reviews
        </h1>

        <p className="text-slate-600 mt-1">
          Share your academic experience and learn from other students.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'courses', label: 'Course Reviews', icon: 'book' },
          { id: 'teachers', label: 'Teacher Reviews', icon: 'users' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchTab(tab.id)}
            className={
              'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ' +
              (activeTab === tab.id
                ? 'bg-brand-900 text-white'
                : 'bg-white border border-line text-slate-600 hover:bg-brand-50')
            }
          >
            <Icon name={tab.icon} className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p className="mt-4 rounded-xl bg-mint-100 px-4 py-3 text-sm text-mint-700">
          {success}
        </p>
      )}

      {loading && (
        <div className={'mt-5 p-5 animate-pulse ' + card}>
          Loading reviews...
        </div>
      )}

      {failed && !loading && (
        <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load reviews. Check that the server is running and refresh.
        </div>
      )}

      {!loading && !failed && activeTab === 'courses' && (
        <section className="mt-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-ink">
              Review your courses
            </h2>

            <p className="text-sm text-slate-600 mt-1">
              You can review courses from your current and previous semesters.
            </p>
          </div>

          {courses.length === 0 ? (
            <div className={'p-6 text-center ' + card}>
              <p className="font-bold text-ink">No courses available</p>
              <p className="mt-1 text-sm text-slate-600">
                Course outlines have not been added for your department yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => (
                <div key={course.id} className={'p-5 ' + card}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-brand-700">
                        {course.courseCode}
                      </p>

                      <h3 className="mt-1 font-bold text-ink">
                        {course.courseTitle}
                      </h3>
                    </div>

                    <span className="shrink-0 rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-semibold">
                      Semester {course.semester}
                    </span>
                  </div>

                  {course.credit != null && (
                    <p className="mt-2 text-xs text-slate-500">
                      {course.credit} credits
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
                    <span>
                      <Icon name="star" className="inline w-4 h-4 text-amber-500 mr-1" />
                      {course.averageRating ?? 'No ratings yet'}
                    </span>

                    <span>
                      {course.reviewCount} reviews
                    </span>
                  </div>

                  {Number(course.reviewCount) > 0 && (
                    <div className="mt-3 text-xs text-slate-500">
                      Difficulty: {course.averageDifficulty ?? '—'} / 5
                      <span className="mx-2">·</span>
                      Workload: {course.averageWorkload ?? '—'} / 5
                    </div>
                  )}

                  {Number(course.hasReviewed) === 1 ? (
                    <p className="mt-4 text-sm font-semibold text-mint-700">
                      <Icon name="check-circle" className="inline w-4 h-4 mr-1" />
                      You have reviewed this course
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourse(course)
                        setError('')
                        setSuccess('')
                      }}
                      className="mt-4 w-full rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold py-3 transition-colors"
                    >
                      Write a review
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {!loading && !failed && activeTab === 'teachers' && (
        <section className="mt-5 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Teacher ratings
            </h2>

            <p className="text-sm text-slate-600 mt-1">
              See anonymous ratings from students in your department.
            </p>
          </div>

          <form
            onSubmit={submitTeacherReview}
            className={'p-5 space-y-4 ' + card}
          >
            <h3 className="font-bold text-ink">
              Share your experience
            </h3>

            <div>
              <label className="block text-sm font-semibold text-ink mb-2">
                Teacher name
              </label>

              <input
                name="teacherName"
                value={teacherForm.teacherName}
                onChange={updateTeacherForm}
                placeholder="Enter teacher's name"
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <RatingField
                label="Teaching quality"
                name="teachingQuality"
                value={teacherForm.teachingQuality}
                onChange={updateTeacherForm}
              />

              <RatingField
                label="Difficulty"
                name="difficulty"
                value={teacherForm.difficulty}
                onChange={updateTeacherForm}
              />

              <RatingField
                label="Workload"
                name="workload"
                value={teacherForm.workload}
                onChange={updateTeacherForm}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink mb-2">
                Comment (optional)
              </label>

              <textarea
                name="comment"
                value={teacherForm.comment}
                onChange={updateTeacherForm}
                placeholder="Share your experience..."
                rows={3}
                maxLength={1000}
                className={inputClass + ' resize-y'}
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-xl bg-brand-900 hover:bg-brand-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {actionLoading ? 'Submitting...' : 'Submit teacher review'}
            </button>

            <p className="text-xs text-slate-500">
              Your identity will not be displayed with your review.
            </p>
          </form>

          <div>
            <h3 className="font-bold text-ink mb-3">
              Existing teacher ratings
            </h3>

            {teachers.length === 0 ? (
              <div className={'p-5 text-sm text-slate-500 ' + card}>
                No teacher reviews have been submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teachers.map((teacher) => (
                  <div key={teacher.teacherName} className={'p-5 ' + card}>
                    <h4 className="font-bold text-ink">
                      {teacher.teacherName}
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      {teacher.reviewCount} student reviews
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-slate-600">
                      <p>
                        Teaching quality:
                        <strong className="ml-2 text-ink">
                          {teacher.averageQuality} / 5
                        </strong>
                      </p>

                      <p>
                        Difficulty:
                        <strong className="ml-2 text-ink">
                          {teacher.averageDifficulty} / 5
                        </strong>
                      </p>

                      <p>
                        Workload:
                        <strong className="ml-2 text-ink">
                          {teacher.averageWorkload} / 5
                        </strong>
                      </p>
                    </div>

                    {teacher.comments && (
                      <div className="mt-4 border-t border-line pt-3">
                        <p className="text-xs font-bold text-slate-500 mb-2">
                          Anonymous comments
                        </p>

                        {teacher.comments.split('|||').filter(Boolean).map((comment, index) => (
                          <p
                            key={index}
                            className="mt-2 text-sm text-slate-600 whitespace-pre-wrap"
                          >
                            "{comment}"
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {selectedCourse && (
        <div className="fixed inset-0 z-[60] bg-ink/40 flex items-center justify-center p-4">
          <form
            onSubmit={submitCourseReview}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  Review course
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {selectedCourse.courseCode} · {selectedCourse.courseTitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="text-slate-400 hover:text-ink"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <RatingField
                label="Overall rating"
                name="rating"
                value={courseForm.rating}
                onChange={updateCourseForm}
              />

              <RatingField
                label="Difficulty"
                name="difficulty"
                value={courseForm.difficulty}
                onChange={updateCourseForm}
              />

              <RatingField
                label="Workload"
                name="workload"
                value={courseForm.workload}
                onChange={updateCourseForm}
              />

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Comment (optional)
                </label>

                <textarea
                  name="comment"
                  value={courseForm.comment}
                  onChange={updateCourseForm}
                  placeholder="Share your experience with this course..."
                  rows={4}
                  maxLength={1000}
                  className={inputClass + ' resize-y'}
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                className="rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {actionLoading ? 'Submitting...' : 'Submit review'}
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Your identity will remain anonymous.
            </p>
          </form>
        </div>
      )}
    </>
  )
}

export default Reviews
