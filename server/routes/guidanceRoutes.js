
const express = require('express')
const { verifyToken } = require('../middleware/authMiddleware')

const {
  listSeniors,
  sendMentorshipRequest,
  listMentorshipRequests,
  updateMentorshipRequest,
  listGuidanceMessages,
  sendGuidanceMessage
} = require('../controllers/guidanceController')

const router = express.Router()

// Find seniors
router.get('/guidance/seniors', verifyToken, listSeniors)

// Send mentorship request
router.post('/guidance/requests', verifyToken, sendMentorshipRequest)

// View sent and received requests
router.get('/guidance/requests', verifyToken, listMentorshipRequests)

// Accept or reject request
router.patch('/guidance/requests/:id', verifyToken, updateMentorshipRequest)

// View conversation messages
router.get('/guidance/requests/:id/messages', verifyToken, listGuidanceMessages)

// Send a conversation message
router.post('/guidance/requests/:id/messages', verifyToken, sendGuidanceMessage)

module.exports = router
