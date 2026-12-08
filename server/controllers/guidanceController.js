
const db = require('../config/db')

// Find seniors from the logged-in student's university and department
async function listSeniors(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT id, full_name AS fullName, department, semester
       FROM students
       WHERE university_id = ?
         AND department = (
           SELECT department FROM students WHERE id = ?
         )
         AND semester > (
           SELECT semester FROM students WHERE id = ?
         )
         AND id != ?
       ORDER BY semester ASC, full_name ASC`,
      [req.user.universityId, req.user.id, req.user.id, req.user.id]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Send a mentorship request to a senior
async function sendMentorshipRequest(req, res) {
  try {
    const { seniorId, question } = req.body

    if (
      !seniorId ||
      !question ||
      typeof question !== 'string' ||
      !question.trim()
    ) {
      return res.status(400).json({
        message: 'Senior and question are required'
      })
    }

    if (Number(seniorId) === Number(req.user.id)) {
      return res.status(400).json({
        message: 'You cannot send a request to yourself'
      })
    }

    const [seniors] = await db.query(
      `SELECT senior.id
       FROM students AS junior
       JOIN students AS senior
         ON senior.university_id = junior.university_id
        AND senior.department = junior.department
       WHERE junior.id = ?
         AND senior.id = ?
         AND senior.semester > junior.semester`,
      [req.user.id, seniorId]
    )

    if (seniors.length === 0) {
      return res.status(403).json({
        message: 'This student is not an eligible senior'
      })
    }

    const [existing] = await db.query(
      `SELECT id FROM mentorship_requests
       WHERE junior_id = ?
         AND senior_id = ?
         AND status = 'pending'`,
      [req.user.id, seniorId]
    )

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'You already have a pending request with this senior'
      })
    }

    await db.query(
      `INSERT INTO mentorship_requests
       (junior_id, senior_id, question)
       VALUES (?, ?, ?)`,
      [req.user.id, seniorId, question.trim()]
    )

    res.status(201).json({
      message: 'Mentorship request sent successfully'
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// List sent and received mentorship requests
async function listMentorshipRequests(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT
         mr.id,
         mr.junior_id AS juniorId,
         mr.senior_id AS seniorId,
         mr.question,
         mr.status,
         mr.created_at AS createdAt,
         junior.full_name AS juniorName,
         senior.full_name AS seniorName,
         CASE
           WHEN mr.junior_id = ? THEN 'sent'
           ELSE 'received'
         END AS requestType
       FROM mentorship_requests AS mr
       JOIN students AS junior ON junior.id = mr.junior_id
       JOIN students AS senior ON senior.id = mr.senior_id
       WHERE (mr.junior_id = ? OR mr.senior_id = ?)
         AND junior.university_id = ?
         AND senior.university_id = ?
       ORDER BY mr.created_at DESC`,
      [
        req.user.id,
        req.user.id,
        req.user.id,
        req.user.universityId,
        req.user.universityId
      ]
    )

    res.json(rows)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Accept or reject a mentorship request
async function updateMentorshipRequest(req, res) {
  try {
    const { status } = req.body
    const { id } = req.params

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be accepted or rejected'
      })
    }

    const [result] = await db.query(
      `UPDATE mentorship_requests AS mr
       JOIN students AS junior ON junior.id = mr.junior_id
       JOIN students AS senior ON senior.id = mr.senior_id
       SET mr.status = ?
       WHERE mr.id = ?
         AND mr.senior_id = ?
         AND mr.status = 'pending'
         AND junior.university_id = ?
         AND senior.university_id = ?
         AND junior.department = senior.department
         AND senior.semester > junior.semester`,
      [
        status,
        id,
        req.user.id,
        req.user.universityId,
        req.user.universityId
      ]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Pending mentorship request not found'
      })
    }

    res.json({
      message: `Mentorship request ${status} successfully`
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Check whether the logged-in student belongs to an accepted conversation
async function getAcceptedRequest(requestId, userId, universityId) {
  const [rows] = await db.query(
    `SELECT mr.id
     FROM mentorship_requests AS mr
     JOIN students AS junior ON junior.id = mr.junior_id
     JOIN students AS senior ON senior.id = mr.senior_id
     WHERE mr.id = ?
       AND (mr.junior_id = ? OR mr.senior_id = ?)
       AND mr.status = 'accepted'
       AND junior.university_id = ?
       AND senior.university_id = ?
       AND junior.department = senior.department`,
    [requestId, userId, userId, universityId, universityId]
  )

  return rows.length > 0
}

// Get messages from an accepted mentorship conversation
async function listGuidanceMessages(req, res) {
  try {
    const { id } = req.params

    const allowed = await getAcceptedRequest(
      id,
      req.user.id,
      req.user.universityId
    )

    if (!allowed) {
      return res.status(403).json({
        message: 'You cannot access this conversation'
      })
    }

    const [messages] = await db.query(
      `SELECT
         gm.id,
         gm.request_id AS requestId,
         gm.sender_id AS senderId,
         gm.message,
         gm.created_at AS createdAt,
         s.full_name AS senderName
       FROM guidance_messages AS gm
       JOIN students AS s ON s.id = gm.sender_id
       WHERE gm.request_id = ?
       ORDER BY gm.created_at ASC`,
      [id]
    )

    res.json(messages)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

// Send a message in an accepted mentorship conversation
async function sendGuidanceMessage(req, res) {
  try {
    const { id } = req.params
    const { message } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        message: 'Message cannot be empty'
      })
    }

    const allowed = await getAcceptedRequest(
      id,
      req.user.id,
      req.user.universityId
    )

    if (!allowed) {
      return res.status(403).json({
        message: 'You cannot send a message in this conversation'
      })
    }

    const [result] = await db.query(
      `INSERT INTO guidance_messages
       (request_id, sender_id, message)
       VALUES (?, ?, ?)`,
      [id, req.user.id, message.trim()]
    )

    res.status(201).json({
      message: 'Message sent successfully',
      messageId: result.insertId
    })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server error' })
  }
}

module.exports = {
  listSeniors,
  sendMentorshipRequest,
  listMentorshipRequests,
  updateMentorshipRequest,
  listGuidanceMessages,
  sendGuidanceMessage,
}
