import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

function TimedComponent({
  children,
  duration = 5000,
  onDisappear = () => {},
  showCloseButton = false,
}) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onDisappear()
    }, duration)

    // Cleanup timer on unmount
    return () => clearTimeout(timer)
  }, [duration, onDisappear])

  const handleClose = () => {
    setIsVisible(false)
    onDisappear()
  }

  if (!isVisible) return null

  return (
    <>
      {showCloseButton && (
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 btn btn-sm btn-ghost btn-circle z-10"
        >
          ×
        </button>
      )}
      {children}
    </>
  )
}

export default function TimedAlert({
  type = "info",
  message,
  duration = 5000,
  onDisappear = () => {},
  showCloseButton = true,
}) {
  const alertClasses = {
    success: "alert-success",
    error: "alert-error",
    warning: "alert-warning",
    info: "alert-info",
  }

  const icons = {
    success: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 shrink-0 stroke-current"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    error: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 shrink-0 stroke-current"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    warning: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 shrink-0 stroke-current"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L5.268 15.5c-.77.833.192 2.5 1.732 2.5z"
        />
      </svg>
    ),
    info: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 shrink-0 stroke-current"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  }

  return (
    <TimedComponent duration={duration} onDisappear={onDisappear} showCloseButton={showCloseButton}>
      <div className="toast toast-center z-[1050]">
        <div className={`text-lg text-bold alert ${alertClasses[type]}`}>
          {icons[type]}
          <span>{message}</span>
        </div>
      </div>
    </TimedComponent>
  )
}
