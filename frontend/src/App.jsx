import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Plus,
  Trash2,
  CheckCircle,
  Edit2,
  RefreshCw,
  X,
  List,
  BarChart3,
  Clock,
} from 'lucide-react'

const API_BASE = '/api'

function App() {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  // Modal state
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formDescription, setFormDescription] = useState('')

  // Fetch all todos on mount
  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_BASE}/todos`)
      setTodos(response.data)
    } catch (error) {
      console.error('Failed to fetch todos:', error)
    } finally {
      setLoading(false)
    }
  }

  const openAddModal = () => {
    setFormTitle('')
    setFormDescription('')
    setAddModalOpen(true)
  }

  const openEditModal = (todo) => {
    setFormTitle(todo.title)
    setFormDescription(todo.description || '')
    setEditModalOpen(true)
  }

  const closeModals = () => {
    setAddModalOpen(false)
    setEditModalOpen(false)
  }

  const createTodo = async () => {
    if (!formTitle.trim()) return

    setLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/todos`, {
        title: formTitle,
        description: formDescription,
        is_completed: false,
      })
      setTodos([response.data, ...todos])
      closeModals()
    } catch (error) {
      console.error('Failed to create todo:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateTodo = async () => {
    if (!selectedId || !formTitle.trim()) return

    setLoading(true)
    try {
      const response = await axios.put(`${API_BASE}/todos/${selectedId}`, {
        title: formTitle,
        description: formDescription,
      })
      setTodos(
        todos.map((t) =>
          t.id === selectedId
            ? { ...t, title: formTitle, description: formDescription }
            : t
        )
      )
      closeModals()
    } catch (error) {
      console.error('Failed to update todo:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleTodo = async (todo) => {
    const updatedTodo = { ...todo, is_completed: !todo.is_completed }
    setTodos(todos.map((t) => (t.id === todo.id ? updatedTodo : t)))

    try {
      await axios.put(`${API_BASE}/todos/${todo.id}`, {
        is_completed: !todo.is_completed,
      })
    } catch (error) {
      console.error('Failed to update todo:', error)
      setTodos(todos.map((t) => (t.id === todo.id ? todo : t)))
    }
  }

  const deleteTodo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this todo?')) return

    setTodos(todos.filter((t) => t.id !== id))
    if (selectedId === id) setSelectedId(null)

    try {
      await axios.delete(`${API_BASE}/todos/${id}`)
    } catch (error) {
      console.error('Failed to delete todo:', error)
      fetchTodos()
    }
  }

  const selectedTodo = todos.find((t) => t.id === selectedId)
  const total = todos.length
  const completed = todos.filter((t) => t.is_completed).length
  const pending = total - completed
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <List className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-800">Todo Dashboard</h1>
          </div>
          <button
            onClick={openAddModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Todo
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-72px)] overflow-hidden">
        {/* Left: History / Todo List */}
        <aside className="lg:w-1/3 border-r border-gray-200 bg-white flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              History
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <RefreshCw className="w-6 h-6 animate-spin mb-2" />
                <p>Loading...</p>
              </div>
            ) : todos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                <p className="mb-2">No todos yet.</p>
                <button
                  onClick={openAddModal}
                  className="text-indigo-600 text-sm underline"
                >
                  Add your first todo
                </button>
              </div>
            ) : (
              <ul className="space-y-2">
                {todos.map((todo) => (
                  <li
                    key={todo.id}
                    onClick={() => setSelectedId(todo.id)}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                      selectedId === todo.id
                        ? 'bg-indigo-50 border border-indigo-200'
                        : 'bg-white border border-transparent hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleTodo(todo)
                        }}
                        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-all ${
                          todo.is_completed
                            ? 'bg-indigo-600 border-indigo-600'
                            : 'border-gray-300 hover:border-indigo-500'
                        }`}
                      >
                        {todo.is_completed && (
                          <CheckCircle className="w-3 h-3 text-white" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <h3 className={`text-sm font-medium truncate ${
                          todo.is_completed ? 'line-through text-gray-400' : 'text-gray-800'
                        }`}>
                          {todo.title}
                        </h3>
                        {todo.description && (
                          <p className={`text-xs truncate text-gray-500 ${
                            todo.is_completed ? 'line-through' : ''
                          }`}>
                            {todo.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          openEditModal(todo)
                        }}
                        className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteTodo(todo.id)
                        }}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="p-3 border-t border-gray-100 text-xs text-gray-500">
            {total} item{total !== 1 ? 's' : ''} total
          </div>
        </aside>

        {/* Right: Dashboard */}
        <main className="flex-1 bg-gray-50 p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Total</p>
                  <p className="text-2xl font-bold text-gray-800">{total}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                  <List className="w-5 h-5" />
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Completed</p>
                  <p className="text-2xl font-bold text-emerald-600">{completed}</p>
                </div>
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Pending</p>
                  <p className="text-2xl font-bold text-amber-600">{pending}</p>
                </div>
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                Progress
              </h2>
              <span className="text-xs font-medium text-indigo-600">
                {completionRate}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`bg-indigo-600 h-2.5 rounded-full transition-all duration-500`}
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {completed} of {total} task{total !== 1 ? 's' : ''} completed
            </p>
          </div>

          {selectedTodo ? (
            <div className="mt-6 bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Details
                </h2>
                <button
                  onClick={openEditModal.bind(null, selectedTodo)}
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                >
                  Edit <Edit2 className="w-3 h-3 inline" />
                </button>
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-2">
                {selectedTodo.title}
              </p>
              {selectedTodo.description ? (
                <p className="text-gray-600 mb-4">{selectedTodo.description}</p>
              ) : (
                <p className="text-gray-400 text-sm italic mb-4">
                  No description
                </p>
              )}
              <div className="flex gap-2">
                <span className={`px-2.5 py-1 rounded text-xs font-medium ${
                  selectedTodo.is_completed
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {selectedTodo.is_completed ? 'Completed' : 'Pending'}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleTodo(selectedTodo)
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedTodo.is_completed
                      ? 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }"
                >
                  {selectedTodo.is_completed ? 'Mark Pending' : 'Mark Complete'}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
              <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Select a todo to view details
              </h3>
              <p className="text-gray-500">
                Click any todo from the history list on the left to see its details here.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Modal */}
      {(addModalOpen || editModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={closeModals}
          />
          <div
            className="relative bg-white w-full max-w-md rounded-xl shadow-xl border border-gray-200 mx-4 transform transition-all"
          >
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800">
                {editModalOpen ? 'Edit Todo' : 'Add Todo'}
              </h3>
              <button
                onClick={closeModals}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (editModalOpen) updateTodo()
                else createTodo()
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="What needs to be done?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="Add details..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModals}
                  className="flex-1 px-4 py-2.5 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !formTitle.trim()}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-medium transition-colors"
                >
                  {loading ? 'Saving...' : editModalOpen ? 'Save Changes' : 'Create Todo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App