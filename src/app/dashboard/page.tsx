'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { FileData as File } from '@/types'
import Link from 'next/link'
import UploadModal from '@/components/UploadModal'
import Menu from '@/components/Menu'

export default function Dashboard() {
  const { profile, signOut } = useAuth()
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    fetchFiles()
  }, [])

  const fetchFiles = async () => {
    const { data, error } = await supabase
      .from('files')
      .select(`
        *,
        uploader:users(name, handle)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching files:', error)
    } else {
      setFiles(data || [])
    }
    setLoading(false)
  }

  if (!profile) {
    return <div>Please log in</div>
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Max Vault</h1>
        <div className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="p-2 border rounded"
          />
          <button
            onClick={() => setShowUpload(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Upload File
          </button>
          <Menu profile={profile} signOut={signOut} />
        </div>
      </header>
      <main className="p-4">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {files
              .filter(file => 
                file.name.toLowerCase().includes(search.toLowerCase()) ||
                file.description?.toLowerCase().includes(search.toLowerCase())
              )
              .map((file) => (
              <div key={file.id} className="bg-white p-4 rounded shadow">
                {file.icon_url && (
                  <img src={file.icon_url} alt="Icon" className="w-16 h-16 mb-2" />
                )}
                <h3 className="font-bold">{file.name}</h3>
                <p className="text-sm text-gray-600">{file.description}</p>
                <p className="text-xs text-gray-500">By @{file.uploader?.handle}</p>
                <Link href={`/file/${file.id}`} className="text-blue-500 hover:underline">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUpload={fetchFiles} />}
    </div>
  )
}