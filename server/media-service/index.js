require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const app = express()
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4000'], credentials: true }))
app.use(express.json())

app.use('/videos', require('./routes/videos'))

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Media Service: MongoDB connected')
    app.listen(process.env.PORT, () => console.log(`Media Service running on port ${process.env.PORT}`))
  })
  .catch(err => { console.error(err); process.exit(1) })
