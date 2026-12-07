
const express = require('express')
const upload = require('../middleware/uploadMiddleware')
const { verifyToken } = require('../middleware/authMiddleware')
const {
  uploadResource,
  listResources,
  downloadResource,
  addBookmark,
  removeBookmark,
  listBookmarks,
} = require('../controllers/resourceController')

const router = express.Router()

// resource routes
router.post('/resources', verifyToken, upload.single('file'), uploadResource)
router.get('/resources', verifyToken, listResources)
router.get('/resources/:id/download', downloadResource)

// bookmark routes
router.get('/bookmarks', verifyToken, listBookmarks)
router.post('/resources/:id/bookmark', verifyToken, addBookmark)
router.delete('/resources/:id/bookmark', verifyToken, removeBookmark)

module.exports = router
