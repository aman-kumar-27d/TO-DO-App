import React, { useMemo } from 'react'
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isWithinInterval } from 'date-fns'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Target, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  Star
} from 'lucide-react'

const Analytics = ({ todos, habits }) => {
  const today = new Date()
  const last30Days = Array.from({ length: 30 }, (_, i) => subDays(today, i)).reverse()
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, i)).reverse()

  // Task Analytics
  const taskStats = useMemo(() => {
    const completed = todos.filter(t => t.completed)
    const pending = todos.filter(t => !t.completed)
    const overdue = todos.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < today)
    
    // Completion rate over time
    const completionByDay = last30Days.map(date => {
      const dayStr = format(date, 'yyyy-MM-dd')
      const completedOnDay = completed.filter(t => 
        t.lastCompleted && format(new Date(t.lastCompleted), 'yyyy-MM-dd') === dayStr
      ).length
      return { date: dayStr, completed: completedOnDay }
    })

    // Category breakdown
    const categoryStats = {}
    todos.forEach(todo => {
      if (todo.category) {
        if (!categoryStats[todo.category]) {
          categoryStats[todo.category] = { total: 0, completed: 0 }
        }
        categoryStats[todo.category].total++
        if (todo.completed) {
          categoryStats[todo.category].completed++
        }
      }
    })

    // Priority breakdown
    const priorityStats = {
      high: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      low: { total: 0, completed: 0 }
    }
    todos.forEach(todo => {
      if (todo.priority) {
        priorityStats[todo.priority].total++
        if (todo.completed) {
          priorityStats[todo.priority].completed++
        }
      }
    })

    return {
      total: todos.length,
      completed: completed.length,
      pending: pending.length,
      overdue: overdue.length,
      completionRate: todos.length > 0 ? Math.round((completed.length / todos.length) * 100) : 0,
      completionByDay,
      categoryStats,
      priorityStats
    }
  }, [todos, today, last30Days])

  // Habit Analytics
  const habitStats = useMemo(() => {
    const totalHabits = habits.length
    const activeHabits = habits.filter(h => {
      const recentCompletions = h.completions.filter(c => 
        new Date(c.date) >= subDays(today, 7)
      )
      return recentCompletions.length > 0
    }).length

    // Habit completion over time
    const habitCompletionByDay = last30Days.map(date => {
      const dayStr = format(date, 'yyyy-MM-dd')
      const completionsOnDay = habits.reduce((total, habit) => {
        return total + (habit.completions.filter(c => c.date === dayStr).length)
      }, 0)
      return { date: dayStr, completions: completionsOnDay }
    })

    // Best performing habits
    const habitPerformance = habits.map(habit => {
      const recentCompletions = habit.completions.filter(c => 
        new Date(c.date) >= subDays(today, 30)
      ).length
      const completionRate = Math.round((recentCompletions / 30) * 100)
      
      return {
        ...habit,
        recentCompletions,
        completionRate
      }
    }).sort((a, b) => b.completionRate - a.completionRate)

    return {
      total: totalHabits,
      active: activeHabits,
      inactive: totalHabits - activeHabits,
      completionByDay: habitCompletionByDay,
      performance: habitPerformance
    }
  }, [habits, today, last30Days])

  // Productivity insights
  const insights = useMemo(() => {
    const insights = []

    // Task completion trend
    const recentWeekCompletions = taskStats.completionByDay.slice(-7).reduce((sum, day) => sum + day.completed, 0)
    const previousWeekCompletions = taskStats.completionByDay.slice(-14, -7).reduce((sum, day) => sum + day.completed, 0)
    
    if (recentWeekCompletions > previousWeekCompletions) {
      insights.push({
        type: 'positive',
        icon: TrendingUp,
        title: 'Task Completion Improving',
        description: `You completed ${recentWeekCompletions - previousWeekCompletions} more tasks this week than last week!`
      })
    } else if (recentWeekCompletions < previousWeekCompletions) {
      insights.push({
        type: 'warning',
        icon: TrendingDown,
        title: 'Task Completion Declining',
        description: `You completed ${previousWeekCompletions - recentWeekCompletions} fewer tasks this week. Consider reviewing your priorities.`
      })
    }

    // Overdue tasks warning
    if (taskStats.overdue > 0) {
      insights.push({
        type: 'warning',
        icon: AlertTriangle,
        title: 'Overdue Tasks',
        description: `You have ${taskStats.overdue} overdue tasks. Consider rescheduling or breaking them into smaller tasks.`
      })
    }

    // Habit consistency
    const consistentHabits = habitStats.performance.filter(h => h.completionRate >= 80).length
    if (consistentHabits > 0) {
      insights.push({
        type: 'positive',
        icon: Target,
        title: 'Great Habit Consistency',
        description: `You're maintaining ${consistentHabits} habits with 80%+ consistency. Keep it up!`
      })
    }

    // High priority task completion
    const highPriorityRate = taskStats.priorityStats.high.total > 0 
      ? Math.round((taskStats.priorityStats.high.completed / taskStats.priorityStats.high.total) * 100)
      : 0
    
    if (highPriorityRate >= 80) {
      insights.push({
        type: 'positive',
        icon: Star,
        title: 'Excellent Priority Management',
        description: `You've completed ${highPriorityRate}% of your high-priority tasks!`
      })
    }

    return insights
  }, [taskStats, habitStats])

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-500">{taskStats.completionRate}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Task Completion Rate</div>
            </div>
            <CheckCircle2 size={24} className="text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-green-500">{habitStats.active}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Active Habits</div>
            </div>
            <Target size={24} className="text-green-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-orange-500">{taskStats.pending}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Pending Tasks</div>
            </div>
            <Clock size={24} className="text-orange-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-red-500">{taskStats.overdue}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Overdue Tasks</div>
            </div>
            <AlertTriangle size={24} className="text-red-500" />
          </div>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Productivity Insights
          </h3>
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div key={index} className={`flex items-start gap-3 p-3 rounded-lg ${
                insight.type === 'positive' 
                  ? 'bg-green-50 dark:bg-green-900/20' 
                  : 'bg-yellow-50 dark:bg-yellow-900/20'
              }`}>
                <insight.icon size={20} className={
                  insight.type === 'positive' ? 'text-green-500' : 'text-yellow-500'
                } />
                <div>
                  <div className={`font-medium ${
                    insight.type === 'positive' 
                      ? 'text-green-800 dark:text-green-300' 
                      : 'text-yellow-800 dark:text-yellow-300'
                  }`}>
                    {insight.title}
                  </div>
                  <div className={`text-sm ${
                    insight.type === 'positive' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {insight.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Completion Chart */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Task Completion (Last 30 Days)
          </h3>
          <div className="space-y-2">
            {taskStats.completionByDay.slice(-10).map((day, index) => (
              <div key={day.date} className="flex items-center gap-3">
                <div className="text-xs text-gray-500 dark:text-gray-400 w-16">
                  {format(new Date(day.date), 'MMM dd')}
                </div>
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((day.completed / 10) * 100, 100)}%` }}
                  />
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-400 w-8">
                  {day.completed}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Performance */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Category Performance
          </h3>
          <div className="space-y-3">
            {Object.entries(taskStats.categoryStats).map(([category, stats]) => {
              const rate = Math.round((stats.completed / stats.total) * 100)
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize text-gray-700 dark:text-gray-300">{category}</span>
                    <span className="text-gray-500 dark:text-gray-400">{rate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Habit Performance */}
      {habits.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Habit Performance (Last 30 Days)
          </h3>
          <div className="space-y-4">
            {habitStats.performance.slice(0, 5).map((habit, index) => (
              <div key={habit.id} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {habit.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {habit.recentCompletions} completions
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${
                    habit.completionRate >= 80 ? 'text-green-500' :
                    habit.completionRate >= 60 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {habit.completionRate}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Analytics