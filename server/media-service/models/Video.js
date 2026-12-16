const mongoose = require('mongoose')

const videoSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  filename:    { type: String, required: true },
  originalName:{ type: String },
  size:        { type: Number, default: 0 },
  mimetype:    { type: String },
  owner:       { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
}, { timestamps: true })

module.exports = mongoose.model('Video', videoSchema)
