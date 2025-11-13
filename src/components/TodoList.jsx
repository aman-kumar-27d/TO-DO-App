import React from 'react'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { 
  CheckCircle2, 
  Circle, 
  Star, 
  Trash2, 
  Edit3, 
  Clock, 
  Tag,
  Bell,
  AlertTriangle,
  Repeat,
  Paperclip
} from 'lucide-react'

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

const TodoItem = ({ todo, onToggleComplete, onDelete, onEdit }) => {
  const category = CATEGORIES.find(c => c.id === todo.category)
  const priority = PRIORITIES[todo.priority]
  
  const getDueDateStatus = () => {
    if (!todo.dueDate) return null
    const dueDate = new Date(todo.dueDate)
    
    if (isPast(dueDate) && !todo.completed) {
      return { text: 'Overdue', color: 'text-red-500', icon: AlertTriangle }
    }
    if (isToday(dueDate)) {
      return { text: 'Due today', color: 'text-orange-500', icon: Clock }
    }
    if (isTomorrow(dueDate)) {
      return { text: 'Due tomorrow', color: 'text-yellow-500', icon: Clock }
    }
    return { text: format(dueDate, 'MMM dd'), color: 'text-gray-500', icon: Clock }
  }

  const dueDateStatus = getDueDateStatus()

  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 transition-all hover:shadow-md ${
      todo.completed ? 'opacity-75' : ''
    }`}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggleComplete(todo.id)}
          className="mt-1 text-gray-400 hover:text-blue-500 transition-colors"
        >
          {todo.completed ? (
            <CheckCircle2 size={20} className="text-green-500" />
          ) : (
            <Circle size={20} />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-medium text-gray-900 dark:text-white ${
              todo.completed ? 'line-through' : ''
            }`}>
              {todo.title}
            </h3>
            
            <div className="flex items-center gap-2">
              {todo.priority === 'high' && (
                <Star size={16} className="text-red-500 fill-current" />
              )}
              
              <button
                onClick={() => onEdit(todo)}
                className="text-gray-400 hover:text-blue-500 transition-colors"
              >
                <Edit3 size={16} />
              </button>
              
              <button
                onClick={() => onDelete(todo.id)}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {todo.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {todo.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            {category && (
              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white ${category.color}`}>
                <Tag size={12} />
                {category.name}
              </span>
            )}

            {priority && (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${priority.color}`}>
                {priority.label}
              </span>
            )}

            {dueDateStatus && (
              <span className={`inline-flex items-center gap-1 text-xs ${dueDateStatus.color}`}>
                <dueDateStatus.icon size={12} />
                {dueDateStatus.text}
              </span>
            )}

            {todo.reminder && (
              <span className="inline-flex items-center gap-1 text-xs text-purple-500">
                <Bell size={12} />
                Reminder set
              </span>
            )}

            {todo.recurring && (
              <span className="inline-flex items-center gap-1 text-xs text-blue-500">
                <Repeat size={12} />
                {todo.recurring}
              </span>
            )}

            {todo.attachments && todo.attachments.length > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <Paperclip size={12} />
                {todo.attachments.length} file{todo.attachments.length !== 1 ? 's' : ''}
              </span>
            )}

            {todo.tags && todo.tags.length > 0 && (
              <div className="flex gap-1">
                {todo.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const TodoList = ({ todos, onToggleComplete, onDelete, onEdit }) => {
  if (todos.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Circle size={48} className="mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No tasks found
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Create your first task or adjust your filters to see existing tasks.
        </p>
      </div>
    )
  }

  // Group todos by completion status
  const pendingTodos = todos.filter(todo => !todo.completed)
  const completedTodos = todos.filter(todo => todo.completed)

  return (
    <div className="space-y-6">
      {pendingTodos.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Pending Tasks ({pendingTodos.length})
          </h2>
          <div className="space-y-3">
            {pendingTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </div>
        </div>
      )}

      {completedTodos.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Completed Tasks ({completedTodos.length})
          </h2>
          <div className="space-y-3">
            {completedTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggleComplete={onToggleComplete}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default TodoList