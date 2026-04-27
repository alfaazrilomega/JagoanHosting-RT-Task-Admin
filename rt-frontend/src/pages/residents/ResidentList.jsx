import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, Search, X, Trash2 } from 'lucide-react'
import dayjs from 'dayjs'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function ResidentForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || {
    full_name: '', resident_type: 'tetap', phone: '',
    is_married: false, contract_start: '', contract_end: ''
  })
  const [file, setFile] = useState(null)
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'is_married') {
        fd.append(k, v ? 1 : 0)               // boolean → 1/0 for FormData
      } else if (v !== '' && v !== null && v !== undefined) {
        fd.append(k, v)
      }
    })
    if (file) fd.append('ktp_photo', file)
    if (initial) fd.append('_method', 'PUT')
    onSave(fd)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold text-slate-800">{initial ? 'Edit Penghuni' : 'Tambah Penghuni'}</h3>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div><label className="label">Nama Lengkap</label><input className="input" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} required /></div>
          <div><label className="label">Foto KTP</label><input type="file" accept="image/*" className="input py-1.5" onChange={(e) => setFile(e.target.files[0])} /></div>
          {initial?.ktp_photo && <p className="text-xs text-slate-400">Foto KTP sudah ada. Upload baru untuk mengganti.</p>}
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.resident_type} onChange={(e) => set('resident_type', e.target.value)}>
              <option value="tetap">Tetap</option>
              <option value="kontrak">Kontrak</option>
            </select>
          </div>
          <div><label className="label">Nomor Telepon</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} required /></div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="married" checked={form.is_married} onChange={(e) => set('is_married', e.target.checked)} className="w-4 h-4 accent-blue-600" />
            <label htmlFor="married" className="text-sm text-slate-700">Sudah Menikah</label>
          </div>
          {form.resident_type === 'kontrak' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Mulai Kontrak</label><input type="date" className="input" value={form.contract_start} onChange={(e) => set('contract_start', e.target.value)} /></div>
              <div><label className="label">Akhir Kontrak</label><input type="date" className="input" value={form.contract_end} onChange={(e) => set('contract_end', e.target.value)} /></div>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1">Simpan</button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ResidentList() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [modal, setModal]   = useState(null)

  const { data: residents = [], isLoading } = useQuery({
    queryKey: ['residents'],
    queryFn: () => api.get('/residents').then((r) => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (fd) =>
      modal === 'add'
        ? api.post('/residents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        : api.post(`/residents/${modal.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { toast.success('Data disimpan.'); qc.invalidateQueries({ queryKey: ['residents'] }); setModal(null) },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal menyimpan.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/residents/${id}`),
    onSuccess: () => { toast.success('Penghuni dihapus.'); qc.invalidateQueries({ queryKey: ['residents'] }) },
    onError: () => toast.error('Gagal menghapus.'),
  })

  const filtered = residents.filter((r) =>
    r.full_name.toLowerCase().includes(search.toLowerCase()) ||
    r.phone.includes(search)
  )

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Penghuni</h1>
          <p className="text-slate-500 text-sm">{residents.length} penghuni terdaftar</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Penghuni
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Cari nama / telepon..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Nama</th>
              <th className="table-th">Status</th>
              <th className="table-th">Telepon</th>
              <th className="table-th">Menikah</th>
              <th className="table-th">Rumah</th>
              <th className="table-th">KTP</th>
              <th className="table-th">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={7} className="table-td text-center py-8 text-slate-400">Memuat...</td></tr>
            ) : filtered.map((r) => {
              const activeHouse = r.house_residents?.find((h) => h.is_active)
              return (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="table-td font-medium">{r.full_name}</td>
                  <td className="table-td"><span className={`capitalize text-xs font-medium px-2 py-0.5 rounded-full ${r.resident_type === 'tetap' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{r.resident_type}</span></td>
                  <td className="table-td text-slate-500">{r.phone}</td>
                  <td className="table-td">{r.is_married ? '✓' : '—'}</td>
                  <td className="table-td">{activeHouse?.house?.house_number ?? '-'}</td>
                  <td className="table-td">
                    {r.ktp_photo
                      ? <a href={`${API}/storage/${r.ktp_photo}`} target="_blank" rel="noreferrer" className="text-blue-600 text-xs hover:underline">Lihat</a>
                      : <span className="text-slate-400 text-xs">—</span>}
                  </td>
                  <td className="table-td">
                    <div className="flex gap-2">
                      <button onClick={() => setModal(r)} className="text-slate-500 hover:text-slate-800 text-xs">Edit</button>
                      <button onClick={() => { if (window.confirm('Hapus penghuni ini?')) deleteMutation.mutate(r.id) }} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ResidentForm
          initial={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={(fd) => saveMutation.mutate(fd)}
        />
      )}
    </div>
  )
}
