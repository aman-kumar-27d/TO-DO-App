import React from 'react'
import { Tag } from 'lucide-react'

const CATEGORIES = [
  { id: 'work', name: 'Work', color: 'bg-blue-500' },
  { id: 'personal', name: 'Personal', color: 'bg-green-500' },
  { id: 'shopping', name: 'Shopping', color: 'bg-purple-500' },
  { id: 'health', name: 'Health', color: 'bg-red-500' },
  { id: 'learning', name: 'Learning', color: 'bg-orange-500' }
]

const CategoryStats = ({ todos }) => {
  const categoryStats = CATEGORIES.map(category => {
    const categoryTodos = todos.filter(todo => todo.category === category.id)
    const completed = categoryTodos.filter(todo => todo.completed).length
    const total = categoryTodos.length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

    return {
      ...category,
      total,
      completed,
      pending: total - completed,
      percentage
    }
  }).filter(stat => stat.total > 0) // Only show categories with tasks

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Category Progress
      </h3>

      {categoryStats.length === 0 ? (
        <div className="text-center py-6">
          <Tag size={32} className="mx-auto text-gray-400 mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            No categorized tasks yet
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {categoryStats.map(stat => (
            <div key={stat.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${stat.color}`}></div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {stat.name}
                  </span>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.completed}/{stat.total}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${stat.color}`}
                  style={{ width: `${stat.percentage}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{stat.percentage}% complete</span>
                <span>{stat.pending} pending</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CategoryStats