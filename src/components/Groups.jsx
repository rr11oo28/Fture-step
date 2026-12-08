import { useState } from 'react'
import { Plus, Pencil, Trash2, ChevronRight, FolderPlus } from 'lucide-react'
import NameModal from './NameModal.jsx'
import { fmtDateTime } from '../lib/utils.js'

export default function Groups({ store, onOpen, toast }) {
  const { data, addGroup, updateGroup, removeGroup } = store
  const [modal, setModal] = useState(null) // null | 'new' | group
  const save = (name) => {
    if (modal === 'new') addGroup(name)
    else updateGroup(modal.id, name)
    setModal(null)
    toast('Saqlandi')
  }
  const del = (e, g) => {
    e.stopPropagation()
    const n = data.students.filter((s) => s.groupId === g.id).length
    if (window.confirm(`"${g.name}" guruhi va undagi ${n} ta o'quvchi o'chiriladi. Davom etilsinmi?`)) {
      removeGroup(g.id)
      toast("Guruh o'chirildi")
    }
  }
  const full = data.students.filter((s) => s.percent === 100).length
  return (
    <section className="page">
      <div className="row between wrap gap">
        <h2>Guruhlar</h2>
        <button className="btn primary" onClick={() => setModal('new')}><Plus size={16} /> Guruh qo'shish</button>
      </div>
      <div className="stats three">
        <div className="stat"><b>{data.groups.length}</b><small className="muted">Guruhlar</small></div>
        <div className="stat"><b>{data.students.length}</b><small className="muted">O'quvchilar</small></div>
        <div className="stat"><b>{full}</b><small className="muted">100% davomad</small></div>
      </div>
      {data.groups.length === 0 ? (
        <div className="empty"><FolderPlus size={28} /><p>Hali guruh yo'q. Birinchisini qo'shing.</p></div>
      ) : (
        <ul className="list">
          {data.groups.map((g) => {
            const n = data.students.filter((s) => s.groupId === g.id).length
            return (
              <li key={g.id} className="item clickable compact" onClick={() => onOpen(g.id)}>
                <div className="avatar">{g.name[0].toUpperCase()}</div>
                <div className="info"><strong className="ellipsis">{g.name}</strong><small className="muted">{n} ta o'quvchi</small></div>
                <button className="icon-btn" onClick={(e) => { e.stopPropagation(); setModal(g) }} aria-label="Tahrirlash"><Pencil size={16} /></button>
                <button className="icon-btn danger" onClick={(e) => del(e, g)} aria-label="O'chirish"><Trash2 size={16} /></button>
                <ChevronRight size={18} className="muted" />
              </li>
            )
          })}
        </ul>
      )}
      <div className="panel">
        <h4>Oxirgi o'zgarishlar</h4>
        {data.history.length === 0 ? <p className="muted">Hali o'zgarish yo'q</p> : data.history.slice(0, 6).map((h) => (
          <div className="line" key={h.id}>
            <span className="ellipsis">{h.studentName} <small className="muted">· {h.groupName ? h.groupName + ' · ' : ''}{fmtDateTime(h.at)}</small></span>
            <b className={h.delta > 0 ? 'ok-t' : 'bad-t'} style={h.undone ? { textDecoration: 'line-through', opacity: 0.5 } : null}>{h.delta > 0 ? '+' : ''}{h.delta}%</b>
          </div>
        ))}
      </div>
      {modal && <NameModal title={modal === 'new' ? 'Yangi guruh' : 'Guruh nomini o‘zgartirish'} initial={modal === 'new' ? '' : modal.name} onSave={save} onClose={() => setModal(null)} />}
    </section>
  )
}
