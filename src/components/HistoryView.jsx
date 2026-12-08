import { useState } from 'react'
import { Undo2, ArrowRight } from 'lucide-react'
import { fmtDateTime, dayKey } from '../lib/utils.js'

export default function HistoryView({ store, studentId, setStudentId, toast }) {
  const { data, undo } = store
  const [date, setDate] = useState('')
  const [q, setQ] = useState('')
  const list = data.history.filter(
    (h) => (!studentId || h.studentId === studentId) && (!date || dayKey(h.at) === date) && h.studentName.toLowerCase().includes(q.trim().toLowerCase())
  )
  return (
    <section className="page">
      <h2>Tarix</h2>
      <div className="filters">
        <select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
          <option value="">Barcha o'quvchilar</option>
          {data.students.map((s) => <option key={s.id} value={s.id}>{s.name} {s.surname}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input placeholder="Ism bo'yicha qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {list.length === 0 ? <div className="empty"><p>Tarix bo'sh</p></div> : (
        <ul className="list">
          {list.map((h) => (
            <li key={h.id} className="item compact" style={h.undone ? { opacity: 0.5 } : null}>
              <div className={`delta ${h.delta > 0 ? 'ok' : 'bad'}`}>{h.delta > 0 ? '+' : ''}{h.delta}%</div>
              <div className="info">
                <strong className="ellipsis">{h.studentName}</strong>
                <small className="muted">{fmtDateTime(h.at)} · {h.from}% <ArrowRight size={10} /> {h.to}%{h.undone ? ' · bekor qilingan' : ''}</small>
              </div>
              {!h.undone && (
                <button className="btn ghost sm" onClick={() => { undo(h.id); toast('Amal bekor qilindi') }}><Undo2 size={14} /> Bekor</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
