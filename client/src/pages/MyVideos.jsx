import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Play, Pencil, Trash2, Search, Upload, Video } from 'lucide-react'

export default function MyVideos() {
  const [videos, setVideos] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  const fetchVideos = async (q = '') => {
    setLoading(true)
    try {
      const { data } = await api.get('/videos', { params: q ? { search: q } : {} })
      setVideos(data)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { fetchVideos() }, [])

  const handleSearch = e => {
    e.preventDefault()
    fetchVideos(search)
  }

  const handleDelete = async id => {
    if (!confirm('Delete this video? This cannot be undone.')) return
    setDeleting(id)
    try {
      await api.delete(`/videos/${id}`)
      setVideos(prev => prev.filter(v => v._id !== id))
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
    setDeleting(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Videos</h1>
          <p className="text-gray-400 mt-1">{videos.length} video{videos.length !== 1 ? 's' : ''} in your vault</p>
        </div>
        <Link to="/upload" className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors text-sm">
          <Upload size={16} /> Upload New
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-500" size={18} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search videos..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
        <button type="submit" className="bg-gray-800 hover:bg-gray-700 text-white px-5 py-3 rounded-lg transition-colors text-sm font-medium">
          Search
        </button>
        {search && (
          <button type="button" onClick={() => { setSearch(''); fetchVideos() }} className="bg-gray-800 hover:bg-gray-700 text-gray-400 px-4 py-3 rounded-lg transition-colors text-sm">
            Clear
          </button>
        )}
      </form>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden animate-pulse">
              <div className="bg-gray-800 aspect-video" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-800 rounded w-3/4" />
                <div className="h-3 bg-gray-800 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-gray-900 rounded-2xl p-12 border border-gray-800 text-center">
          <Video className="text-gray-600 mx-auto mb-4" size={48} />
          <p className="text-gray-400 mb-4">{search ? 'No videos match your search.' : 'No videos yet. Upload your first video!'}</p>
          {!search && (
            <Link to="/upload" className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
              <Upload size={18} /> Upload Video
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map(v => (
            <div key={v._id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-gray-700 transition-colors group">
              <Link to={`/videos/${v._id}/play`} className="block bg-gray-800 aspect-video flex items-center justify-center">
                <Play className="text-gray-600 group-hover:text-purple-400 transition-colors" size={36} />
              </Link>
              <div className="p-4">
                <p className="text-white font-medium truncate">{v.title}</p>
                {v.description && <p className="text-gray-500 text-sm mt-1 line-clamp-2">{v.description}</p>}
                <p className="text-gray-600 text-xs mt-2">{new Date(v.createdAt).toLocaleDateString()}</p>
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/videos/${v._id}/play`}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Play size={14} /> Play
                  </Link>
                  <Link
                    to={`/videos/${v._id}/edit`}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Pencil size={14} /> Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(v._id)}
                    disabled={deleting === v._id}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-red-900/20 hover:bg-red-900/40 text-red-400 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={14} /> {deleting === v._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
