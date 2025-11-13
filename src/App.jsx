import React, { useState, useEffect } from 'react'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { 
  Plus, 
  Search, 
  Filter, 
  Moon, 
  Sun, 
  Calendar as CalendarIcon,
  List,
  Bell,
  Tag,
  Clock,
  CheckCircle2,
  Circle,
  Star,
  Trash2,
  Edit3,
  X,
  BarChart3,
  Repeat,
  Target,
  Paperclip
} from 'lucide-react'
import TodoList from './components/TodoList'
import CalendarView from './components/CalendarView'
import TodoModal from './components/TodoModal'
import UpcomingTasks from './components/UpcomingTasks'
import CategoryStats from './components/CategoryStats'
import HabitTracker from './components/HabitTracker'
import HabitModal from './components/HabitModal'
import Analytics from './components/Analytics'
import RecurringTasks from './components/RecurringTasks'
import 'react-calendar/dist/Calendar.css'

const PRIORITIES = {
  low: { label: 'Low', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
  high: { label: 'High', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' }
}

const CATEGORIES = [
  { id: 'work', name: 'Work', color: 'bg-blue-500' },
  { id: 'personal', name: 'Personal', color: 'bg-green-500' },
  { id: 'shopping', name: 'Shopping', color: 'bg-purple-500' },
  { id: 'health', name: 'Health', color: 'bg-red-500' },
  { id: 'learning', name: 'Learning', color: 'bg-orange-500' }
]

function App() {
  const [todos, setTodos] = useState([])
  const [habits, setHabits] = useState([])
  const [darkMode, setDarkMode] = useState(false)
  const [view, setView] = useState('list') // 'list', 'calendar', 'habits', 'analytics'
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [editingTodo, setEditingTodo] = useState(null)
  const [showHabitForm, setShowHabitForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos')
    const savedHabits = localStorage.getItem('habits')
    const savedDarkMode = localStorage.getItem('darkMode')
    
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits))
    }
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode))
    }
  }, [])

  // Save to localStorage whenever todos, habits, or darkMode changes
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Check for reminders
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date()
      todos.forEach(todo => {
        if (todo.reminder && !todo.completed && !todo.reminderShown) {
          const reminderTime = new Date(todo.reminder)
          if (reminderTime <= now) {
            if (Notification.permission === 'granted') {
              new Notification(`Reminder: ${todo.title}`, {
                body: todo.description || 'You have a task due!',
                icon: '/vite.svg'
              })
            }
            // Mark reminder as shown
            setTodos(prev => prev.map(t => 
              t.id === todo.id ? { ...t, reminderShown: true } : t
            ))
          }
        }
      })
    }

    const interval = setInterval(checkReminders, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [todos])

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Handle recurring tasks
  useEffect(() => {
    const checkRecurringTasks = () => {
      const now = new Date()
      const today = format(now, 'yyyy-MM-dd')
      
      todos.forEach(todo => {
        if (todo.recurring && todo.completed && todo.lastCompleted) {
          const lastCompleted = new Date(todo.lastCompleted)
          const shouldRecur = shouldCreateRecurringInstance(lastCompleted, todo.recurring, now)
          
          if (shouldRecur) {
            const newTodo = {
              ...todo,
              id: Date.now() + Math.random(),
              completed: false,
              createdAt: new Date().toISOString(),
              reminderShown: false,
              lastCompleted: null,
              dueDate: getNextDueDate(todo.dueDate, todo.recurring)
            }
            setTodos(prev => [...prev, newTodo])
          }
        }
      })
    }

    const interval = setInterval(checkRecurringTasks, 60000 * 60) // Check every hour
    checkRecurringTasks() // Check immediately
    return () => clearInterval(interval)
  }, [todos])

  const addTodo = (todoData) => {
    const newTodo = {
      id: Date.now(),
      ...todoData,
      completed: false,
      createdAt: new Date().toISOString(),
      reminderShown: false
    }
    setTodos(prev => [...prev, newTodo])
    setShowAddForm(false)
  }

  const updateTodo = (id, updates) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, ...updates } : todo
    ))
  }

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  const toggleComplete = (id) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { 
        ...todo, 
        completed: !todo.completed,
        lastCompleted: !todo.completed ? new Date().toISOString() : null
      } : todo
    ))
  }

  // Helper functions for recurring tasks
  const shouldCreateRecurringInstance = (lastCompleted, recurring, now) => {
    const daysSinceCompleted = Math.floor((now - lastCompleted) / (1000 * 60 * 60 * 24))
    
    switch (recurring) {
      case 'daily':
        return daysSinceCompleted >= 1
      case 'weekly':
        return daysSinceCompleted >= 7
      case 'monthly':
        return daysSinceCompleted >= 30
      case 'yearly':
        return daysSinceCompleted >= 365
      default:
        return false
    }
  }

  const getNextDueDate = (currentDueDate, recurring) => {
    if (!currentDueDate) return null
    
    const current = new Date(currentDueDate)
    const next = new Date(current)
    
    switch (recurring) {
      case 'daily':
        next.setDate(current.getDate() + 1)
        break
      case 'weekly':
        next.setDate(current.getDate() + 7)
        break
      case 'monthly':
        next.setMonth(current.getMonth() + 1)
        break
      case 'yearly':
        next.setFullYear(current.getFullYear() + 1)
        break
    }
    
    return next.toISOString()
  }

  // Habit management functions
  const addHabit = (habitData) => {
    const newHabit = {
      id: Date.now(),
      ...habitData,
      createdAt: new Date().toISOString(),
      completions: []
    }
    setHabits(prev => [...prev, newHabit])
    setShowHabitForm(false)
  }

  const updateHabit = (id, updates) => {
    setHabits(prev => prev.map(habit => 
      habit.id === id ? { ...habit, ...updates } : habit
    ))
  }

  const deleteHabit = (id) => {
    setHabits(prev => prev.filter(habit => habit.id !== id))
  }

  const toggleHabitCompletion = (habitId, date = new Date()) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    
    setHabits(prev => prev.map(habit => {
      if (habit.id === habitId) {
        const completions = [...habit.completions]
        const existingIndex = completions.findIndex(c => c.date === dateStr)
        
        if (existingIndex >= 0) {
          completions.splice(existingIndex, 1)
        } else {
          completions.push({ date: dateStr, timestamp: new Date().toISOString() })
        }
        
        return { ...habit, completions }
      }
      return habit
    }))
  }

  // Filter todos based on current filters
  const filteredTodos = todos.filter(todo => {
    const matchesSearch = todo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (todo.description && todo.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = filterCategory === 'all' || todo.category === filterCategory
    const matchesPriority = filterPriority === 'all' || todo.priority === filterPriority
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'completed' && todo.completed) ||
                         (filterStatus === 'pending' && !todo.completed)
    
    return matchesSearch && matchesCategory && matchesPriority && matchesStatus
  })

  // Get todos for selected date (calendar view)
  const todosForSelectedDate = filteredTodos.filter(todo => {
    if (!todo.dueDate) return false
    const todoDate = new Date(todo.dueDate)
    return format(todoDate, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
  })

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    overdue: todos.filter(t => !t.completed && t.dueDate && isPast(new Date(t.dueDate))).length
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      darkMode ? 'dark bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Advanced Todo App
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Stay organized with smart task management
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* View Toggle Buttons */}
            <div className="flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setView('list')}
                className={`flex items-center gap-2 px-3 py-2 transition-colors ${
                  view === 'list' 
                    ? 'bg-blue-500 text-white' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                <List size={16} />
                Tasks
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`flex items-center gap-2 px-3 py-2 transition-colors ${
                  view === 'calendar' 
                    ? 'bg-blue-500 text-white' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                <CalendarIcon size={16} />
                Calendar
              </button>
              <button
                onClick={() => setView('habits')}
                className={`flex items-center gap-2 px-3 py-2 transition-colors ${
                  view === 'habits' 
                    ? 'bg-blue-500 text-white' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                <Target size={16} />
                Habits
              </button>
              <button
                onClick={() => setView('analytics')}
                className={`flex items-center gap-2 px-3 py-2 transition-colors ${
                  view === 'analytics' 
                    ? 'bg-blue-500 text-white' 
                    : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                <BarChart3 size={16} />
                Analytics
              </button>
            </div>
            
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {view === 'habits' ? (
              <button
                onClick={() => setShowHabitForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                <Plus size={20} />
                Add Habit
              </button>
            ) : (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus size={20} />
                Add Task
              </button>
            )}
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-blue-500">{stats.total}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-green-500">{stats.completed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-red-500">{stats.overdue}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Overdue</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Main Content */}
        {view === 'analytics' ? (
          <Analytics todos={todos} habits={habits} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content Area */}
            <div className="lg:col-span-2">
              {view === 'list' && (
                <TodoList 
                  todos={filteredTodos}
                  onToggleComplete={toggleComplete}
                  onDelete={deleteTodo}
                  onEdit={setEditingTodo}
                />
              )}
              
              {view === 'calendar' && (
                <CalendarView 
                  todos={filteredTodos}
                  selectedDate={selectedDate}
                  onDateChange={setSelectedDate}
                  todosForDate={todosForSelectedDate}
                  onToggleComplete={toggleComplete}
                  onDelete={deleteTodo}
                  onEdit={setEditingTodo}
                />
              )}
              
              {view === 'habits' && (
                <HabitTracker 
                  habits={habits}
                  onToggleCompletion={toggleHabitCompletion}
                  onEdit={setEditingHabit}
                  onDelete={deleteHabit}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {view !== 'habits' && <UpcomingTasks todos={todos} />}
              <CategoryStats todos={todos} />
              {view === 'list' && <RecurringTasks todos={todos.filter(t => t.recurring)} />}
            </div>
          </div>
        )}

        {/* Add/Edit Todo Modal */}
        {(showAddForm || editingTodo) && (
          <TodoModal
            todo={editingTodo}
            onSave={editingTodo ? 
              (data) => {
                updateTodo(editingTodo.id, data)
                setEditingTodo(null)
              } : 
              addTodo
            }
            onClose={() => {
              setShowAddForm(false)
              setEditingTodo(null)
            }}
          />
        )}

        {/* Add/Edit Habit Modal */}
        {(showHabitForm || editingHabit) && (
          <HabitModal
            habit={editingHabit}
            onSave={editingHabit ? 
              (data) => {
                updateHabit(editingHabit.id, data)
                setEditingHabit(null)
              } : 
              addHabit
            }
            onClose={() => {
              setShowHabitForm(false)
              setEditingHabit(null)
            }}
          />
        )}
      </div>
    </div>
  )
}

export default App