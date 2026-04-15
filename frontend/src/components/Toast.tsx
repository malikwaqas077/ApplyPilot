import { useEffect } from 'react'

export default function Toast({
  message,
  onClose,
  variant = 'success'
}: {
  message: string | null
  onClose: () => void
  variant?: 'success' | 'error'
}) {
  useEffect(() => {
    if (message) {
      const t = setTimeout(onClose, 2500)
      return () => clearTimeout(t)
    }
  }, [message, onClose])

  if (!message) return null
  const color = variant === 'success' ? 'bg-green-600' : 'bg-red-600'
  return (
    <div className={`fixed bottom-6 right-6 z-50 ${color} text-white px-4 py-2 rounded-md shadow-lg text-sm`}>
      {message}
    </div>
  )
}
