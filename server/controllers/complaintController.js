
const crypto = require('crypto')
const db = require('../config/db')

// Submit a complaint and privately link it to the logged-in student
async function submitComplaint(req, res) {
  const { category, description } = req.body

  if (typeof category !== 'string' || !category.trim()) {
    return res.status(400).json({ message: 'Please select a complaint category' })
  }

  if (typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ message: 'Please describe your complaint' })
  }

  if (category.trim().length > 50) {
    return res.status(400).json({ message: 'Category is too long' })
  }

  if (description.trim().length > 5000) {
    return res.status(400).json({ message: 'Complaint must not exceed 5000 characters' })
  }

  try {
    const studentId = req.user.id
    const universityId = req.user.universityId

    if (!studentId || !universityId) {
      return res.status(400).json({ message: 'Student or university information is missing' })
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const trackingCode =
        'CMP-' + crypto.randomBytes(5).toString('hex').toUpperCase()

      try {
        await db.query(
          `INSERT INTO complaints
           (tracking_code, student_id, university_id, category, description)
           VALUES (?, ?, ?, ?, ?)`,
          [
            trackingCode,
            studentId,
            universityId,
            category.trim(),
            description.trim()
          ]
        )

        return res.status(201).json({
          message: 'Complaint submitted successfully',
          trackingCode
        })
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          continue
        }

        throw error
      }
    }

    return res.status(500).json({
      message: 'Could not generate a tracking code. Please try again.'
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Track a complaint using its tracking code
async function trackComplaint(req, res) {
  try {
    const trackingCode = req.params.trackingCode.trim().toUpperCase()

    const [rows] = await db.query(
      `SELECT tracking_code AS trackingCode,
              category, description, status,
              response, created_at AS createdAt,
              updated_at AS updatedAt
       FROM complaints
       WHERE tracking_code = ?`,
      [trackingCode]
    )

    if (rows.length === 0) {
      return res.status(404).json({
        message: 'Complaint not found. Check your tracking code.'
      })
    }

    res.json(rows[0])
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// List only the logged-in student's complaints
async function listMyComplaints(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT tracking_code AS trackingCode,
              category, description, status,
              response, created_at AS createdAt,
              updated_at AS updatedAt
       FROM complaints
       WHERE student_id = ? AND university_id = ?
       ORDER BY created_at DESC`,
      [req.user.id, req.user.universityId]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// List complaints belonging to the admin's university
// Student identity is deliberately not included.
async function listComplaints(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT id, tracking_code AS trackingCode,
              category, description, status, response,
              created_at AS createdAt,
              updated_at AS updatedAt
       FROM complaints
       WHERE university_id = ?
       ORDER BY created_at DESC`,
      [req.user.universityId]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Update complaint status and response
async function updateComplaint(req, res) {
  const { status, response } = req.body

  const allowedStatuses = ['submitted', 'under_review', 'resolved']

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid complaint status' })
  }

  if (response !== undefined && response !== null && typeof response !== 'string') {
    return res.status(400).json({ message: 'Invalid response' })
  }

  if (response && response.length > 5000) {
    return res.status(400).json({ message: 'Response must not exceed 5000 characters' })
  }

  try {
    const [result] = await db.query(
      `UPDATE complaints
       SET status = ?, response = ?
       WHERE id = ? AND university_id = ?`,
      [
        status,
        response ? response.trim() : null,
        req.params.id,
        req.user.universityId
      ]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Complaint not found' })
    }

    res.json({ message: 'Complaint updated successfully' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = {
  submitComplaint,
  trackComplaint,
  listMyComplaints,
  listComplaints,
  updateComplaint
}
