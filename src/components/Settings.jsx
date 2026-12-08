import { useRef } from 'react'
import { Save, Download, Upload, FileSpreadsheet, Trash2, Smartphone } from 'lucide-react'
import { download, toCSV, fmtDateTime } from '../lib/utils.js'

export default function Settings({ store, toast, installPrompt, onInstall }) {
  const { data, savedAt, saveError, saveNow, importData, clearAll } = store
  const file = useRef()
  const stamp = new Date().toISOString().slice(0, 10)

  const onFile = (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      try {
        const obj = JSON.parse(r.result)
        if (!window.confirm("Joriy ma'lumotlar import qilinayotgan fayl bilan almashtiriladi. Davom etilsinmi?")) return
        importData(obj)
        toast('Import muvaffaqiyatli')
      } catch {
        toast('Fayl xato yoki buzilgan')
      }
    }
    r.readAsText(f)
  }
  const clear = () => {
    if (window.confirm("Barcha ma'lumotlar o'chiriladi. Bu amalni qaytarib bo'lmaydi. Davom etilsinmi?") && window.confirm('Rostdan ham hammasini tozalaysizmi?')) {
      clearAll()
      toast("Ma'lumotlar tozalandi")
    }
  }
  return (
    <section className="page">
      <h2>Sozlamalar</h2>
      <div className="panel">
        <h4>Saqlash</h4>
        <p className={saveError ? 'bad-t' : 'muted'}>{saveError ? 'Saqlashda xato! Brauzer xotirasi to‘lgan bo‘lishi mumkin.' : `Avtomatik saqlanadi. Oxirgi saqlash: ${fmtDateTime(savedAt)}`}</p>
        <button className="btn primary" onClick={() => toast(saveNow() ? 'Saqlandi' : 'Saqlashda xato')}><Save size={16} /> Hozir saqlash</button>
      </div>
      <div className="panel">
        <h4>Eksport / Import</h4>
        <div className="row gap wrap">
          <button className="btn" onClick={() => download(`future-step-${stamp}.json`, JSON.stringify({ app: 'FUTURE STEP', exportedAt: new Date().toISOString(), groups: data.groups, students: data.students, history: data.history }, null, 2), 'application/json')}><Download size={16} /> JSON eksport</button>
          <button className="btn" onClick={() => file.current.click()}><Upload size={16} /> JSON import</button>
          <button className="btn" onClick={() => download(`future-step-${stamp}.csv`, toCSV(data.students, data.history, data.groups), 'text/csv;charset=utf-8')}><FileSpreadsheet size={16} /> CSV (Excel)</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile} />
        </div>
      </div>
      {installPrompt && (
        <div className="panel">
          <h4>Ilova</h4>
          <button className="btn" onClick={onInstall}><Smartphone size={16} /> Bosh ekranga o'rnatish</button>
        </div>
      )}
      <div className="panel danger-zone">
        <h4>Xavfli hudud</h4>
        <button className="btn danger" onClick={clear}><Trash2 size={16} /> Barcha ma'lumotlarni tozalash</button>
      </div>
    </section>
  )
}
