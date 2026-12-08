import { useState } from 'react'

export default function NameModal({ title, initial = '', onSave, onClose }) {
  const [v, setV] = useState(initial)
  const submit = (e) => { e.preventDefault(); if (v.trim()) onSave(v.trim()) }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{title}</h3>
        <label>Guruh nomi<input value={v} onChange={(e) => setV(e.target.value)} placeholder="Masalan: 1-guruh" autoFocus /></label>
        <div className="row end gap">
          <button type="button" className="btn ghost" onClick={onClose}>Bekor qilish</button>
          <button type="submit" className="btn primary">Saqlash</button>
        </div>
      </form>
    </div>
  )
}
