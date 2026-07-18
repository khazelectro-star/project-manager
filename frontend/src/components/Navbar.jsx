import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('با موفقیت خارج شدید')
  }

  const navItems = [
    { path: '/', label: 'داشبورد', icon: '🏠' },
    { path: '/tasks', label: 'وظایف', icon: '✅' },
    ...(user?.role === 'manager'
      ? [{ path: '/users', label: 'کارمندان', icon: '👥' }]
      : []),
  ]

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-lg">📋</span>
            </div>
            <span className="font-bold text-gray-900 text-base hidden sm:block">
              مدیریت وظایف
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive(item.path)
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>

          {/* User + Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                {user?.full_name?.charAt(0)}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-gray-800">
                  {user?.full_name}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role === 'manager' ? 'مدیر' : 'کارمند'}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="hidden sm:flex text-sm text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition-colors items-center gap-1.5"
            >
              <span>🚪</span>
              خروج
            </button>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-2 animate-fade-in">
            <div className="flex items-center gap-2.5 px-3 py-2 mb-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                {user?.full_name?.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {user?.full_name}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role === 'manager' ? 'مدیر' : 'کارمند'}
                </p>
              </div>
            </div>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 text-sm rounded-xl mx-1 my-0.5 transition-colors ${
                  isActive(item.path)
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-3 text-sm rounded-xl mx-1 my-0.5 text-red-600 hover:bg-red-50 w-full transition-colors"
            >
              <span>🚪</span>
              خروج از سیستم
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}
