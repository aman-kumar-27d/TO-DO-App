import React from 'react'
import Calendar from 'react-calendar'
import { format, isSameDay } from 'date-fns'
import { CheckCircle2, Circle, Clock, Tag, Edit3, Trash2 } from 'lucide-react'

const CATEGORIES = [
  { id: 'work', name: 'Work', color: 'bg-blue-500' },
  { id: 'personal', name: 'Personal', color: 'bg-green-500' },
  { id: 'shopping', name: 'Shopping', color: 'bg-purple-500' },
  { id: 'health', name: 'Health', color: 'bg-red-500' },
  { id: 'learning', name: 'Learning', color: 'bg-orange-500' }
]

const CalendarView = ({ 
  todos, 
  selectedDate, 
  onDateChange, 
  todosForDate, 
  onToggleComplete, 
  onDelete, 
  onEdit 
}) => {
  // Function to determine if a date has todos
  const getTileContent = ({ date, view }) => {
    if (view === 'month') {
      const todosOnDate = todos.filter(todo => {
        if (!todo.dueDate) return false
        return isSameDay(new Date(todo.dueDate), date)
      })

      if (todosOnDate.length > 0) {
        const completedCount = todosOnDate.filter(t => t.completed).length
        const pendingCount = todosOnDate.length - completedCount

        return (
          <div className="flex justify-center mt-1">
            <div className="flex gap-1">
              {pendingCount > 0 && (
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              )}
              {completedCount > 0 && (
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              )}
            </div>
          </div>
        )
      }
    }
    return null
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Calendar */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Calendar
        </h2>
        <Calendar
          onChange={onDateChange}
          value={selectedDate}
          tileContent={getTileContent}
          className="w-full"
        />
      </div>

      {/* Tasks for Selected Date */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Tasks for {format(selectedDate, 'MMMM dd, yyyy')}
        </h2>

        {todosForDate.length === 0 ? (
          <div className="text-center py-8">
            <Clock size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No tasks scheduled for this date
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {todosForDate.map(todo => {
              const category = CATEGORIES.find(c => c.id === todo.category)
              
              return (
                <div
                  key={todo.id}
                  className={`border border-gray-200 dark:border-gray-600 rounded-lg p-3 ${
                    todo.completed ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleComplete(todo.id)}
                      className="mt-1 text-gray-400 hover:text-blue-500 transition-colors"
                    >
                      {todo.completed ? (
                        <CheckCircle2 size={18} className="text-green-500" />
                      ) : (
                        <Circle size={18} />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={`font-medium text-sm text-gray-900 dark:text-white ${
                          todo.completed ? 'line-through' : ''
                        }`}>
                          {todo.title}
                        </h4>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEdit(todo)}
                            className="text-gray-400 hover:text-blue-500 transition-colors"
                          >
                            <Edit3 size={14} />
                          </button>
                          
                          <button
                            onClick={() => onDelete(todo.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {todo.description && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {todo.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {category && (
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white ${category.color}`}>
                            <Tag size={10} />
                            {category.name}
                          </span>
                        )}

                        {todo.priority === 'high' && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
                            High Priority
                          </span>
                        )}

                        {todo.reminder && (
                          <span className="text-xs text-purple-500">
                            🔔 {format(new Date(todo.reminder), 'HH:mm')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default CalendarView