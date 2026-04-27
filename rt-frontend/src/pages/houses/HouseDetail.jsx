import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { ArrowLeft, UserPlus, UserMinus, X } from 'lucide-react'
import dayjs from 'dayjs'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

function AssignModal({ houseId, onClose }) {
  const qc = useQueryClient()
  const [residentId, setResidentId] = useState('')
  const [startDate, setStartDate]   = useState(dayjs().format('YYYY-MM-DD'))

  const { data: residents = [] } = useQuery({
    queryKey: ['residents'],
    queryFn: () => api.get('/residents').then((r) => r.data),
  })

  const mutation = useMutation({
    mutationFn: () => api.post(`/houses/${houseId}/assign`, { resident_id: residentId, start_date: startDate }),
    onSuccess: () => { toast.success('Penghuni berhasil ditambahkan.'); qc.invalidateQueries({ queryKey: ['house', houseId] }); onClose() },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal.'),
  })

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold">Tambah Penghuni</h3>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="label">Pilih Penghuni</label>
            <select className="input" value={residentId} onChange={(e) => setResidentId(e.target.value)} required>
              <option value="">-- Pilih --</option>
              {residents.map((r) => <option key={r.id} value={r.id}>{r.full_name} ({r.resident_type})</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tanggal Mulai</label>
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => mutation.mutate()} disabled={!residentId} className="btn-primary flex-1">Simpan</button>
            <button onClick={onClose} className="btn-secondary flex-1">Batal</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HouseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [assignModal, setAssignModal] = useState(false)

  const { data: house, isLoading } = useQuery({
    queryKey: ['house', id],
    queryFn: () => api.get(`/houses/${id}`).then((r) => r.data),
  })

  const removeMutation = useMutation({
    mutationFn: () => api.post(`/houses/${id}/remove-resident`, { end_date: dayjs().format('YYYY-MM-DD') }),
    onSuccess: () => { toast.success('Penghuni dilepas.'); qc.invalidateQueries({ queryKey: ['house', id] }) },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal.'),
  })

  if (isLoading) return <div className="p-6 text-slate-400">Memuat...</div>

  const active = house?.house_residents?.find((r) => r.is_active)
  const history = house?.house_residents ?? []

  return (
    <div className="p-6 space-y-6">
      <button onClick={() => navigate('/houses')} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-sm">
        <ArrowLeft size={16} /> Kembali
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rumah {house.house_number}</h1>
          <p className="text-slate-500 text-sm">{house.address}</p>
        </div>
        <div className="flex gap-2">
          {active ? (
            <button onClick={() => removeMutation.mutate()} className="btn-danger flex items-center gap-2">
              <UserMinus size={16} /> Lepas Penghuni
            </button>
          ) : (
            <button onClick={() => setAssignModal(true)} className="btn-primary flex items-center gap-2">
              <UserPlus size={16} /> Tambah Penghuni
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current resident */}
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Penghuni Saat Ini</h2>
          {active ? (
            <div className="space-y-2 text-sm">
              <p><span className="text-slate-500">Nama:</span> <span className="font-medium">{active.resident.full_name}</span></p>
              <p><span className="text-slate-500">Status:</span> <span className="capitalize">{active.resident.resident_type}</span></p>
              <p><span className="text-slate-500">Telepon:</span> {active.resident.phone}</p>
              <p><span className="text-slate-500">Menikah:</span> {active.resident.is_married ? 'Ya' : 'Belum'}</p>
              <p><span className="text-slate-500">Mulai:</span> {dayjs(active.start_date).format('D MMM YYYY')}</p>
            </div>
          ) : <p className="text-slate-400 text-sm">Rumah kosong</p>}
        </div>

        {/* History */}
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Riwayat Penghuni</h2>
          <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-slate-400 text-sm">Belum ada riwayat.</p>
            ) : history.map((h) => (
              <div key={h.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <p className="text-sm font-medium">{h.resident?.full_name}</p>
                  <p className="text-xs text-slate-400">
                    {dayjs(h.start_date).format('D MMM YYYY')} —{' '}
                    {h.end_date ? dayjs(h.end_date).format('D MMM YYYY') : 'Sekarang'}
                  </p>
                </div>
                {h.is_active && <span className="badge-dihuni">Aktif</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment history */}
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Riwayat Tagihan</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Bulan/Tahun</th>
                <th className="table-th">Jenis</th>
                <th className="table-th">Penghuni</th>
                <th className="table-th">Jumlah</th>
                <th className="table-th">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(house?.billings ?? []).map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="table-td">{b.billing_month}/{b.billing_year}</td>
                  <td className="table-td">{b.due_type?.name}</td>
                  <td className="table-td">{b.resident?.full_name ?? '-'}</td>
                  <td className="table-td">{fmt(b.amount)}</td>
                  <td className="table-td">
                    {b.status === 'lunas' ? <span className="badge-lunas">Lunas</span> : <span className="badge-belum">Belum</span>}
                    {b.payment && <div className="text-xs text-slate-400 mt-1">{dayjs(b.payment.payment_date).format('D MMM YYYY')}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {assignModal && <AssignModal houseId={id} onClose={() => setAssignModal(false)} />}
    </div>
  )
}
