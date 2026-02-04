import { projectId, publicAnonKey } from './supabase'

const API_BASE = `https://${projectId}.supabase.co/functions/v1/server/make-server-ec0a85fe`

export interface Document {
  id: string
  name: string
  type: string
  size: number
  uploadDate: string
  status: 'processing' | 'ready' | 'error'
  chunkCount: number
}

export interface ChatMessage {
  query: string
  response: string
  sources: string[]
  timestamp: Date
}

export async function uploadDocument(file: File, accessToken: string): Promise<Document> {
  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('fileName', file.name)

    const response = await fetch(`${API_BASE}/documents/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      body: formData
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || 'Upload failed')
    }

    return data.document
  } catch (error) {
    console.error('Upload document error:', error)
    throw error
  }
}

export async function getDocuments(accessToken: string): Promise<Document[]> {
  try {
    const response = await fetch(`${API_BASE}/documents`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch documents')
    }

    return data.documents
  } catch (error) {
    console.error('Get documents error:', error)
    throw error
  }
}

export async function deleteDocument(documentId: string, accessToken: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE}/documents/${documentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || 'Delete failed')
    }
  } catch (error) {
    console.error('Delete document error:', error)
    throw error
  }
}

export async function sendChatMessage(
  message: string, 
  settings: any, 
  accessToken: string,
  sessionId?: string,
  questionId?: string
): Promise<{ response: string; sessionId: string; metadata?: any }> {
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({ 
        message, 
        settings, 
        sessionId,
        questionId
      })
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || 'Chat request failed')
    }

    return {
      response: data.response,
      sessionId: data.sessionId,
      metadata: data.metadata
    }
  } catch (error) {
    console.error('Chat error:', error)
    throw error
  }
}