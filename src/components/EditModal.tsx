'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { FileData } from '@/types'

interface EditModalProps {
  file: FileData
  onClose: () => void
  onUpdate: () => void
}

export default function EditModal({ file, onClose, onUpdate }: EditModalProps) {
  const [name, setName] = useState(file.name)
  const [description, setDescription] = useState(file.description || '')
  const [icon, setIcon] = useState<any>(null)
  const [newFile, setNewFile] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    let fileUrl = file.file_url
    if (newFile) {
      // Upload new file
      const fileExt = newFile.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      const { data: fileData, error: fileError } = await supabase.storage
        .from('files')
        .upload(fileName, newFile as any)

      if (fileError) {
        alert('Error uploading file: ' + fileError.message)
        setLoading(false)
        return
      }

      fileUrl = supabase.storage.from('files').getPublicUrl(fileName).data.publicUrl
    }

    let iconUrl = file.icon_url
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

    // Update database
    const { error } = await supabase
      .from('files')
      .update({
        name,
        description: description || null,
        file_url: fileUrl,
        icon_url: iconUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', file.id)

    if (error) {
      alert('Error updating file: ' + error.message)
    } else {
      onUpdate()
      onClose()
    }

    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
      <div className="bg-white p-6 rounded max-w-md w-full">
        <h3 className="text-lg font-bold mb-4">Edit File</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="File Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full p-2 border rounded"
          />
          <textarea
            placeholder="Description"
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
          <input
            type="file"
            onChange={(e) => setNewFile(e.target.files?.[0] || null)}
            className="w-full p-2 border rounded"
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update'}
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