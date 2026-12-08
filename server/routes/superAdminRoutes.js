
const express = require('express')
const { verifyToken, requireRole } = require('../middleware/authMiddleware')

const {
  listUniversities,
  addUniversity
} = require('../controllers/superAdminController')

const router = express.Router()

router.get(
  '/super-admin/universities',
  verifyToken,
  requireRole('super_admin'),
  listUniversities
)

router.post(
  '/super-admin/universities',
  verifyToken,
  requireRole('super_admin'),
  addUniversity
)

module.exports = router
