import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimesCircle } from 'react-icons/fa'

export default function Alert({ type = 'info', message, onClose }) {
  const types = {
    success: {
      icon: <FaCheckCircle className="text-green-500" />,
      bg: 'bg-green-50',
      border: 'border-green-400',
      text: 'text-green-800'
    },
    error: {
      icon: <FaTimesCircle className="text-red-500" />,
      bg: 'bg-red-50',
      border: 'border-red-400',
      text: 'text-red-800'
    },
    warning: {
      icon: <FaExclamationCircle className="text-yellow-500" />,
      bg: 'bg-yellow-50',
      border: 'border-yellow-400',
      text: 'text-yellow-800'
    },
    info: {
      icon: <FaInfoCircle className="text-blue-500" />,
      bg: 'bg-blue-50',
      border: 'border-blue-400',
      text: 'text-blue-800'
    }
  }

  const style = types[type]

  return (
    <div className={`${style.bg} border-l-4 ${style.border} p-4 rounded-md mb-4`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {style.icon}
          <p className={`text-sm ${style.text}`}>{message}</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <FaTimesCircle size={16} />
          </button>
        )}
      </div>
    </div>
  )
}