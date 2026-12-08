export const clamp = (n) => Math.max(0, Math.min(100, n))
const p = (n) => String(n).padStart(2, '0')
export const fmtDateTime = (iso) => {
  const d = new Date(iso)
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}
export const dayKey = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
export const fullName = (s) => `${s.name} ${s.surname}`.trim()
export const statusOf = (v) => (v >= 90 ? { t: "A'lo", c: 'ok' } : v >= 70 ? { t: 'Yaxshi', c: 'good' } : v >= 50 ? { t: "O'rtacha", c: 'mid' } : { t: 'Past', c: 'bad' })
export const download = (filename, text, type) => {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export const toCSV = (students, history, groups = []) => {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const gn = (id) => groups.find((g) => g.id === id)?.name || ''
  const rows = [['Guruh', 'Ism', 'Familiya', 'Telefon', 'Davomad %', 'Holati']]
  students.forEach((s) => rows.push([gn(s.groupId), s.name, s.surname, s.phone || '', s.percent, statusOf(s.percent).t]))
  rows.push([], ['TARIX'], ['Sana', 'Guruh', "O'quvchi", "O'zgarish", 'Oldin %', 'Keyin %', 'Holat'])
  history.forEach((h) => rows.push([fmtDateTime(h.at), h.groupName || '', h.studentName, (h.delta > 0 ? '+' : '') + h.delta, h.from, h.to, h.undone ? 'Bekor qilingan' : 'Faol']))
  return '\uFEFF' + rows.map((r) => r.map(q).join(';')).join('\r\n')
}
