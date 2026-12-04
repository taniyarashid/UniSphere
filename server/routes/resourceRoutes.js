const express = require('express')
const upload = require('../middleware/uploadMiddleware')
const { verifyToken } = require('../middleware/authMiddleware')
const { uploadResource, listResources, downloadResource } = require('../controllers/resourceController')

const router = express.Router()

// verifyToken comes first so a file is never saved for a user who is not logged in
router.post('/resources', verifyToken, upload.single('file'), uploadResource)
router.get('/resources', verifyToken, listResources)
router.get('/resources/:id/download', downloadResource)

module.exports = router