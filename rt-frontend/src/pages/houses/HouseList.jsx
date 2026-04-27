import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, Search, Eye, X } from 'lucide-react'

function HouseForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(
    initial || { house_number: '', address: '', status: 'tidak_dihuni', notes: '' }
  )
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold text-slate-800">{initial ? 'Edit Rumah' : 'Tambah Rumah'}</h3>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="p-6 space-y-4">
          <div>
            <label className="label">Nomor Rumah</label>
            <input className="input" value={form.house_number} onChange={(e) => set('house_number', e.target.value)} required />
          </div>
          <div>
            <label className="label">Alamat</label>
            <input className="input" value={form.address} onChange={(e) => set('address', e.target.value)} required />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="tidak_dihuni">Tidak Dihuni</option>
              <option value="dihuni">Dihuni</option>
            </select>
          </div>
          <div>
            <label className="label">Catatan</label>
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1">Simpan</button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function HouseList() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [modal, setModal]   = useState(null)

  const { data: houses = [], isLoading } = useQuery({
    queryKey: ['houses'],
    queryFn: () => api.get('/houses').then((r) => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (form) =>
      modal === 'add' ? api.post('/houses', form) : api.put(`/houses/${modal.id}`, form),
    onSuccess: () => { toast.success('Data disimpan.'); qc.invalidateQueries({ queryKey: ['houses'] }); setModal(null) },
    onError: (err) => toast.error(err.response?.data?.message || 'Gagal menyimpan.'),
  })

  const filtered = houses.filter(
    (h) =>
      h.house_number.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Kelola Rumah</h1>
          <p className="text-slate-500 text-sm">{houses.length} rumah terdaftar</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Rumah
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Cari..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">No. Rumah</th>
              <th className="table-th">Alamat</th>
              <th className="table-th">Status</th>
              <th className="table-th">Penghuni Aktif</th>
              <th className="table-th">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={5} className="table-td text-center text-slate-400 py-8">Memuat...</td></tr>
            ) : filtered.map((h) => {
              const active = h.house_residents?.find((r) => r.is_active)
              return (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="table-td font-medium">{h.house_number}</td>
                  <td className="table-td text-slate-500">{h.address}</td>
                  <td className="table-td">
                    {h.status === 'dihuni' ? <span className="badge-dihuni">Dihuni</span> : <span className="badge-kosong">Kosong</span>}
                  </td>
                  <td className="table-td">{active?.resident?.full_name ?? '-'}</td>
                  <td className="table-td">
                    <div className="flex gap-2">
                      <Link to={`/houses/${h.id}`} className="text-blue-600 hover:underline text-xs flex items-center gap-1"><Eye size={14} /> Detail</Link>
                      <button onClick={() => setModal(h)} className="text-slate-500 hover:text-slate-800 text-xs">Edit</button>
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
        <HouseForm
          initial={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={(form) => saveMutation.mutate(form)}
        />
      )}
    </div>
  )
}
