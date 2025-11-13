import React from 'react'
import { format, isToday, isTomorrow, addDays, isPast } from 'date-fns'
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react'

const UpcomingTasks = ({ todos }) => {
  // Get upcoming tasks (next 7 days)
  const upcomingTasks = todos
    .filter(todo => !todo.completed && todo.dueDate)
    .filter(todo => {
      const dueDate = new Date(todo.dueDate)
      const sevenDaysFromNow = addDays(new Date(), 7)
      return dueDate <= sevenDaysFromNow
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5) // Show only top 5

  const getDateLabel = (date) => {
    if (isPast(date)) return { text: 'Overdue', color: 'text-red-500', icon: AlertTriangle }
    if (isToday(date)) return { text: 'Today', color: 'text-orange-500', icon: Clock }
    if (isTomorrow(date)) return { text: 'Tomorrow', color: 'text-yellow-500', icon: Clock }
    return { text: format(date, 'MMM dd'), color: 'text-gray-500', icon: Clock }
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Upcoming Tasks
      </h3>

      {upcomingTasks.length === 0 ? (
        <div className="text-center py-6">
          <CheckCircle2 size={32} className="mx-auto text-green-500 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No upcoming tasks!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {upcomingTasks.map(todo => {
            const dueDate = new Date(todo.dueDate)
            const dateInfo = getDateLabel(dueDate)
            
            return (
              <div
                key={todo.id}
                className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <dateInfo.icon size={16} className={`mt-1 ${dateInfo.color}`} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                    {todo.title}
                  </h4>
                  <p className={`text-xs ${dateInfo.color} font-medium`}>
                    {dateInfo.text}
                  </p>
                  {todo.category && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {todo.category}
                    </p>
                  )}
                </div>
                {todo.priority === 'high' && (
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default UpcomingTasks