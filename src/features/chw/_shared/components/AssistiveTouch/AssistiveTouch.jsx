import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const CONTROL_SIZE = 44
const MENU_WIDTH = 200
const MENU_HEIGHT = 68

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export default function AssistiveTouch() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const dragRef = useRef(null)
  const movedRef = useRef(false)
  const [position, setPosition] = useState(null)
  const [menuPosition, setMenuPosition] = useState(null)
  const [openPath, setOpenPath] = useState(null)
  const open = openPath === pathname

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsidePointer = (event) => {
      if (buttonRef.current?.contains(event.target) || menuRef.current?.contains(event.target)) return
      setOpenPath(null)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const normalizedPath = pathname.replace(/\/+$/, '')
  if (pathname === '/' || normalizedPath.endsWith('/analytics-2')) return null

  const toggleMenu = () => {
    if (movedRef.current) {
      movedRef.current = false
      return
    }
    if (open) {
      setOpenPath(null)
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      const menuWidth = Math.min(MENU_WIDTH, window.innerWidth - 24)
      const x = clamp(rect.right - menuWidth, 12, window.innerWidth - menuWidth - 12)
      const above = rect.top - MENU_HEIGHT - 8
      const placeAbove = above >= 12
      const y = placeAbove
        ? above
        : clamp(rect.bottom + 8, 12, window.innerHeight - MENU_HEIGHT - 12)
      setMenuPosition({ x, y, origin: placeAbove ? 'bottom right' : 'top right' })
    }
    setOpenPath(pathname)
  }

  const startDrag = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const origin = position || { x: rect.left, y: rect.top }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: origin.x,
      originY: origin.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setPosition(origin)
  }

  const moveControl = (event) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!movedRef.current && Math.hypot(dx, dy) < 5) return
    movedRef.current = true
    setOpenPath(null)
    setPosition({
      x: clamp(drag.originX + dx, 8, window.innerWidth - CONTROL_SIZE - 8),
      y: clamp(drag.originY + dy, 8, window.innerHeight - CONTROL_SIZE - 8),
    })
  }

  const endDrag = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
  }

  const controlStyle = position
    ? { left: position.x, top: position.y }
    : undefined
  const menuStyle = menuPosition
    ? { left: menuPosition.x, top: menuPosition.y, transformOrigin: menuPosition.origin }
    : undefined

  return (
    <div className="assistive-touch">
      {open && (
        <section
          className="assistive-touch__menu"
          ref={menuRef}
          style={menuStyle}
          role="menu"
          aria-label="Quick navigation"
        >
          <button
            type="button"
            role="menuitem"
            className="assistive-touch__back"
            autoFocus
            onClick={() => {
              setOpenPath(null)
              navigate('/')
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m14.5 5-7 7 7 7M8 12h12" />
            </svg>
            <span>
              <strong>Feature list</strong>
              <small>All prototypes</small>
            </span>
          </button>
        </section>
      )}
      <button
        ref={buttonRef}
        type="button"
        className={`assistive-touch__button${open ? ' is-open' : ''}`}
        style={controlStyle}
        aria-label={open ? 'Close quick navigation' : 'Open quick navigation'}
        aria-expanded={open}
        onPointerDown={startDrag}
        onPointerMove={moveControl}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={toggleMenu}
      >
        <span className="assistive-touch__ring" aria-hidden="true">
          <i />
        </span>
      </button>
    </div>
  )
}
