import { useState } from 'react'
import { Plus, Minus, Search, Pencil, Trash2, History, UserPlus, ChevronLeft } from 'lucide-react'
import StudentModal from './StudentModal.jsx'
import { fullName, statusOf } from '../lib/utils.js'

export default function Students({ store, group, onBack, onHistory, toast }) {
  const { data, adjust, addStudent, updateStudent, removeStudent } = store
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(null)
  const all = data.students.filter((s) => s.groupId === group.id)
  const list = all.filter((s) => (fullName(s) + ' ' + (s.phone || '')).toLowerCase().includes(q.trim().toLowerCase()))

  const save = (v) => {
    if (modal === 'new') addStudent(group.id, v)
    else updateStudent(modal.id, v)
    toast(modal === 'new' ? "O'quvchi qo'shildi" : 'Saqlandi')
    setModal(null)
  }
  const del = (s) => {
    if (window.confirm(`${fullName(s)} o'chirilsinmi?`)) {
      removeStudent(s.id)
      toast("O'quvchi o'chirildi")
    }
  }
  return (
    <section className="page">
      <button className="back" onClick={onBack}><ChevronLeft size={18} /> Guruhlar</button>
      <div className="row between wrap gap">
        <div><h2>{group.name}</h2><small className="muted">{all.length} ta o'quvchi</small></div>
        <button className="btn primary" onClick={() => setModal('new')}><Plus size={16} /> O'quvchi</button>
      </div>
      {all.length > 0 && <div className="search"><Search size={16} /><input placeholder="Ism bo'yicha qidirish" value={q} onChange={(e) => setQ(e.target.value)} /></div>}
      {list.length === 0 ? (
        <div className="empty"><UserPlus size={28} /><p>{all.length ? 'Hech narsa topilmadi' : "Bu guruhda hali o'quvchi yo'q."}</p></div>
      ) : (
        <ul className="list">
          {list.map((s) => {
            const st = statusOf(s.percent)
            return (
              <li key={s.id} className="item">
                <div className="avatar">{(s.name[0] || '?').toUpperCase()}</div>
                <div className="info">
                  <div className="row between gap">
                    <strong className="ellipsis">{fullName(s)}</strong>
                    <span className={`badge ${st.c}`}>{st.t}</span>
                  </div>
                  {s.phone && <small className="muted">{s.phone}</small>}
                  <div className="row gap center">
                    <div className="bar"><i style={{ width: s.percent + '%' }} /></div>
                    <b className="pct">{s.percent}%</b>
                  </div>
                </div>
                <div className="actions">
                  <button className="round" onClick={() => adjust(s.id, -5)} disabled={s.percent <= 0} aria-label="5% ayirish"><Minus size={18} /></button>
                  <button className="round plus" onClick={() => adjust(s.id, 5)} disabled={s.percent >= 100} aria-label="5% qo'shish"><Plus size={18} /></button>
                  <button className="icon-btn" onClick={() => onHistory(s.id)} aria-label="Tarix"><History size={16} /></button>
                  <button className="icon-btn" onClick={() => setModal(s)} aria-label="Tahrirlash"><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => del(s)} aria-label="O'chirish"><Trash2 size={16} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {modal && <StudentModal student={modal === 'new' ? null : modal} onSave={save} onClose={() => setModal(null)} />}
    </section>
  )
}
