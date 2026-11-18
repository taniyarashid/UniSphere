const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.get('/api/health', (req, res) => {
  res.json({ message: 'UniSphere server is running' })
})

const db = require('./db')

app.get('/api/db-test', async (req, res) => {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM students')
  res.json(rows[0])
})

const bcrypt = require('bcryptjs')

app.post('/api/register', async (req, res) => {
  const { fullName, email, password, studentId, department, semester } = req.body

  if (!fullName || !email || !password || !studentId || !department || !semester) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)

    await db.query(
      'INSERT INTO students (full_name, email, password_hash, student_id, department, semester) VALUES (?, ?, ?, ?, ?, ?)',
      [fullName, email, passwordHash, studentId, department, semester]
    )

    res.status(201).json({ message: 'Registration successful' })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email or student ID already registered' })
    }
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  try {
    const [rows] = await db.query('SELECT * FROM students WHERE email = ?', [email])

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Wrong email or password' })
    }

    const student = rows[0]
    const passwordMatches = await bcrypt.compare(password, student.password_hash)

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Wrong email or password' })
    }

    res.json({
      message: 'Login successful',
      student: {
        id: student.id,
        fullName: student.full_name,
        email: student.email,
        studentId: student.student_id,
        department: student.department,
        semester: student.semester,
        role: student.role,
      },
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
})

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname)
    cb(null, uniqueName)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
})

app.post('/api/resources', upload.single('file'), async (req, res) => {
  const { title, description, course, department, semester, batch, resourceType, uploadedBy } = req.body

  if (!req.file) {
    return res.status(400).json({ message: 'Please choose a file' })
  }

  if (!title || !course || !department || !semester || !batch || !resourceType || !uploadedBy) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  try {
    await db.query(
      'INSERT INTO resources (title, description, course, department, semester, batch, resource_type, file_name, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description || null, course, department, semester, batch, resourceType, req.file.filename, uploadedBy]
    )

    res.status(201).json({ message: 'Resource uploaded successfully' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/resources', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.title, r.description, r.course, r.department, r.semester,
              r.batch, r.resource_type AS resourceType, r.file_name AS fileName,
              r.created_at AS createdAt, s.full_name AS uploadedBy
       FROM resources r
       JOIN students s ON r.uploaded_by = s.id
       ORDER BY r.created_at DESC`
    )
    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/resources/:id/download', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT file_name, title FROM resources WHERE id = ?', [req.params.id])

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Resource not found' })
    }

    const fileName = rows[0].file_name
    const extension = path.extname(fileName)
    const downloadName = rows[0].title + extension

    res.download(path.join(__dirname, 'uploads', fileName), downloadName)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
})

const PORT = 5000

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})