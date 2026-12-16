import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'

export default function VideoPlayer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [video, setVideo] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/videos/${id}`)
      .then(r => setVideo(r.data))
      .catch(err => setError(err.response?.data?.message || 'Video not found'))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this video?')) return
    try {
      await api.delete(`/videos/${id}`)
      navigate('/videos')
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  const token = localStorage.getItem('token')
  // Stream directly from media service — proxy doesn't handle range requests reliably
  const streamUrl = `http://localhost:4002/videos/${id}/stream?token=${token}`

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <p className="text-red-400 text-lg">{error}</p>
      <Link to="/videos" className="text-purple-400 hover:text-purple-300">← Back to My Videos</Link>
    </div>
  )

  if (!video) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/videos" className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-white flex-1 truncate">{video.title}</h1>
        <Link to={`/videos/${id}/edit`} className="flex items-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors">
          <Pencil size={14} /> Edit
        </Link>
        <button onClick={handleDelete} className="flex items-center gap-1.5 bg-red-900/30 hover:bg-red-900/50 text-red-400 px-4 py-2 rounded-lg text-sm transition-colors">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      <div className="bg-black rounded-2xl overflow-hidden">
        <video
          controls
          autoPlay
          className="w-full max-h-[70vh]"
          src={streamUrl}
        >
          Your browser does not support the video tag.
        </video>
      </div>

      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <h2 className="text-white font-semibold text-lg">{video.title}</h2>
        {video.description && <p className="text-gray-400 mt-2">{video.description}</p>}
        <p className="text-gray-600 text-sm mt-3">Uploaded on {new Date(video.createdAt).toLocaleString()}</p>
      </div>
    </div>
  )
}
