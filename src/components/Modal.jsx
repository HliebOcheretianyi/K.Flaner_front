import { useEffect, useRef } from 'react'
import './Modal.css'

/** Native <dialog> as a modal: focus trap, Esc to close and the backdrop come from the browser. */
export default function Modal({ open, onClose, title, children }) {
  const dialog = useRef(null)

  useEffect(() => {
    const node = dialog.current
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="modal__body">
        <button type="button" className="modal__close" aria-label="Закрити" onClick={onClose}>
          ×
        </button>
        <h2 id="modal-title" className="modal__title">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
