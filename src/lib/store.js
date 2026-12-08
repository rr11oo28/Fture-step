import { useState, useEffect, useCallback } from 'react'
import { clamp } from './utils.js'

const KEY = 'future-step-data-v1'
const empty = { groups: [], students: [], history: [], theme: 'dark' }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

// Eski ma'lumotlarni (guruhsiz) yangi tuzilishga o'tkazadi
const normalize = (d, theme = 'dark') => {
  let groups = Array.isArray(d.groups) ? d.groups : []
  let students = Array.isArray(d.students) ? d.students : []
  if (students.some((s) => !s.groupId || !groups.find((g) => g.id === s.groupId))) {
    let g = groups[0]
    if (!g) { g = { id: uid(), name: '1-guruh' }; groups = [g] }
    students = students.map((s) => (groups.find((x) => x.id === s.groupId) ? s : { ...s, groupId: g.id }))
  }
  return { ...empty, theme: d.theme || theme, groups, students, history: Array.isArray(d.history) ? d.history : [] }
}
const load = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && Array.isArray(d.students)) return normalize(d)
  } catch {}
  return empty
}
const write = (data) => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true } catch { return false }
}

export function useStore() {
  const [data, setData] = useState(load)
  const [savedAt, setSavedAt] = useState(() => new Date().toISOString())
  const [saveError, setSaveError] = useState(false)

  useEffect(() => {
    const ok = write(data)
    setSaveError(!ok)
    if (ok) setSavedAt(new Date().toISOString())
  }, [data])

  useEffect(() => {
    document.documentElement.dataset.theme = data.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', data.theme === 'dark' ? '#0a0a0f' : '#f6f6fb')
  }, [data.theme])

  const saveNow = useCallback(() => {
    const ok = write(data)
    setSaveError(!ok)
    if (ok) setSavedAt(new Date().toISOString())
    return ok
  }, [data])

  // Guruhlar
  const addGroup = (name) => setData((d) => ({ ...d, groups: [...d.groups, { id: uid(), name }] }))
  const updateGroup = (id, name) => setData((d) => ({ ...d, groups: d.groups.map((g) => (g.id === id ? { ...g, name } : g)) }))
  const removeGroup = (id) => setData((d) => ({ ...d, groups: d.groups.filter((g) => g.id !== id), students: d.students.filter((s) => s.groupId !== id) }))

  // O'quvchilar
  const addStudent = (groupId, s) =>
    setData((d) => ({ ...d, students: [...d.students, { id: uid(), groupId, name: s.name, surname: s.surname, phone: s.phone, percent: clamp(s.percent), createdAt: new Date().toISOString() }] }))
  const updateStudent = (id, s) =>
    setData((d) => ({ ...d, students: d.students.map((x) => (x.id === id ? { ...x, ...s, percent: clamp(s.percent) } : x)) }))
  const removeStudent = (id) => setData((d) => ({ ...d, students: d.students.filter((x) => x.id !== id) }))

  const adjust = (id, delta) =>
    setData((d) => {
      const s = d.students.find((x) => x.id === id)
      if (!s) return d
      const to = clamp(s.percent + delta)
      if (to === s.percent) return d
      const g = d.groups.find((x) => x.id === s.groupId)
      const entry = { id: uid(), studentId: id, studentName: `${s.name} ${s.surname}`.trim(), groupName: g ? g.name : '', delta: to - s.percent, from: s.percent, to, at: new Date().toISOString(), undone: false }
      return { ...d, students: d.students.map((x) => (x.id === id ? { ...x, percent: to } : x)), history: [entry, ...d.history] }
    })

  const undo = (entryId) =>
    setData((d) => {
      const e = d.history.find((h) => h.id === entryId)
      if (!e || e.undone) return d
      return {
        ...d,
        students: d.students.map((x) => (x.id === e.studentId ? { ...x, percent: clamp(x.percent - (e.to - e.from)) } : x)),
        history: d.history.map((h) => (h.id === entryId ? { ...h, undone: true } : h)),
      }
    })

  const importData = (obj) => {
    if (!obj || !Array.isArray(obj.students)) throw new Error('Noto‘g‘ri fayl')
    setData((d) => normalize(obj, d.theme))
  }
  const clearAll = () => setData((d) => ({ ...empty, theme: d.theme }))
  const toggleTheme = () => setData((d) => ({ ...d, theme: d.theme === 'dark' ? 'light' : 'dark' }))

  return { data, savedAt, saveError, saveNow, addGroup, updateGroup, removeGroup, addStudent, updateStudent, removeStudent, adjust, undo, importData, clearAll, toggleTheme }
}
