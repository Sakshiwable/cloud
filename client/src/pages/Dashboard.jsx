import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { Video, HardDrive, Upload, Play } from 'lucide-react'

function formatBytes(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ totalVideos: 0, totalSize: 0 })
  const [recent, setRecent] = useState([])

  useEffect(() => {
    api.get('/videos/stats').then(r => setStats(r.data)).catch(() => {})
    api.get('/videos').then(r => setRecent(r.data.slice(0, 4))).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.username} 👋</h1>
        <p className="text-gray-400 mt-1">Here's an overview of your vault</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-center gap-4">
          <div className="bg-purple-600/20 p-3 rounded-xl">
            <Video className="text-purple-400" size={24} />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Videos</p>
            <p className="text-3xl font-bold text-white">{stats.totalVideos}</p>
          </div>
        </div>
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-center gap-4">
          <div className="bg-blue-600/20 p-3 rounded-xl">
            <HardDrive className="text-blue-400" size={24} />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Storage Used</p>
            <p className="text-3xl font-bold text-white">{formatBytes(stats.totalSize)}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Recent Videos</h2>
        <Link to="/videos" className="text-purple-400 hover:text-purple-300 text-sm">View all →</Link>
      </div>

      {recent.length === 0 ? (
        <div className="bg-gray-900 rounded-2xl p-12 border border-gray-800 text-center">
          <Video className="text-gray-600 mx-auto mb-4" size={48} />
          <p className="text-gray-400 mb-4">No videos yet. Upload your first video!</p>
          <Link to="/upload" className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            <Upload size={18} /> Upload Video
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recent.map(v => (
            <Link key={v._id} to={`/videos/${v._id}/play`} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-purple-600 transition-colors group">
              <div className="bg-gray-800 aspect-video flex items-center justify-center">
                <Play className="text-gray-600 group-hover:text-purple-400 transition-colors" size={32} />
              </div>
              <div className="p-3">
                <p className="text-white text-sm font-medium truncate">{v.title}</p>
                <p className="text-gray-500 text-xs mt-1">{new Date(v.createdAt).toLocaleDateString()}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
