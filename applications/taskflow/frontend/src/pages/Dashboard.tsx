import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckSquare, LayoutDashboard, ListTodo, Clock3, CheckCircle2,
  Plus, Search, Bell, CalendarDays, LogOut, AlertCircle, Pencil, Trash2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getTasks, deleteTask, type Task } from '../services/taskService'
import '../App.css'
import CreateTaskModal from '../components/CreateTaskModal'
import EditTaskModal from '../components/EditTaskModal'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [tasks, setTasks] = useState<Task[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
const [showCreateModal, setShowCreateModal] = useState(false)
const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null)
const [statusFilter, setStatusFilter] = useState<'all' | Task['status']>('all')
const [priorityFilter, setPriorityFilter] = useState<'all' | Task['priority']>('all')
const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'due_date'>('newest')
  useEffect(() => {
    let active = true

    async function loadTasks() {
      try {
        const response = await getTasks()
        if (active) setTasks(response)
      } catch {
        if (active) setError('Unable to load tasks. Please check that the backend is running.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTasks()
    return () => { active = false }
  }, [])

const filteredTasks = useMemo(() => {
  const query = search.trim().toLowerCase()

  return tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description || '').toLowerCase().includes(query)

    const matchesStatus =
      statusFilter === 'all' || task.status === statusFilter

    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })
}, [tasks, search, statusFilter, priorityFilter])
const sortedTasks = useMemo(() => {
  return [...filteredTasks].sort((a, b) => {
    if (sortOrder === 'newest') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    }

    if (sortOrder === 'oldest') {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    }

    if (!a.due_date) return 1
    if (!b.due_date) return -1

    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  })
}, [filteredTasks, sortOrder])
  const total = tasks.length
  const completed = tasks.filter(task => task.status === 'completed').length
  const pending = tasks.filter(task => task.status === 'pending').length
  const inProgress = tasks.filter(task => task.status === 'in_progress').length

  const handleLogout = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  const handleDeleteTask = async (task: Task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    )

    if (!confirmed) return

    setError('')
    setDeletingTaskId(task.id)

    try {
      await deleteTask(task.id)
      setTasks(currentTasks =>
        currentTasks.filter(item => item.id !== task.id)
      )
    } catch {
      setError('Unable to delete task. Please try again.')
    } finally {
      setDeletingTaskId(null)
    }
  }

  const initials = user?.name
    ?.split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  const formatDate = (date?: string | null) => {
    if (!date) return 'No due date'
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return 'No due date'
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    })
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><CheckSquare size={21} /></div>
          <span>TaskFlow</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>
        <nav className="navigation">
          <button className="nav-item active">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>
          <button className="nav-item">
            <ListTodo size={18} />
            <span>My Tasks</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-info">
            <strong>{user?.name || 'User'}</strong>
            <span>{user?.email || ''}</span>
          </div>
          <button className="icon-button" onClick={handleLogout} title="Logout" aria-label="Logout">
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Dashboard
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search tasks..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </label>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="topbar-avatar">{initials}</div>
          </div>
        </header>

        <section className="dashboard">
          <div className="welcome-section">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>Welcome back, {user?.name?.split(' ')[0] || 'there'}!</h1>
              <p className="welcome-subtitle">
                Here's what's happening with your tasks today.
              </p>
            </div>

<button
  className="primary-button"
  onClick={() => setShowCreateModal(true)}
>
  <Plus size={17} />
  Create Task
</button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                Total Tasks <ListTodo size={18} />
              </div>
              <strong>{loading ? '—' : total}</strong>
              <p>All your tasks</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Pending <Clock3 size={18} />
              </div>
              <strong>{loading ? '—' : pending}</strong>
              <p>Waiting to be started</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                In Progress <AlertCircle size={18} />
              </div>
              <strong>{loading ? '—' : inProgress}</strong>
              <p>Currently in progress</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                Completed <CheckCircle2 size={18} />
              </div>
              <strong>{loading ? '—' : completed}</strong>
              <p>Successfully completed</p>
            </div>
          </div>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <h2>My Tasks</h2>
                <p>Your tasks and their current status</p>
              </div>
              <span className="filter-button">{filteredTasks.length} tasks</span>
            </div>
<div className="status-filters">
  <button
    className={statusFilter === 'all' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setStatusFilter('all')}
  >
    All ({total})
  </button>

  <button
    className={statusFilter === 'pending' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setStatusFilter('pending')}
  >
    Pending ({pending})
  </button>

  <button
    className={statusFilter === 'in_progress' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setStatusFilter('in_progress')}
  >
    In Progress ({inProgress})
  </button>

  <button
    className={statusFilter === 'completed' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setStatusFilter('completed')}
  >
    Completed ({completed})
  </button>
</div>
<div className="priority-filters">
  <span className="priority-filter-label">Priority:</span>

  <button
    className={priorityFilter === 'all' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setPriorityFilter('all')}
  >
    All
  </button>

  <button
    className={priorityFilter === 'low' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setPriorityFilter('low')}
  >
    Low
  </button>

  <button
    className={priorityFilter === 'medium' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setPriorityFilter('medium')}
  >
    Medium
  </button>

  <button
    className={priorityFilter === 'high' ? 'filter-tab active' : 'filter-tab'}
    onClick={() => setPriorityFilter('high')}
  >
    High
  </button>
</div>
<div className="sort-controls">
  <label htmlFor="task-sort">Sort by:</label>

  <select
    id="task-sort"
    value={sortOrder}
    onChange={event =>
      setSortOrder(event.target.value as 'newest' | 'oldest' | 'due_date')
    }
  >
    <option value="newest">Newest First</option>
    <option value="oldest">Oldest First</option>
    <option value="due_date">Due Date</option>
  </select>
</div>
            {error && <div className="auth-error" role="alert">{error}</div>}

            {loading ? (
              <div className="empty-state">Loading your tasks...</div>
) : sortedTasks.length === 0 ? (
              <div className="empty-state">
                {search ? 'No tasks match your search.' : 'No tasks yet. Your tasks will appear here.'}
              </div>
            ) : (
              <div className="task-list">
{sortedTasks.map(task => (                  <article className="task-card" key={task.id}>
                    <div className="task-checkbox">
                      {task.status === 'completed'
                        ? <CheckCircle2 size={20} />
                        : <span />
                      }
                    </div>

                    <div className="task-details">
                      <h3>{task.title}</h3>
                      <p>{task.description || 'No description provided'}</p>
                    </div>

                    <span className={`priority ${task.priority}`}>
                      {task.priority}
                    </span>

                    <span className={`status ${task.status.replace('_', '-')}`}>
                      {task.status.replace('_', ' ')}
                    </span>

                    <div className="task-date">
                      <CalendarDays size={14} />
                      {formatDate(task.due_date)}
                    </div>
<button
  type="button"
  className="icon-button task-edit-button"
  onClick={() => setEditingTask(task)}
  aria-label={`Edit ${task.title}`}
  title="Edit task"
>
  <Pencil size={16} />
</button>
<button
  type="button"
  className="icon-button task-delete-button"
  onClick={() => handleDeleteTask(task)}
  disabled={deletingTaskId === task.id}
  aria-label={`Delete ${task.title}`}
  title="Delete task"
>
  <Trash2 size={16} />
</button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>

      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(newTask) => {
            setTasks(currentTasks => [newTask, ...currentTasks])
            setShowCreateModal(false)
          }}
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onUpdated={(updatedTask) => {
            setTasks(currentTasks =>
              currentTasks.map(task =>
                task.id === updatedTask.id ? updatedTask : task
              )
            )
            setEditingTask(null)
          }}
        />
      )}
    </div>
  )
}
