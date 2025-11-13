import React from 'react'
import { format, subDays, isToday, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import { Target, Edit3, Trash2, CheckCircle2, Circle, Calendar, TrendingUp } from 'lucide-react'

const HabitTracker = ({ habits, onToggleCompletion, onEdit, onDelete }) => {
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 1 }) // Monday
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const getHabitStreak = (habit) => {
    if (!habit.completions.length) return 0
    
    const sortedCompletions = habit.completions
      .map(c => new Date(c.date))
      .sort((a, b) => b - a)
    
    let streak = 0
    let currentDate = new Date()
    
    for (let i = 0; i < sortedCompletions.length; i++) {
      const completionDate = format(sortedCompletions[i], 'yyyy-MM-dd')
      const expectedDate = format(subDays(currentDate, streak), 'yyyy-MM-dd')
      
      if (completionDate === expectedDate) {
        streak++
      } else {
        break
      }
    }
    
    return streak
  }

  const getCompletionRate = (habit, days = 30) => {
    const recentDays = Array.from({ length: days }, (_, i) => 
      format(subDays(today, i), 'yyyy-MM-dd')
    )
    
    const completedDays = habit.completions.filter(c => 
      recentDays.includes(c.date)
    ).length
    
    return Math.round((completedDays / days) * 100)
  }

  const isCompletedOnDate = (habit, date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return habit.completions.some(c => c.date === dateStr)
  }

  if (habits.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <Target size={48} className="mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No habits yet
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Create your first habit to start building positive routines.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          This Week's Progress
        </h2>
        
        {/* Week Calendar Header */}
        <div className="grid grid-cols-8 gap-2 mb-4">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 p-2">
            Habit
          </div>
          {weekDays.map(day => (
            <div key={day.toISOString()} className="text-center">
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {format(day, 'EEE')}
              </div>
              <div className={`text-sm ${isToday(day) ? 'font-bold text-blue-500' : 'text-gray-700 dark:text-gray-300'}`}>
                {format(day, 'd')}
              </div>
            </div>
          ))}
        </div>

        {/* Habits Grid */}
        <div className="space-y-3">
          {habits.map(habit => (
            <div key={habit.id} className="grid grid-cols-8 gap-2 items-center">
              <div className="p-2">
                <div className="font-medium text-sm text-gray-900 dark:text-white truncate">
                  {habit.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {getHabitStreak(habit)} day streak
                </div>
              </div>
              
              {weekDays.map(day => (
                <div key={day.toISOString()} className="flex justify-center">
                  <button
                    onClick={() => onToggleCompletion(habit.id, day)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      isCompletedOnDate(habit, day)
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 dark:border-gray-600 hover:border-green-400'
                    }`}
                  >
                    {isCompletedOnDate(habit, day) && <CheckCircle2 size={16} className="mx-auto" />}
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Habit Details */}
      <div className="space-y-4">
        {habits.map(habit => (
          <div key={habit.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {habit.name}
                </h3>
                {habit.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {habit.description}
                  </p>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(habit)}
                  className="text-gray-400 hover:text-blue-500 transition-colors"
                >
                  <Edit3 size={16} />
                </button>
                <button
                  onClick={() => onDelete(habit.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500">
                  {getHabitStreak(habit)}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Current Streak
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-500">
                  {getCompletionRate(habit, 7)}%
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  This Week
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-500">
                  {getCompletionRate(habit, 30)}%
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  This Month
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-500">
                  {habit.completions.length}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Total Days
                </div>
              </div>
            </div>

            {/* Quick Action for Today */}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => onToggleCompletion(habit.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isCompletedOnDate(habit, today)
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {isCompletedOnDate(habit, today) ? (
                  <>
                    <CheckCircle2 size={16} />
                    Completed Today
                  </>
                ) : (
                  <>
                    <Circle size={16} />
                    Mark as Done Today
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HabitTracker