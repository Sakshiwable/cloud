require('dotenv').config()
const express = require('express')
const cors = require('cors')
const proxy = require('express-http-proxy')

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))

// Proxy /api/auth -> auth-service
app.use('/api/auth', proxy(process.env.AUTH_SERVICE_URL, {
  proxyReqPathResolver: req => '/auth' + req.url,
}))

// Proxy /api/videos -> media-service
app.use('/api/videos', proxy(process.env.MEDIA_SERVICE_URL, {
  proxyReqPathResolver: req => '/videos' + req.url,
  parseReqBody: false, // required for multipart/form-data streaming
}))

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.listen(process.env.PORT, () => console.log(`API Gateway running on port ${process.env.PORT}`))
