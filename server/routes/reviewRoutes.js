
const express = require('express')
const { verifyToken } = require('../middleware/authMiddleware')

const {
  listCoursesForReview,
  addCourseReview,
  listTeacherReviews,
  addTeacherReview
} = require('../controllers/reviewController')

const router = express.Router()

router.get('/reviews/courses', verifyToken, listCoursesForReview)
router.post('/reviews/courses/:courseId', verifyToken, addCourseReview)

router.get('/reviews/teachers', verifyToken, listTeacherReviews)
router.post('/reviews/teachers', verifyToken, addTeacherReview)

module.exports = router
