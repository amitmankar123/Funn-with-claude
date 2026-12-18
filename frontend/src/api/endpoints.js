import client from './client'

const data = (p) => p.then((r) => r.data)

export const authApi = {
  register: (body) => data(client.post('/auth/register', body)),
  login: (body) => data(client.post('/auth/login', body)),
  adminLogin: (body) => data(client.post('/auth/admin/login', body)),
  me: () => data(client.get('/auth/me')),
}

export const publicApi = {
  plans: () => data(client.get('/plans')),
  programs: () => data(client.get('/programs')),
  program: (slug) => data(client.get(`/programs/${slug}`)),
}

export const memberApi = {
  subscribe: (planId) => data(client.post('/subscriptions', { planId })),
  card: () => data(client.get('/subscriptions/me/card')),
  history: () => data(client.get('/subscriptions/me')),
  chatState: () => data(client.get('/chat/state')),
  chatMessages: () => data(client.get('/chat/messages')),
}

export const adminApi = {
  stats: () => data(client.get('/admin/stats')),
  members: (search) => data(client.get('/admin/members', { params: search ? { search } : {} })),
  deleteMember: (id) => data(client.delete(`/admin/members/${id}`)),
  subscriptions: () => data(client.get('/admin/subscriptions')),
  cancelSubscription: (id) => data(client.patch(`/admin/subscriptions/${id}/cancel`)),
  plans: () => data(client.get('/admin/plans')),
  updatePlan: (id, body) => data(client.put(`/admin/plans/${id}`, body)),
  conversations: () => data(client.get('/admin/chat/conversations')),
  chatMessages: (memberId) => data(client.get(`/admin/chat/conversations/${memberId}/messages`)),
}
