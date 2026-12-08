
const db = require('../config/db')

// Get courses the student is allowed to review
async function listCoursesForReview(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT
        co.id,
        co.course_code AS courseCode,
        co.course_title AS courseTitle,
        co.semester,
        co.credit,
        COUNT(cr.id) AS reviewCount,
        ROUND(AVG(cr.rating), 1) AS averageRating,
        ROUND(AVG(cr.difficulty), 1) AS averageDifficulty,
        ROUND(AVG(cr.workload), 1) AS averageWorkload,
        MAX(CASE WHEN cr.student_id = ? THEN 1 ELSE 0 END) AS hasReviewed
       FROM students s
       JOIN course_outlines co
         ON co.university_id = s.university_id
        AND co.department = s.department
        AND co.semester <= s.semester
       LEFT JOIN course_reviews cr ON cr.course_id = co.id
       WHERE s.id = ?
       GROUP BY co.id
       ORDER BY co.semester DESC, co.course_code`,
      [req.user.id, req.user.id]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Submit a course review
async function addCourseReview(req, res) {
  const { rating, difficulty, workload, comment } = req.body
  const courseId = Number(req.params.courseId)

  if (!Number.isInteger(courseId) || courseId < 1) {
    return res.status(400).json({ message: 'Invalid course' })
  }

  const values = [rating, difficulty, workload]
  if (!values.every(value => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 5)) {
    return res.status(400).json({ message: 'Ratings must be between 1 and 5' })
  }

  if (comment != null && (typeof comment !== 'string' || comment.length > 1000)) {
    return res.status(400).json({ message: 'Comment must be 1000 characters or fewer' })
  }

  try {
    const [courses] = await db.query(
      `SELECT co.id
       FROM course_outlines co
       JOIN students s
         ON s.university_id = co.university_id
        AND s.department = co.department
       WHERE co.id = ?
         AND s.id = ?
         AND co.semester <= s.semester`,
      [courseId, req.user.id]
    )

    if (courses.length === 0) {
      return res.status(403).json({
        message: 'You can only review courses from your own department and current or previous semesters'
      })
    }

    await db.query(
      `INSERT INTO course_reviews
       (student_id, course_id, rating, difficulty, workload, comment)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        courseId,
        Number(rating),
        Number(difficulty),
        Number(workload),
        comment?.trim() || null
      ]
    )

    res.status(201).json({ message: 'Course review submitted successfully' })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You have already reviewed this course' })
    }

    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// List anonymous teacher ratings for the student's university and department
async function listTeacherReviews(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT
        teacher_name AS teacherName,
        COUNT(*) AS reviewCount,
        ROUND(AVG(teaching_quality), 1) AS averageQuality,
        ROUND(AVG(difficulty), 1) AS averageDifficulty,
        ROUND(AVG(workload), 1) AS averageWorkload,
        GROUP_CONCAT(
          CASE WHEN comment IS NOT NULL AND comment != '' THEN comment END
          ORDER BY created_at DESC
          SEPARATOR '|||'
        ) AS comments
       FROM teacher_ratings
       WHERE university_id = ?
         AND department = (
           SELECT department FROM students WHERE id = ?
         )
       GROUP BY teacher_name
       ORDER BY teacher_name`,
      [req.user.universityId, req.user.id]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Submit an anonymous teacher rating
async function addTeacherReview(req, res) {
  const { teacherName, teachingQuality, difficulty, workload, comment } = req.body

  if (typeof teacherName !== 'string' || !teacherName.trim() || teacherName.trim().length > 100) {
    return res.status(400).json({ message: 'Enter a valid teacher name' })
  }

  const values = [teachingQuality, difficulty, workload]
  if (!values.every(value => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 5)) {
    return res.status(400).json({ message: 'Ratings must be between 1 and 5' })
  }

  if (comment != null && (typeof comment !== 'string' || comment.length > 1000)) {
    return res.status(400).json({ message: 'Comment must be 1000 characters or fewer' })
  }

  try {
    const [students] = await db.query(
      'SELECT university_id, department FROM students WHERE id = ?',
      [req.user.id]
    )

    if (students.length === 0) {
      return res.status(404).json({ message: 'Student not found' })
    }

    await db.query(
      `INSERT INTO teacher_ratings
       (student_id, university_id, department, teacher_name,
        teaching_quality, difficulty, workload, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        students[0].university_id,
        students[0].department,
        teacherName.trim(),
        Number(teachingQuality),
        Number(difficulty),
        Number(workload),
        comment?.trim() || null
      ]
    )

    res.status(201).json({ message: 'Teacher review submitted successfully' })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You have already reviewed this teacher' })
    }

    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = {
  listCoursesForReview,
  addCourseReview,
  listTeacherReviews,
  addTeacherReview
}
