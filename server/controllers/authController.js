
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../config/db')

async function getUniversities(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT id, name, short_name AS shortName FROM universities ORDER BY name'
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

async function register(req, res) {
  const {
    fullName,
    email,
    password,
    studentId,
    department,
    semester,
    universityId
  } = req.body

  if (!fullName || !email || !password || !studentId || !department || !semester || !universityId) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email' })
  }

  if (!/^\d{3}-\d{3}-\d{3}$/.test(studentId)) {
    return res.status(400).json({ message: 'Student ID must look like 241-115-058' })
  }

  if (!Number.isInteger(Number(semester)) || semester < 1 || semester > 12) {
    return res.status(400).json({ message: 'Semester must be between 1 and 12' })
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)

    // Public registration always creates a student account.
    await db.query(
      `INSERT INTO students
       (full_name, email, password_hash, student_id, department, semester, university_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [fullName, email, passwordHash, studentId, department, semester, universityId]
    )

    res.status(201).json({ message: 'Registration successful' })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email or student ID already registered' })
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Please select a valid university' })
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
    const [rows] = await db.query(
      `SELECT s.*, u.name AS university_name
       FROM students s
       LEFT JOIN universities u ON s.university_id = u.id
       WHERE s.email = ?`,
      [email]
    )

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Wrong email or password' })
    }

    const account = rows[0]

    const passwordMatches = await bcrypt.compare(
      password,
      account.password_hash
    )

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Wrong email or password' })
    }

    // Only Super Admin can have no university assigned.
    if (account.role !== 'super_admin' && !account.university_id) {
      return res.status(403).json({
        message: 'This account is not assigned to a university'
      })
    }

    const token = jwt.sign(
      {
        id: account.id,
        role: account.role,
        universityId: account.university_id
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      message: 'Login successful',
      token,
      student: {
        id: account.id,
        fullName: account.full_name,
        email: account.email,
        studentId: account.student_id,
        department: account.department,
        semester: account.semester,
        role: account.role,
        universityId: account.university_id,
        universityName: account.university_name
      }
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = { getUniversities, register, login }
