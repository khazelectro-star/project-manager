export function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  try {
    return date.toLocaleDateString('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return date.toLocaleDateString('fa-IR')
  }
}

export function isOverdue(dueDateStr, status) {
  if (!dueDateStr) return false
  if (['completed', 'cancelled'].includes(status)) return false
  return new Date(dueDateStr) < new Date()
}

export const STATUS_MAP = {
  pending: {
    label: 'در انتظار',
    className: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  in_progress: {
    label: 'در حال انجام',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  completed: {
    label: 'انجام شده',
    className: 'bg-green-100 text-green-700 border-green-200',
    dot: 'bg-green-500',
  },
  cancelled: {
    label: 'لغو شده',
    className: 'bg-red-100 text-red-700 border-red-200',
    dot: 'bg-red-500',
  },
}

export const PRIORITY_MAP = {
  high: { label: 'بالا', className: 'bg-red-100 text-red-700' },
  medium: { label: 'متوسط', className: 'bg-amber-100 text-amber-700' },
  low: { label: 'کم', className: 'bg-green-100 text-green-700' },
}
