import { useEffect, useState, type FormEvent } from 'react'
import { api } from './api'
import { TaskItem } from './components/TaskItem'
import type { Direction, Task } from './types'

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [error, setError] = useState<string | null>(null)

  const run = async (action: () => Promise<void>) => {
    try {
      setError(null)
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado')
    }
  }

  useEffect(() => {
    run(async () => setTasks(await api.list()))
  }, [])

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    run(async () => {
      const created = await api.create(title)
      setTasks((prev) => [...prev, created])
      setNewTitle('')
    })
  }

  const replace = (updated: Task) =>
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))

  const handleToggle = (task: Task) =>
    run(async () => replace(await api.update(task.id, { done: !task.done })))

  const handleRename = (task: Task, title: string) =>
    run(async () => replace(await api.update(task.id, { title })))

  const handleDelete = (task: Task) =>
    run(async () => {
      await api.remove(task.id)
      setTasks((prev) => prev.filter((t) => t.id !== task.id))
    })

  const handleMove = (task: Task, direction: Direction) =>
    run(async () => setTasks(await api.move(task.id, direction)))

  return (
    <main className="container">
      <section className="card header">
        <h1>Lista de Tarefas</h1>
        <form onSubmit={handleAdd} className="add-form">
          <input
            placeholder="Adicione uma tarefa"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <button type="submit" className="text-btn">
            Adicionar
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <ul className="task-list">
        {tasks.map((task, index) => (
          <TaskItem
            key={task.id}
            task={task}
            isFirst={index === 0}
            isLast={index === tasks.length - 1}
            onToggle={handleToggle}
            onRename={handleRename}
            onDelete={handleDelete}
            onMove={handleMove}
          />
        ))}
      </ul>
    </main>
  )
}