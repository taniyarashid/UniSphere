
const db = require('../config/db')

// Get all universities
const listUniversities = async (req, res) => {
  try {
    const [universities] = await db.query(
      `SELECT id, name, short_name
       FROM universities
       ORDER BY name ASC`
    )

    res.json(universities)
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Failed to load universities.' })
  }
}

// Add a new university
const addUniversity = async (req, res) => {
  try {
    const name = req.body.name?.trim()
    const shortName = req.body.shortName?.trim()

    if (!name || !shortName) {
      return res.status(400).json({
        message: 'University name and short name are required.'
      })
    }

    if (name.length > 150 || shortName.length > 20) {
      return res.status(400).json({
        message: 'University name or short name is too long.'
      })
    }

    const [result] = await db.query(
      `INSERT INTO universities (name, short_name)
       VALUES (?, ?)`,
      [name, shortName]
    )

    res.status(201).json({
      message: 'University added successfully.',
      university: {
        id: result.insertId,
        name,
        short_name: shortName
      }
    })
  } catch (error) {
    console.log(error)

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'This university name or short name already exists.'
      })
    }

    res.status(500).json({
      message: 'Failed to add university.'
    })
  }
}

module.exports = {
  listUniversities,
  addUniversity
}
