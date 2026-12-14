import type { Direction, Task } from './types'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) throw new Error(`Erro ${res.status} ao chamar ${path}`)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const api = {
  list: () => request<Task[]>('/tasks'),
  create: (title: string) =>
    request<Task>('/tasks', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id: number, data: Partial<Pick<Task, 'title' | 'done'>>) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
  move: (id: number, direction: Direction) =>
    request<Task[]>(`/tasks/${id}/move`, {
      method: 'POST',
      body: JSON.stringify({ direction }),
    }),
}