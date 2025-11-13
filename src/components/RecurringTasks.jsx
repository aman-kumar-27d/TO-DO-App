import React from 'react'
import { format, addDays, addWeeks, addMonths, addYears } from 'date-fns'
import { Repeat, Calendar, Clock } from 'lucide-react'

const RecurringTasks = ({ todos }) => {
  const getNextOccurrence = (todo) => {
    if (!todo.dueDate || !todo.recurring) return null
    
    const currentDue = new Date(todo.dueDate)
    let nextDue
    
    switch (todo.recurring) {
      case 'daily':
        nextDue = addDays(currentDue, 1)
        break
      case 'weekly':
        nextDue = addWeeks(currentDue, 1)
        break
      case 'monthly':
        nextDue = addMonths(currentDue, 1)
        break
      case 'yearly':
        nextDue = addYears(currentDue, 1)
        break
      default:
        return null
    }
    
    return nextDue
  }

  const getRecurringIcon = (frequency) => {
    switch (frequency) {
      case 'daily':
        return '📅'
      case 'weekly':
        return '📆'
      case 'monthly':
        return '🗓️'
      case 'yearly':
        return '📊'
      default:
        return '🔄'
    }
  }

  const getRecurringColor = (frequency) => {
    switch (frequency) {
      case 'daily':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'weekly':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'monthly':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'yearly':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  if (todos.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recurring Tasks
        </h3>
        <div className="text-center py-4">
          <Repeat size={32} className="mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No recurring tasks yet
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Recurring Tasks
      </h3>
      
      <div className="space-y-3">
        {todos.map(todo => {
          const nextOccurrence = getNextOccurrence(todo)
          
          return (
            <div key={todo.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                    {todo.title}
                  </h4>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRecurringColor(todo.recurring)}`}>
                      <Repeat size={10} />
                      {todo.recurring}
                    </span>
                    
                    {nextOccurrence && (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Calendar size={10} />
                        Next: {format(nextOccurrence, 'MMM dd')}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="text-2xl">
                  {getRecurringIcon(todo.recurring)}
                </div>
              </div>
              
              {todo.description && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                  {todo.description}
                </p>
              )}
              
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {todo.completed ? 'Completed' : 'Active'}
                </div>
                
                {todo.category && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {todo.category}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          Recurring tasks automatically create new instances when completed
        </div>
      </div>
    </div>
  )
}

export default RecurringTasks