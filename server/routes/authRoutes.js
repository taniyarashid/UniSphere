const express = require('express')
const { getUniversities, register, login } = require('../controllers/authController')

const router = express.Router()

router.get('/universities', getUniversities)
router.post('/register', register)
router.post('/login', login)

module.exports = router