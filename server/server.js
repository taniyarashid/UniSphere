
const express = require('express')
const cors = require('cors')
require('dotenv').config()
const db = require('./config/db')

const authRoutes = require('./routes/authRoutes')
const resourceRoutes = require('./routes/resourceRoutes')
const adminRoutes = require('./routes/adminRoutes')
const guidanceRoutes = require('./routes/guidanceRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const complaintRoutes = require('./routes/complaintRoutes')
const superAdminRoutes = require('./routes/superAdminRoutes')

if (!process.env.JWT_SECRET) {
  console.log('JWT_SECRET is missing in .env file')
  process.exit(1)
}

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.use('/api', authRoutes)
app.use('/api', resourceRoutes)
app.use('/api', adminRoutes)
app.use('/api', guidanceRoutes)
app.use('/api', reviewRoutes)
app.use('/api', complaintRoutes)
app.use('/api', superAdminRoutes)

app.get('/api/health', (req, res) => {
  res.json({ message: 'UniSphere server is running' })
})

app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM students')
    res.json(rows[0])
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Database is not reachable' })
  }
})

app.use((error, req, res, next) => {
  console.log(error)

  if (error instanceof require('multer').MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size must not exceed 10 MB.' })
    }
    return res.status(400).json({ message: 'File upload failed.' })
  }

  if (error.message.startsWith('Unsupported file type')) {
    return res.status(400).json({ message: error.message })
  }

  res.status(500).json({ message: 'Server error' })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
