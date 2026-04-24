'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

interface UploadModalProps {
  onClose: () => void
  onUpload: () => void
}

export default function UploadModal({ onClose, onUpload }: UploadModalProps) {
  const { profile } = useAuth()
  const [file, setFile] = useState<any>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !profile) return

    setLoading(true)

    // Upload file to storage
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const { data: fileData, error: fileError } = await supabase.storage
      .from('files')
      .upload(fileName, file as any)

    if (fileError) {
      alert('Error uploading file: ' + fileError.message)
      setLoading(false)
      return
    }

    const fileUrl = supabase.storage.from('files').getPublicUrl(fileName).data.publicUrl

    let iconUrl = null
    if (icon) {
      const iconExt = icon.name.split('.').pop()
      const iconName = `icon-${Date.now()}.${iconExt}`
      const { data: iconData, error: iconError } = await supabase.storage
        .from('files')
        .upload(iconName, icon as any)

      if (!iconError) {
        iconUrl = supabase.storage.from('files').getPublicUrl(iconName).data.publicUrl
      }
    }

    // Insert into database
    const { error } = await supabase
      .from('files')
      .insert({
        name,
        description: description || null,
        uploader_id: profile.id,
        file_url: fileUrl,
        icon_url: iconUrl,
      })

    if (error) {
      alert('Error saving file: ' + error.message)
    } else {
      onUpload()
      onClose()
    }

    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white p-6 rounded max-w-md w-full">
        <h3 className="text-lg font-bold mb-4">Upload File</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
            className="w-full p-2 border rounded"
          />
          <input
            type="text"
            placeholder="File Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full p-2 border rounded"
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 border rounded"
            rows={3}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setIcon(e.target.files?.[0] || null)}
            className="w-full p-2 border rounded"
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Uploading...' : 'Upload'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}