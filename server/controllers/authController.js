const bcrypt = require('bcryptjs')
const db = require('../config/db')

async function register(req, res) {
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
}

async function login(req, res) {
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
}

module.exports = { register, login }