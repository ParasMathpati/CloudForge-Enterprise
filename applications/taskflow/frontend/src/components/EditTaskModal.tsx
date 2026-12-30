import { useState, type FormEvent } from 'react'
import { X, Loader2 } from 'lucide-react'
import {
  updateTask,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../services/taskService'

interface Props {
  task: Task
  onClose: () => void
  onUpdated: (task: Task) => void
}

export default function EditTaskModal({ task, onClose, onUpdated }: Props) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState<TaskPriority>(task.priority)
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [dueDate, setDueDate] = useState(
    task.due_date ? task.due_date.slice(0, 10) : ''
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('Task title is required.')
      return
    }

    setSaving(true)

    try {
      const updated = await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status,
        due_date: dueDate || null,
      })

      onUpdated(updated)
    } catch (err: unknown) {
      const message =
        typeof err === 'object' && err !== null &&
        'response' in err &&
        typeof err.response === 'object' &&
        err.response !== null &&
        'data' in err.response &&
        typeof err.response.data === 'object' &&
        err.response.data !== null &&
        'message' in err.response.data
          ? String(err.response.data.message)
          : 'Unable to update task. Please try again.'

      setError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay">
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="edit-task-title">
        <div className="modal-heading">
          <div>
            <h2 id="edit-task-title">Edit task</h2>
            <p>Update your task details and status.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} disabled={saving} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <label htmlFor="edit-title">Task title</label>
          <input
            id="edit-title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            maxLength={200}
            required
          />

          <label htmlFor="edit-description">Description</label>
          <textarea
            id="edit-description"
            value={description}
            onChange={event => setDescription(event.target.value)}
            rows={4}
          />

          <label htmlFor="edit-priority">Priority</label>
          <select
            id="edit-priority"
            value={priority}
            onChange={event => setPriority(event.target.value as TaskPriority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label htmlFor="edit-status">Status</label>
          <select
            id="edit-status"
            value={status}
            onChange={event => setStatus(event.target.value as TaskStatus)}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <label htmlFor="edit-due-date">Due date</label>
          <input
            id="edit-due-date"
            type="date"
            value={dueDate}
            onChange={event => setDueDate(event.target.value)}
          />

          {error && <div className="auth-error" role="alert">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="filter-button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? <Loader2 className="spinner" size={16} /> : null}
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
