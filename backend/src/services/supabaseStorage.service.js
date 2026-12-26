import crypto from 'node:crypto'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { env } from '../config/env.js'

let supabaseClient = null

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export function getSupabaseClient() {
  if (!env.supabaseUrl || !env.supabaseSecretKey) {
    throw createHttpError(500, 'Supabase Storage is not configured.')
  }

  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }

  return supabaseClient
}

export function buildStoragePath(userId, noteId, originalName) {
  const ext = path.extname(originalName || '').toLowerCase()
  const uniqueName = `${crypto.randomUUID()}${ext}`
  return `notes/${userId}/${noteId}/${uniqueName}`
}

export async function uploadBufferToSupabase(
  storagePath,
  buffer,
  contentType,
  { client = getSupabaseClient(), bucket = env.supabaseBucket } = {},
) {
  const { error } = await client.storage.from(bucket).upload(storagePath, buffer, {
    contentType,
    upsert: false,
  })

  if (error) {
    throw createHttpError(502, `Storage upload failed: ${error.message}`)
  }

  return { path: storagePath }
}

export async function createSignedDownloadUrl(
  storagePath,
  expiresInSeconds = 60,
  { client = getSupabaseClient(), bucket = env.supabaseBucket } = {},
) {
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(storagePath, expiresInSeconds)

  if (error || !data?.signedUrl) {
    throw createHttpError(502, 'Unable to generate download URL.')
  }

  return data.signedUrl
}

export async function downloadBufferFromSupabase(
  storagePath,
  { client = getSupabaseClient(), bucket = env.supabaseBucket } = {},
) {
  const { data, error } = await client.storage.from(bucket).download(storagePath)

  if (error || !data) {
    throw createHttpError(404, 'Document file not found in storage.')
  }

  const arrayBuffer = await data.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

export async function deleteObjectFromSupabase(
  storagePath,
  { client = getSupabaseClient(), bucket = env.supabaseBucket } = {},
) {
  if (!storagePath) {
    return false
  }

  const { error } = await client.storage.from(bucket).remove([storagePath])
  if (error) {
    throw createHttpError(502, `Storage deletion failed: ${error.message}`)
  }

  return true
}
