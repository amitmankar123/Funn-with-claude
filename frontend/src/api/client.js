import axios from 'axios'
import { readSession } from './sessions'

// In production set VITE_API_URL to the backend origin (e.g. https://funn-with-claude.onrender.com).
// Left empty in development, so requests go through the Vite proxy.
export const API_ORIGIN = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Render's free tier sleeps when idle, so the first request can take ~50s to wake it.
const client = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 60000 })

/** Admin endpoints use the admin login; everything else uses the member login. */
const sessionKind = (url = '') => (url.startsWith('/admin') ? 'admin' : 'member')
const isLogin = (url = '') => /^\/auth\/(login|register|admin\/login)$/.test(url)

client.interceptors.request.use((config) => {
  const session = isLogin(config.url) ? null : readSession(sessionKind(config.url))
  if (session) config.headers.Authorization = `Bearer ${session.token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url ?? ''
    if (err.response?.status === 401 && !isLogin(url)) {
      window.dispatchEvent(new CustomEvent('auth:expired', { detail: sessionKind(url) }))
    }
    return Promise.reject(err)
  },
)

/** The message to show a person when a request fails. */
export function errorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message
  if (err?.response?.status === 403) return "This login doesn't have access to this page. Log out and log in again."
  if (err?.response) return `The server answered with an error (${err.response.status}). Try again.`
  return "Can't reach the server. Check that the backend is running (it may be waking up, try again in a minute)."
}

export function fieldErrors(err) {
  return err?.response?.data?.fieldErrors ?? {}
}

export default client
