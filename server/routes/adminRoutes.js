const express = require('express')
const { verifyToken, requireRole } = require('../middleware/authMiddleware')
const { listPending, reviewResource, viewFile } = require('../controllers/adminController')

const router = express.Router()

// every route under /api/admin needs a logged in admin
router.use('/admin', verifyToken, requireRole('university_admin', 'super_admin'))

router.get('/admin/resources/pending', listPending)
router.patch('/admin/resources/:id', reviewResource)
router.get('/admin/resources/:id/file', viewFile)

module.exports = router