const express = require('express')
const upload = require('../middleware/uploadMiddleware')
const { uploadResource, listResources, downloadResource } = require('../controllers/resourceController')

const router = express.Router()

router.post('/resources', upload.single('file'), uploadResource)
router.get('/resources', listResources)
router.get('/resources/:id/download', downloadResource)

module.exports = router