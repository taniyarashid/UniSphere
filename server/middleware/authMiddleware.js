const jwt = require('jsonwebtoken')

// checks the token and puts the logged in user in req.user
function verifyToken(req, res, next) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in first' })
  }

  try {
    const token = header.split(' ')[1]
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Session expired, please log in again' })
  }
}

// only allow some roles, example: requireRole('university_admin', 'super_admin')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You are not allowed to do this' })
    }
    next()
  }
}

module.exports = { verifyToken, requireRole }