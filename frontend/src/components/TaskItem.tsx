import { useState } from 'react'
import type { Direction, Task } from '../types'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CancelIcon,
  ConfirmIcon,
  DeleteIcon,
  EditIcon,
} from './Icons'

interface Props {
  task: Task
  isFirst: boolean
  isLast: boolean
  onToggle: (task: Task) => void
  onRename: (task: Task, title: string) => void
  onDelete: (task: Task) => void
  onMove: (task: Task, direction: Direction) => void
}

export function TaskItem({ task, isFirst, isLast, onToggle, onRename, onDelete, onMove }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)

  const startEdit = () => {
    setDraft(task.title)
    setEditing(true)
  }

  const cancel = () => setEditing(false)

  const confirm = () => {
    const title = draft.trim()
    if (title && title !== task.title) onRename(task, title)
    setEditing(false)
  }

  return (
    <li className="task-row">
      <div className="card task">
        <input
          type="checkbox"
          className="task-check"
          checked={task.done}
          onChange={() => onToggle(task)}
        />

        {editing ? (
          <label className="task-edit">
            <span>Edite a sua tarefa</span>
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirm()
                if (e.key === 'Escape') cancel()
              }}
            />
          </label>
        ) : (
          <span className={`task-title ${task.done ? 'done' : ''}`}>{task.title}</span>
        )}

        <div className="task-actions">
          {editing ? (
            <>
              <button className="icon-btn" title="Cancelar" onClick={cancel}>
                <CancelIcon />
              </button>
              <span className="divider" />
              <button className="icon-btn" title="Salvar" onClick={confirm}>
                <ConfirmIcon />
              </button>
            </>
          ) : (
            <>
              <button className="icon-btn" title="Editar" onClick={startEdit}>
                <EditIcon />
              </button>
              <span className="divider" />
              <button className="icon-btn" title="Excluir" onClick={() => onDelete(task)}>
                <DeleteIcon />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="move">
        <button disabled={isFirst} title="Subir" onClick={() => onMove(task, 'up')}>
          <ArrowUpIcon size={14} />
        </button>
        <button disabled={isLast} title="Descer" onClick={() => onMove(task, 'down')}>
          <ArrowDownIcon size={14} />
        </button>
      </div>
    </li>
  )
}