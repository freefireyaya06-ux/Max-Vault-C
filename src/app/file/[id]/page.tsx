'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { FileData as File } from '@/types'
import EditModal from '@/components/EditModal'

export default function FilePage() {
  const { id } = useParams()
  const { profile } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (id) fetchFile(id as string)
  }, [id])

  const fetchFile = async (fileId: string) => {
    const { data, error } = await supabase
      .from('files')
      .select(`
        *,
        uploader:users(name, handle)
      `)
      .eq('id', fileId)
      .single()

    if (error) {
      console.error('Error fetching file:', error)
    } else {
      setFile(data)
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!file || !profile) return
    if (profile.role !== 'owner' && file.uploader_id !== profile.id) return

    if (confirm('Are you sure you want to delete this file?')) {
      const { error } = await supabase
        .from('files')
        .delete()
        .eq('id', file.id)

      if (error) {
        alert('Error deleting file: ' + error.message)
      } else {
        router.push('/dashboard')
      }
    }
  }

  const canEdit = profile && (profile.role === 'owner' || file?.uploader_id === profile.id)

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  if (!file) {
    return <div>File not found</div>
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
        {file.icon_url && (
          <img src={file.icon_url} alt="Icon" className="w-24 h-24 mb-4" />
        )}
        <h1 className="text-3xl font-bold mb-2">{file.name}</h1>
        <p className="text-gray-600 mb-4">{file.description}</p>
        <p className="text-sm text-gray-500 mb-4">Uploaded by @{file.uploader?.handle}</p>
        <div className="flex space-x-4 mb-4">
          <a
            href={file.file_url}
            download
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Download
          </a>
          {canEdit && (
            <>
              <button
                onClick={() => setShowEdit(true)}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Delete
              </button>
            </>
          )}
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="text-blue-500 hover:underline"
        >
          Back to Dashboard
        </button>
      </div>
      {showEdit && <EditModal file={file} onClose={() => setShowEdit(false)} onUpdate={() => fetchFile(file.id)} />}
    </div>
  )
}