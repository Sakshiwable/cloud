const router = require('express').Router()
const fs = require('fs')
const path = require('path')
const Video = require('../models/Video')
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')

const UPLOADS_DIR = path.join(__dirname, '../uploads')

// Upload
router.post('/upload', auth, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No video file provided' })
    const { title, description } = req.body
    if (!title) return res.status(400).json({ message: 'Title is required' })
    const video = await Video.create({
      title,
      description: description || '',
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      owner: req.user.id,
    })
    res.status(201).json(video)
  } catch (err) {
    if (req.file) fs.unlink(path.join(UPLOADS_DIR, req.file.filename), () => {})
    res.status(500).json({ message: err.message })
  }
})

// List user's videos
router.get('/', auth, async (req, res) => {
  try {
    const { search } = req.query
    const query = { owner: req.user.id }
    if (search) query.title = { $regex: search, $options: 'i' }
    const videos = await Video.find(query).sort({ createdAt: -1 })
    res.json(videos)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Dashboard stats
router.get('/stats', auth, async (req, res) => {
  try {
    const videos = await Video.find({ owner: req.user.id })
    const totalSize = videos.reduce((sum, v) => sum + (v.size || 0), 0)
    res.json({ totalVideos: videos.length, totalSize })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Get single video metadata (owner only)
router.get('/:id', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return res.status(404).json({ message: 'Video not found' })
    if (video.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    res.json(video)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Stream video (owner only)
router.get('/:id/stream', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return res.status(404).json({ message: 'Video not found' })
    if (video.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' })

    const filePath = path.join(UPLOADS_DIR, video.filename)
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' })

    const stat = fs.statSync(filePath)
    const fileSize = stat.size
    const range = req.headers.range

    if (range) {
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-')
      const start = parseInt(startStr, 10)
      const end = endStr ? parseInt(endStr, 10) : fileSize - 1
      const chunkSize = end - start + 1
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': video.mimetype || 'video/mp4',
      })
      fs.createReadStream(filePath, { start, end }).pipe(res)
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': video.mimetype || 'video/mp4',
      })
      fs.createReadStream(filePath).pipe(res)
    }
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Edit video (owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return res.status(404).json({ message: 'Video not found' })
    if (video.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    const { title, description } = req.body
    if (title) video.title = title
    if (description !== undefined) video.description = description
    await video.save()
    res.json(video)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Delete video (owner only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
    if (!video) return res.status(404).json({ message: 'Video not found' })
    if (video.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    const filePath = path.join(UPLOADS_DIR, video.filename)
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    await video.deleteOne()
    res.json({ message: 'Video deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
