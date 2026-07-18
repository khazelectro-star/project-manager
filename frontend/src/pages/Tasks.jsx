import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import Modal from '../components/Modal'
import {
  STATUS_MAP,
  PRIORITY_MAP,
  formatDate,
  isOverdue,
} from '../utils/helpers'

const STATUS_OPTIONS = [
  { value: '', label: 'همه وضعیت‌ها' },
  { value: 'pending', label: 'در انتظار' },
  { value: 'in_progress', label: 'در حال انجام' },
  { value: 'completed', label: 'انجام شده' },
  { value: 'cancelled', label: 'لغو شده' },
]

const PRIORITY_OPTIONS = [
  { value: '', label: 'همه اولویت‌ها' },
  { value: 'high', label: 'بالا' },
  { value: 'medium', label: 'متوسط' },
  { value: 'low', label: 'کم' },
]

export default function Tasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' })
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [viewingTask, setViewingTask] = useState(null)

  const isManager = user?.role === 'manager'

  const fetchTasks = useCallback(async (statusFilter = '', priorityFilter = '') => {
    try {
      const params = {}
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      const res = await api.get('/api/tasks', { params })
      setTasks(res.data)
    } catch {
      toast.error('خطا در بارگذاری وظایف')
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      await fetchTasks()
      if (isManager) {
        try {
          const res = await api.get('/api/users/employees')
          setEmployees(res.data)
        } catch {
          console.error('Error loading employees')
        }
      }
      setLoading(false)
    }
    init()
  }, [isManager, fetchTasks])

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value }
    setFilters(updated)
    if (key !== 'search') {
      fetchTasks(
        key === 'status' ? value : filters.status,
        key === 'priority' ? value : filters.priority
      )
    }
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('آیا از حذف این وظیفه اطمینان دارید؟')) return
    try {
      await api.delete(`/api/tasks/${taskId}`)
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      toast.success('وظیفه حذف شد')
    } catch {
      toast.error('خطا در حذف وظیفه')
    }
  }

  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/api/tasks/${taskId}`, { status: newStatus })
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data : t)))
      return res.data
    } catch {
      toast.error('خطا در به‌روزرسانی وضعیت')
    }
  }

  const filteredTasks = tasks.filter((task) => {
    if (!filters.search) return true
    const q = filters.search.toLowerCase()
    return (
      task.title.toLowerCase().includes(q) ||
      task.description?.toLowerCase().includes(q) ||
      task.assignee?.full_name?.toLowerCase().includes(q)
    )
  })

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            {isManager ? 'مدیریت وظایف' : 'وظایف من'}
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {filteredTasks.length} وظیفه
          </p>
        </div>
        {isManager && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <span>➕</span>
            وظیفه جدید
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="جستجو..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pr-9 pl-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white"
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task Grid */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          onCreateClick={isManager ? () => setShowCreateModal(true) : null}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isManager={isManager}
              onEdit={() => setEditingTask(task)}
              onDelete={() => handleDelete(task.id)}
              onStatusUpdate={handleStatusUpdate}
              onView={() => setViewingTask(task)}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <TaskFormModal
          employees={employees}
          onClose={() => setShowCreateModal(false)}
          onSave={async (data) => {
            try {
              const res = await api.post('/api/tasks', data)
              setTasks((prev) => [res.data, ...prev])
              setShowCreateModal(false)
              toast.success('وظیفه با موفقیت ایجاد شد ✓')
            } catch (error) {
              toast.error(
                error.response?.data?.detail || 'خطا در ایجاد وظیفه'
              )
              throw error
            }
          }}
        />
      )}

      {/* Edit Modal */}
      {editingTask && (
        <TaskFormModal
          task={editingTask}
          employees={employees}
          onClose={() => setEditingTask(null)}
          onSave={async (data) => {
            try {
              const res = await api.put(`/api/tasks/${editingTask.id}`, data)
              setTasks((prev) =>
                prev.map((t) => (t.id === editingTask.id ? res.data : t))
              )
              setEditingTask(null)
              toast.success('وظیفه به‌روز شد ✓')
            } catch (error) {
              toast.error(
                error.response?.data?.detail || 'خطا در به‌روزرسانی وظیفه'
              )
              throw error
            }
          }}
        />
      )}

      {/* View Modal */}
      {viewingTask && (
        <ViewTaskModal
          task={tasks.find((t) => t.id === viewingTask.id) || viewingTask}
          isManager={isManager}
          onClose={() => setViewingTask(null)}
          onStatusUpdate={async (newStatus) => {
            const updated = await handleStatusUpdate(viewingTask.id, newStatus)
            if (updated) setViewingTask(updated)
          }}
          onNotesUpdate={async (notes) => {
            try {
              const res = await api.put(`/api/tasks/${viewingTask.id}`, {
                notes,
              })
              setTasks((prev) =>
                prev.map((t) => (t.id === viewingTask.id ? res.data : t))
              )
              setViewingTask(res.data)
              toast.success('یادداشت ذخیره شد ✓')
            } catch {
              toast.error('خطا در ذخیره یادداشت')
            }
          }}
          onEdit={
            isManager
              ? () => {
                  setEditingTask(viewingTask)
                  setViewingTask(null)
                }
              : null
          }
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Task Card                                                           */
/* ------------------------------------------------------------------ */
function TaskCard({ task, isManager, onEdit, onDelete, onStatusUpdate, onView }) {
  const status = STATUS_MAP[task.status] || STATUS_MAP.pending
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium
  const overdue = isOverdue(task.due_date, task.status)

  return (
    <div
      className={`bg-white rounded-2xl border ${overdue ? 'border-red-200' : 'border-gray-200'} p-5 hover:shadow-md transition-all cursor-pointer group`}
      onClick={onView}
    >
      {/* Priority + Status */}
      <div className="flex items-center justify-between mb-3">
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${priority.className}`}
        >
          اولویت {priority.label}
        </span>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium border ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 text-sm leading-relaxed mb-2 line-clamp-2 group-hover:text-indigo-700 transition-colors">
        {task.title}
        {overdue && <span className="text-red-500 mr-1">⚠️</span>}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Meta */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1.5">
          {task.assignee ? (
            <>
              <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                {task.assignee.full_name.charAt(0)}
              </div>
              <span className="text-xs text-gray-600">
                {task.assignee.full_name}
              </span>
            </>
          ) : (
            <span className="text-xs text-gray-400">بدون مسئول</span>
          )}
        </div>
        {task.due_date && (
          <span
            className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}
          >
            📅 {formatDate(task.due_date)}
          </span>
        )}
      </div>

      {/* Actions */}
      <div
        className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-50"
        onClick={(e) => e.stopPropagation()}
      >
        {isManager ? (
          <>
            <button
              onClick={onEdit}
              className="flex-1 text-xs bg-gray-100 hover:bg-indigo-100 text-gray-700 hover:text-indigo-700 py-2 rounded-xl transition-colors font-medium"
            >
              ✏️ ویرایش
            </button>
            <button
              onClick={onDelete}
              className="flex-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-xl transition-colors font-medium"
            >
              🗑️ حذف
            </button>
          </>
        ) : (
          <select
            value={task.status}
            onChange={(e) => onStatusUpdate(task.id, e.target.value)}
            className="flex-1 text-xs border border-gray-200 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
          >
            <option value="pending">در انتظار</option>
            <option value="in_progress">در حال انجام</option>
            <option value="completed">انجام شده</option>
          </select>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Task Form Modal (Create / Edit)                                     */
/* ------------------------------------------------------------------ */
function TaskFormModal({ task, employees, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    due_date: task?.due_date ? task.due_date.split('T')[0] : '',
    assigned_to_id: task?.assigned_to_id || '',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave({
        ...form,
        due_date: form.due_date
          ? new Date(form.due_date).toISOString()
          : null,
        assigned_to_id: form.assigned_to_id
          ? parseInt(form.assigned_to_id)
          : null,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={task ? 'ویرایش وظیفه' : 'ایجاد وظیفه جدید'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            عنوان وظیفه <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            placeholder="عنوان وظیفه را وارد کنید"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            توضیحات
          </label>
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="توضیحات و جزئیات وظیفه را بنویسید..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              اولویت
            </label>
            <select
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value })
              }
              className="w-full px-3 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
            >
              <option value="high">🔴 بالا</option>
              <option value="medium">🟡 متوسط</option>
              <option value="low">🟢 کم</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              تاریخ سررسید
            </label>
            <input
              type="date"
              value={form.due_date}
              onChange={(e) =>
                setForm({ ...form, due_date: e.target.value })
              }
              className="w-full px-3 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
              dir="ltr"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            کارمند مسئول
          </label>
          <select
            value={form.assigned_to_id}
            onChange={(e) =>
              setForm({ ...form, assigned_to_id: e.target.value })
            }
            className="w-full px-3 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
          >
            <option value="">بدون تخصیص</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-3 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-60 font-semibold shadow-sm"
          >
            {loading
              ? 'در حال ذخیره...'
              : task
              ? 'به‌روزرسانی'
              : 'ایجاد وظیفه'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* View Task Modal                                                     */
/* ------------------------------------------------------------------ */
function ViewTaskModal({
  task,
  isManager,
  onClose,
  onStatusUpdate,
  onNotesUpdate,
  onEdit,
}) {
  const [notes, setNotes] = useState(task.notes || '')
  const [currentStatus, setCurrentStatus] = useState(task.status)
  const [savingNotes, setSavingNotes] = useState(false)

  const status = STATUS_MAP[currentStatus] || STATUS_MAP.pending
  const priority = PRIORITY_MAP[task.priority] || PRIORITY_MAP.medium
  const overdue = isOverdue(task.due_date, currentStatus)

  const handleStatusChange = async (newStatus) => {
    setCurrentStatus(newStatus)
    await onStatusUpdate(newStatus)
    toast.success('وضعیت وظیفه به‌روز شد')
  }

  const handleNotesSave = async () => {
    setSavingNotes(true)
    await onNotesUpdate(notes)
    setSavingNotes(false)
  }

  return (
    <Modal title="جزئیات وظیفه" onClose={onClose} size="lg">
      <div className="p-5 space-y-5">
        {/* Title + Actions */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-gray-900 leading-relaxed flex-1">
            {task.title}
          </h3>
          {isManager && onEdit && (
            <button
              onClick={onEdit}
              className="flex-shrink-0 text-xs bg-gray-100 hover:bg-indigo-100 text-gray-700 hover:text-indigo-700 px-3 py-1.5 rounded-lg transition-colors font-medium"
            >
              ✏️ ویرایش
            </button>
          )}
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-xs px-3 py-1.5 rounded-full font-medium border ${status.className}`}
          >
            {status.label}
          </span>
          <span
            className={`text-xs px-3 py-1.5 rounded-full font-medium ${priority.className}`}
          >
            اولویت {priority.label}
          </span>
          {overdue && (
            <span className="text-xs px-3 py-1.5 rounded-full font-medium bg-red-100 text-red-700">
              ⚠️ گذشته از موعد
            </span>
          )}
        </div>

        {/* Description */}
        {task.description && (
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs font-semibold text-gray-500 mb-2">توضیحات</p>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {task.description}
            </p>
          </div>
        )}

        {/* Meta Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          <InfoBox
            label="مسئول وظیفه"
            value={task.assignee?.full_name || 'بدون مسئول'}
          />
          <InfoBox
            label="تاریخ سررسید"
            value={task.due_date ? formatDate(task.due_date) : 'تعیین نشده'}
            isRed={overdue}
          />
          <InfoBox
            label="ایجاد توسط"
            value={task.creator?.full_name || '-'}
          />
          <InfoBox
            label="تاریخ ثبت"
            value={formatDate(task.created_at)}
          />
        </div>

        {/* Employee Status Update */}
        {!isManager && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">
              به‌روزرسانی وضعیت
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'pending', label: 'در انتظار', emoji: '⏳' },
                { value: 'in_progress', label: 'در حال انجام', emoji: '🔄' },
                { value: 'completed', label: 'انجام شده', emoji: '✅' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleStatusChange(opt.value)}
                  className={`text-xs py-2.5 rounded-xl border font-medium transition-all ${
                    currentStatus === opt.value
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="block mb-0.5">{opt.emoji}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            {!isManager ? 'یادداشت پیشرفت کار' : 'یادداشت‌های کارمند'}
          </p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isManager}
            placeholder={
              !isManager
                ? 'پیشرفت، مشکلات یا نکات مهم را اینجا بنویسید...'
                : 'کارمند هنوز یادداشتی ثبت نکرده است'
            }
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none disabled:bg-gray-50 disabled:text-gray-600 bg-gray-50 focus:bg-white transition-all"
          />
          {!isManager && (
            <button
              onClick={handleNotesSave}
              disabled={savingNotes}
              className="mt-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition-colors disabled:opacity-60 font-medium"
            >
              {savingNotes ? 'در حال ذخیره...' : '💾 ذخیره یادداشت'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}

function InfoBox({ label, value, isRed = false }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p
        className={`text-sm font-semibold ${isRed ? 'text-red-600' : 'text-gray-800'}`}
      >
        {value}
      </p>
    </div>
  )
}

function EmptyState({ onCreateClick }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center">
      <span className="text-6xl">📭</span>
      <h3 className="text-lg font-bold text-gray-800 mt-4">وظیفه‌ای یافت نشد</h3>
      <p className="text-gray-500 text-sm mt-2 max-w-xs mx-auto">
        {onCreateClick
          ? 'وظایف را به کارمندان خود تخصیص دهید تا آن‌ها بتوانند کار خود را مدیریت کنند'
          : 'هیچ وظیفه‌ای به شما تخصیص داده نشده است'}
      </p>
      {onCreateClick && (
        <button
          onClick={onCreateClick}
          className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          ➕ ایجاد اولین وظیفه
        </button>
      )}
    </div>
  )
}
