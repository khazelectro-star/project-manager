import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'
import { STATUS_MAP, PRIORITY_MAP, formatDate, isOverdue } from '../utils/helpers'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentTasks, setRecentTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          api.get('/api/tasks/stats'),
          api.get('/api/tasks'),
        ])
        setStats(statsRes.data)
        setRecentTasks(tasksRes.data.slice(0, 6))
      } catch (error) {
        console.error('Dashboard load error:', error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <LoadingSpinner />

  const isManager = user?.role === 'manager'

  const statCards = [
    {
      label: 'کل وظایف',
      value: stats?.total || 0,
      icon: '📋',
      bg: 'bg-white border-indigo-100',
      textColor: 'text-indigo-600',
    },
    {
      label: 'در انتظار',
      value: stats?.pending || 0,
      icon: '⏳',
      bg: 'bg-white border-amber-100',
      textColor: 'text-amber-600',
    },
    {
      label: 'در حال انجام',
      value: stats?.in_progress || 0,
      icon: '🔄',
      bg: 'bg-white border-blue-100',
      textColor: 'text-blue-600',
    },
    {
      label: 'انجام شده',
      value: stats?.completed || 0,
      icon: '✅',
      bg: 'bg-white border-green-100',
      textColor: 'text-green-600',
    },
  ]

  const completion =
    stats?.total > 0
      ? Math.round((stats.completed / stats.total) * 100)
      : 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-l from-indigo-600 to-blue-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">
              👋 خوش آمدید، {user?.full_name}!
            </h1>
            <p className="text-indigo-100 text-sm mt-1">
              {isManager
                ? `داشبورد مدیریت — ${stats?.total || 0} وظیفه در سیستم`
                : `شما ${stats?.total || 0} وظیفه محوله دارید`}
            </p>
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-indigo-200 text-xs mb-1">پیشرفت کلی</p>
            <p className="text-3xl font-bold">{completion}٪</p>
          </div>
        </div>
        {stats?.total > 0 && (
          <div className="mt-4">
            <div className="bg-white/20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all duration-700"
                style={{ width: `${completion}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`${card.bg} border rounded-2xl p-4 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <span className={`text-3xl font-bold ${card.textColor}`}>
                {card.value}
              </span>
            </div>
            <p className="text-gray-600 text-sm font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Overdue Warning */}
      {stats?.overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 animate-fade-in">
          <span className="text-2xl flex-shrink-0">⚠️</span>
          <div className="flex-1">
            <p className="text-red-700 font-semibold text-sm">
              {stats.overdue} وظیفه از موعد گذشته است
            </p>
            <p className="text-red-500 text-xs mt-0.5">
              این وظایف نیاز به توجه فوری دارند
            </p>
          </div>
          <Link
            to="/tasks"
            className="text-xs text-red-600 hover:text-red-700 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-lg font-medium transition-colors flex-shrink-0"
          >
            مشاهده
          </Link>
        </div>
      )}

      {/* Recent Tasks */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">آخرین وظایف</h2>
          <Link
            to="/tasks"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            مشاهده همه ←
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-5xl">📭</span>
            <p className="text-gray-500 mt-3 text-sm">هیچ وظیفه‌ای ثبت نشده است</p>
            {isManager && (
              <Link
                to="/tasks"
                className="mt-4 inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-5 py-2.5 rounded-xl transition-colors font-medium"
              >
                ایجاد اولین وظیفه
              </Link>
            )}
          </div>
        ) : (
          <div>
            {recentTasks.map((task, i) => (
              <TaskRow
                key={task.id}
                task={task}
                isLast={i === recentTasks.length - 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className={`grid gap-3 ${isManager ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <Link
          to="/tasks"
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl p-5 flex items-center gap-4 transition-colors group"
        >
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
            ✅
          </div>
          <div>
            <p className="font-semibold">وظایف</p>
            <p className="text-indigo-200 text-xs mt-0.5">
              {isManager ? 'ایجاد و مدیریت وظایف' : 'مشاهده وظایف من'}
            </p>
          </div>
        </Link>

        {isManager && (
          <Link
            to="/users"
            className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 rounded-2xl p-5 flex items-center gap-4 transition-colors group"
          >
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
              👥
            </div>
            <div>
              <p className="font-semibold">کارمندان</p>
              <p className="text-gray-500 text-xs mt-0.5">مدیریت اعضای تیم</p>
            </div>
          </Link>
        )}

        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl">
            📊
          </div>
          <div>
            <p className="font-semibold text-gray-800">خلاصه وضعیت</p>
            <p className="text-gray-500 text-xs mt-0.5">
              {stats?.cancelled || 0} لغو شده &nbsp;·&nbsp; {stats?.in_progress || 0} در جریان
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function TaskRow({ task, isLast }) {
  const status = STATUS_MAP[task.status] || STATUS_MAP.pending
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium
  const overdue = isOverdue(task.due_date, task.status)

  return (
    <Link
      to="/tasks"
      className={`flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors ${!isLast ? 'border-b border-gray-50' : ''}`}
    >
      <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${status.dot}`}></div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium truncate ${overdue ? 'text-red-700' : 'text-gray-800'}`}
        >
          {task.title}
          {overdue && ' ⚠️'}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          {task.assignee?.full_name || 'بدون مسئول'}
          {task.due_date && ` · ${formatDate(task.due_date)}`}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium hidden sm:block ${priority.className}`}
        >
          {priority.label}
        </span>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium border ${status.className}`}
        >
          {status.label}
        </span>
      </div>
    </Link>
  )
}
