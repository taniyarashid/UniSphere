const path = require('path')
const db = require('../config/db')

// pending resources of the admin's own university only
async function listPending(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.title, r.description, r.course, r.department, r.semester,
              r.batch, r.resource_type AS resourceType, r.created_at AS createdAt,
              s.full_name AS uploadedBy, s.student_id AS uploaderStudentId
       FROM resources r
       JOIN students s ON r.uploaded_by = s.id
       WHERE r.status = 'pending' AND r.university_id = ?
       ORDER BY r.created_at ASC`,
      [req.user.universityId]
    )
    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// approve or reject one resource
async function reviewResource(req, res) {
  const { status } = req.body

  if (status !== 'approved' && status !== 'rejected') {
    return res.status(400).json({ message: 'Status must be approved or rejected' })
  }

  try {
    const [result] = await db.query(
      "UPDATE resources SET status = ? WHERE id = ? AND university_id = ? AND status = 'pending'",
      [status, req.params.id, req.user.universityId]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Resource not found or already reviewed' })
    }

    res.json({ message: 'Resource ' + status })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// lets the admin open the file before deciding
async function viewFile(req, res) {
  try {
    const [rows] = await db.query(
      'SELECT file_name FROM resources WHERE id = ? AND university_id = ?',
      [req.params.id, req.user.universityId]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Resource not found' })
    }

    res.sendFile(path.join(__dirname, '..', 'uploads', rows[0].file_name))
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = { listPending, reviewResource, viewFile }