const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
  // Accept token from Authorization header or query param (for video streaming)
  const auth = req.headers.authorization
  const queryToken = req.query.token
  const token = (auth && auth.startsWith('Bearer ')) ? auth.split(' ')[1] : queryToken
  if (!token) return res.status(401).json({ message: 'No token' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}
