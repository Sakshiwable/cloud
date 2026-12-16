const multer = require('multer')
const path = require('path')
const { v4: uuidv4 } = require('uuid')

const MAX_SIZE = 500 * 1024 * 1024 // 500MB

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true)
    else cb(new Error('Invalid file type. Only video files allowed.'))
  }
})

module.exports = upload
