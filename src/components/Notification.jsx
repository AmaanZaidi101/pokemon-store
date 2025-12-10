import { useEffect } from 'react'

export default function Notification({ message, type = 'info', onClose }) {
  useEffect(() => {
    if (message && onClose) {
      const timer = setTimeout(() => {
        onClose()
      }, 3000)

      return () => clearTimeout(timer)
    }
  }, [message, onClose])

  if (!message) return null

  const typeClasses = {
    success: 'notification-success',
    error: 'notification-error',
    info: 'notification-info',
  }

  return (
    <div className={`notification ${typeClasses[type]}`}>
      <div className="notification-content">
        <span>{message}</span>
        <button onClick={onClose} className="notification-close">
          ✕
        </button>
      </div>
    </div>
  )
}
