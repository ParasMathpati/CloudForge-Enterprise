import { useState, type FormEvent } from 'react'
import { X, Loader2 } from 'lucide-react'
import { createTask, type Task, type TaskPriority } from '../services/taskService'

interface Props {
  onClose: () => void
  onCreated: (task: Task) => void
}

export default function CreateTaskModal({ onClose, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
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
      const task = await createTask({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        due_date: dueDate || null,
      })

      onCreated(task)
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
          : 'Unable to create task. Please try again.'

      setError(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={event => {
      if (event.target === event.currentTarget && !saving) onClose()
    }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div>
            <h2 id="task-modal-title">Create new task</h2>
            <p>Add a task to your workspace.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} disabled={saving} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <label htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            maxLength={200}
            required
            autoFocus
          />

          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            value={description}
            onChange={event => setDescription(event.target.value)}
            placeholder="Add some details..."
            rows={4}
          />

          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={event => setPriority(event.target.value as TaskPriority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <label htmlFor="task-due-date">Due date</label>
          <input
            id="task-due-date"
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
              {saving ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
