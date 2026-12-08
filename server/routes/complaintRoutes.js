
const express = require('express')
const { verifyToken, requireRole } = require('../middleware/authMiddleware')

const {
  submitComplaint,
  trackComplaint,
  listMyComplaints,
  listComplaints,
  updateComplaint
} = require('../controllers/complaintController')

const router = express.Router()

// Students can submit complaints
router.post(
  '/complaints',
  verifyToken,
  requireRole('student'),
  submitComplaint
)

// Students can view their own complaint history
router.get(
  '/complaints/my',
  verifyToken,
  requireRole('student'),
  listMyComplaints
)

// Anyone with the tracking code can check complaint status
router.get('/complaints/track/:trackingCode', trackComplaint)

// Only university admins can manage complaints
router.get(
  '/admin/complaints',
  verifyToken,
  requireRole('university_admin'),
  listComplaints
)

router.patch(
  '/admin/complaints/:id',
  verifyToken,
  requireRole('university_admin'),
  updateComplaint
)

module.exports = router
