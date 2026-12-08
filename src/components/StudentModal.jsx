import { useState } from 'react'
import { X } from 'lucide-react'

export default function StudentModal({ student, onSave, onClose }) {
  const [f, setF] = useState({ name: student?.name || '', surname: student?.surname || '', phone: student?.phone || '', percent: student?.percent ?? 100 })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.surname.trim()) return setErr('Ism va familiyani kiriting')
    const pc = Number(f.percent)
    if (String(f.percent).trim() === '' || Number.isNaN(pc) || pc < 0 || pc > 100) return setErr('Foiz 0 dan 100 gacha bo‘lishi kerak')
    onSave({ name: f.name.trim(), surname: f.surname.trim(), phone: f.phone.trim(), percent: pc })
  }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="row between">
          <h3>{student ? "O'quvchini tahrirlash" : "Yangi o'quvchi"}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Yopish"><X size={18} /></button>
        </div>
        <label>Ism<input value={f.name} onChange={set('name')} autoFocus /></label>
        <label>Familiya<input value={f.surname} onChange={set('surname')} /></label>
        <label>Telefon (ixtiyoriy)<input value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="+998 90 123 45 67" /></label>
        <label>Davomad foizi<input type="number" min="0" max="100" value={f.percent} onChange={set('percent')} inputMode="numeric" /></label>
        {err && <p className="err">{err}</p>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Bekor qilish</button>
          <button type="submit" className="btn primary">Saqlash</button>
        </div>
      </form>
    </div>
  )
}
