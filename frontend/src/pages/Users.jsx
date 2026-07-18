import { useState, useEffect } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner'
import Modal from '../components/Modal'
import { formatDate } from '../utils/helpers'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/api/users')
        setUsers(res.data)
      } catch {
        toast.error('خطا در بارگذاری کاربران')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleDelete = async (userId) => {
    if (!window.confirm('آیا از حذف این کارمند اطمینان دارید؟')) return
    try {
      await api.delete(`/api/users/${userId}`)
      setUsers((prev) => prev.filter((u) => u.id !== userId))
      toast.success('کارمند حذف شد')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'خطا در حذف کارمند')
    }
  }

  if (loading) return <LoadingSpinner />

  const managers = users.filter((u) => u.role === 'manager')
  const employees = users.filter((u) => u.role === 'employee')

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">مدیریت کارمندان</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {employees.length} کارمند · {managers.length} مدیر
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
        >
          <span>➕</span>
          افزودن کارمند
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-indigo-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-indigo-600">{users.length}</p>
          <p className="text-xs text-gray-500 mt-1">کل اعضا</p>
        </div>
        <div className="bg-white border border-green-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-green-600">{employees.length}</p>
          <p className="text-xs text-gray-500 mt-1">کارمند</p>
        </div>
        <div className="bg-white border border-purple-100 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-purple-600">{managers.length}</p>
          <p className="text-xs text-gray-500 mt-1">مدیر</p>
        </div>
      </div>

      {/* Managers */}
      <Section
        title="مدیران"
        color="indigo"
        count={managers.length}
        emptyMsg="هیچ مدیری ثبت نشده است"
      >
        {managers.map((user) => (
          <UserCard key={user.id} user={user} onDelete={null} />
        ))}
      </Section>

      {/* Employees */}
      <Section
        title="کارمندان"
        color="green"
        count={employees.length}
        emptyMsg="هیچ کارمندی ثبت نشده است"
        onAdd={() => setShowAddModal(true)}
      >
        {employees.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            onDelete={() => handleDelete(user.id)}
          />
        ))}
      </Section>

      {/* Add User Modal */}
      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onSave={async (data) => {
            try {
              const res = await api.post('/api/users', data)
              setUsers((prev) => [...prev, res.data])
              setShowAddModal(false)
              toast.success('کارمند با موفقیت اضافه شد ✓')
            } catch (error) {
              toast.error(
                error.response?.data?.detail || 'خطا در افزودن کارمند'
              )
              throw error
            }
          }}
        />
      )}
    </div>
  )
}

function Section({ title, color, count, emptyMsg, onAdd, children }) {
  const dotColor = {
    indigo: 'bg-indigo-500',
    green: 'bg-green-500',
  }[color]

  const items = Array.isArray(children) ? children : children ? [children] : []

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`}></span>
        <h2 className="text-sm font-bold text-gray-700">{title}</h2>
        <span className="text-xs text-gray-400">({count})</span>
      </div>
      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
          <span className="text-4xl">👤</span>
          <p className="text-gray-500 text-sm mt-2">{emptyMsg}</p>
          {onAdd && (
            <button
              onClick={onAdd}
              className="mt-3 text-sm text-indigo-600 hover:underline"
            >
              افزودن اولین کارمند
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {children}
        </div>
      )}
    </div>
  )
}

function UserCard({ user, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center text-indigo-700 font-bold text-xl">
            {user.full_name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {user.full_name}
            </p>
            <p className="text-gray-400 text-xs">@{user.username}</p>
          </div>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${
            user.role === 'manager'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {user.role === 'manager' ? 'مدیر' : 'کارمند'}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>✉️</span>
          <span className="truncate" dir="ltr">
            {user.email}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>📅</span>
          <span>عضویت از {formatDate(user.created_at)}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span>🟢</span>
          <span className="text-green-600 font-medium">فعال</span>
        </div>
      </div>

      {onDelete && (
        <button
          onClick={onDelete}
          className="mt-4 w-full text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 py-2.5 rounded-xl transition-colors font-medium"
        >
          🗑️ حذف کارمند
        </button>
      )}
    </div>
  )
}

function AddUserModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    role: 'employee',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) {
      toast.error('رمز عبور باید حداقل ۶ کاراکتر باشد')
      return
    }
    setLoading(true)
    try {
      await onSave(form)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="افزودن کارمند جدید" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            نام کامل <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) =>
              setForm({ ...form, full_name: e.target.value })
            }
            required
            placeholder="نام و نام خانوادگی"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            نام کاربری <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
            required
            placeholder="username"
            dir="ltr"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all text-left"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            ایمیل <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            placeholder="email@company.ir"
            dir="ltr"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all text-left"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            رمز عبور <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
            placeholder="حداقل ۶ کاراکتر"
            dir="ltr"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50 focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            نقش
          </label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-gray-50"
          >
            <option value="employee">👤 کارمند</option>
            <option value="manager">👑 مدیر</option>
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
            {loading ? 'در حال افزودن...' : '✓ افزودن کارمند'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
