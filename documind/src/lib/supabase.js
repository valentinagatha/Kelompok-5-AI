import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
let supabaseConfigError = ''

function isServiceRoleKey(key) {
  if (/^(sb_secret_|service_role)/i.test(key)) return true

  const payload = key.split('.')[1]
  if (!payload) return false

  try {
    const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodedPayload).role === 'service_role'
  } catch {
    return false
  }
}

if (!supabaseUrl) {
  supabaseConfigError = 'VITE_SUPABASE_URL is missing. Set it to the HTTPS URL of your Supabase project.'
} else if (!supabaseAnonKey) {
  supabaseConfigError = 'VITE_SUPABASE_ANON_KEY is missing. Set it to a Supabase publishable or legacy anon key.'
} else if (isServiceRoleKey(supabaseAnonKey)) {
  supabaseConfigError = 'A Supabase secret/service_role key must never be used in a VITE_* variable. Use the publishable or legacy anon key.'
} else {
  try {
    const parsedUrl = new URL(supabaseUrl)
    if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname || parsedUrl.username || parsedUrl.password) {
      supabaseConfigError = 'VITE_SUPABASE_URL must be a valid HTTPS Supabase project URL.'
    }
  } catch {
    supabaseConfigError = 'VITE_SUPABASE_URL is not a valid URL. Set it to the HTTPS URL of your Supabase project.'
  }
}

export const isSupabaseConfigured = !supabaseConfigError
export { supabaseConfigError }

if (!isSupabaseConfigured) {
  console.error(`Supabase configuration error: ${supabaseConfigError}`)
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
