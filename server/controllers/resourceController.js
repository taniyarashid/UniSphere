const path = require('path')
const db = require('../config/db')

async function uploadResource(req, res) {
  const { title, description, course, department, semester, batch, resourceType } = req.body

  if (!req.file) {
    return res.status(400).json({ message: 'Please choose a file' })
  }

  if (!title || !course || !department || !semester || !batch || !resourceType) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  try {
    // uploader and university come from the token, not from the form
    // status is pending until an admin approves it
    await db.query(
      `INSERT INTO resources
        (title, description, course, department, semester, batch, resource_type, file_name, uploaded_by, university_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [title, description || null, course, department, semester, batch, resourceType, req.file.filename, req.user.id, req.user.universityId]
    )

    res.status(201).json({ message: 'Uploaded. It will appear after an admin approves it.' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

async function listResources(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT r.id, r.title, r.description, r.course, r.department, r.semester,
              r.batch, r.resource_type AS resourceType, r.file_name AS fileName,
              r.created_at AS createdAt, s.full_name AS uploadedBy,
              u.short_name AS university
       FROM resources r
       JOIN students s ON r.uploaded_by = s.id
       JOIN universities u ON r.university_id = u.id
       WHERE r.status = 'approved'
       ORDER BY r.created_at DESC`
    )
    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

async function downloadResource(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT file_name, title FROM resources WHERE id = ? AND status = 'approved'",
      [req.params.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Resource not found' })
    }

    const fileName = rows[0].file_name
    const extension = path.extname(fileName)
    const downloadName = rows[0].title + extension

    res.download(path.join(__dirname, '..', 'uploads', fileName), downloadName)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = { uploadResource, listResources, downloadResource }