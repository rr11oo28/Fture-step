import { useState, useEffect, useRef } from 'react'
import { Users, History, Settings as Cog, Sun, Moon, Save } from 'lucide-react'
import { useStore } from './lib/store.js'
import Groups from './components/Groups.jsx'
import Students from './components/Students.jsx'
import HistoryView from './components/HistoryView.jsx'
import Settings from './components/Settings.jsx'

const TABS = [
  ['home', 'Guruhlar', Users],
  ['history', 'Tarix', History],
  ['settings', 'Sozlamalar', Cog],
]

export default function App() {
  const store = useStore()
  const [tab, setTab] = useState('home')
  const [gid, setGid] = useState(null)
  const [hid, setHid] = useState('')
  const [msg, setMsg] = useState('')
  const [installPrompt, setInstallPrompt] = useState(null)
  const timer = useRef()

  const toast = (m) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), 2000)
  }
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])
  const install = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }
  const go = (t) => { setTab(t); if (t === 'home') setGid(null) }
  const showHistory = (id) => { setHid(id); setTab('history') }
  const dark = store.data.theme === 'dark'
  const group = store.data.groups.find((g) => g.id === gid)

  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><span className="logo">F</span><b>FUTURE STEP</b></div>
        <nav>
          {TABS.map(([k, l, I]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}><I size={18} /><span>{l}</span></button>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="top">
          <div className="brand mob"><span className="logo">F</span><b>FUTURE STEP</b></div>
          <div className="row gap">
            <button className="icon-btn" onClick={() => toast(store.saveNow() ? 'Saqlandi' : 'Saqlashda xato')} aria-label="Saqlash"><Save size={18} /></button>
            <button className="icon-btn" onClick={store.toggleTheme} aria-label="Mavzu">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </header>
        <main key={tab + (gid || '')}>
          {tab === 'home' && (group
            ? <Students store={store} group={group} onBack={() => setGid(null)} onHistory={showHistory} toast={toast} />
            : <Groups store={store} onOpen={setGid} toast={toast} />)}
          {tab === 'history' && <HistoryView store={store} studentId={hid} setStudentId={setHid} toast={toast} />}
          {tab === 'settings' && <Settings store={store} toast={toast} installPrompt={installPrompt} onInstall={install} />}
        </main>
      </div>
      <nav className="bottom">
        {TABS.map(([k, l, I]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}><I size={20} /><small>{l}</small></button>
        ))}
      </nav>
      {msg && <div className="toast">{msg}</div>}
    </div>
  )
}
