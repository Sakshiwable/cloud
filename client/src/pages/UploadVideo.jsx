import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { mediaApi } from '../api/axios'
import { Upload, Film, X, CheckCircle } from 'lucide-react'

export default function UploadVideo() {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({ title: '', description: '' })
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleFile = e => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.type.startsWith('video/')) return setError('Please select a valid video file')
    if (f.size > 500 * 1024 * 1024) return setError('File size must be under 500MB')
    setFile(f)
    setError('')
    if (!form.title) setForm(prev => ({ ...prev, title: f.name.replace(/\.[^/.]+$/, '') }))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!file) return setError('Please select a video file')
    if (!form.title.trim()) return setError('Title is required')
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('video', file)
      fd.append('title', form.title)
      fd.append('description', form.description)
      await mediaApi.post('/videos/upload', fd, {
        onUploadProgress: e => setProgress(Math.round((e.loaded * 100) / e.total)),
      })
      setDone(true)
      setTimeout(() => navigate('/videos'), 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (done) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <CheckCircle className="text-green-400" size={64} />
      <p className="text-white text-xl font-semibold">Upload successful!</p>
      <p className="text-gray-400">Redirecting to My Videos...</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Upload Video</h1>
        <p className="text-gray-400 mt-1">Add a new video to your private vault</p>
      </div>

      {error && <div className="p-3 bg-red-900/40 border border-red-700 rounded-lg text-red-400 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div
          onClick={() => fileRef.current.click()}
          className="bg-gray-900 border-2 border-dashed border-gray-700 hover:border-purple-500 rounded-2xl p-10 text-center cursor-pointer transition-colors"
        >
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={handleFile} />
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <Film className="text-purple-400" size={28} />
              <div className="text-left">
                <p className="text-white font-medium">{file.name}</p>
                <p className="text-gray-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
              <button type="button" onClick={e => { e.stopPropagation(); setFile(null) }} className="ml-2 text-gray-500 hover:text-red-400">
                <X size={18} />
              </button>
            </div>
          ) : (
            <>
              <Upload className="text-gray-600 mx-auto mb-3" size={40} />
              <p className="text-gray-300 font-medium">Click to select a video</p>
              <p className="text-gray-500 text-sm mt-1">MP4, WebM, OGG, MOV, AVI — max 500MB</p>
            </>
          )}
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Title <span className="text-red-400">*</span></label>
          <input
            type="text"
            required
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="Enter video title"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors resize-none"
            placeholder="Optional description..."
          />
        </div>

        {uploading && (
          <div>
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Uploading...</span><span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading || !file}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Upload size={18} />
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>
      </form>
    </div>
  )
}
