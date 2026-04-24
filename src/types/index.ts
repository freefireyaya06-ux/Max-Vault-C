export interface User {
  id: string
  name: string
  handle: string
  role: 'user' | 'admin' | 'owner'
  admin_key?: string
  created_at: string
}

export interface FileData {
  id: string
  name: string
  description?: string
  uploader_id: string
  file_url: string
  icon_url?: string
  created_at: string
  updated_at: string
  uploader?: User
}