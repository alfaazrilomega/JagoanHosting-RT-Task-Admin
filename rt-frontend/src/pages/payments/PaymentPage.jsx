import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, X } from 'lucide-react'
import dayjs from 'dayjs'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

function PaymentForm({ onClose, onSave }) {
  const now = dayjs()
  const [form, setForm] = useState({
    house_id: '', resident_id: '', due_type_id: '',
    paid_at: now.format('YYYY-MM-DD'),
    period_start_month: now.month() + 1, period_start_year: now.year(),
    period_end_month:   now.month() + 1, period_end_year:   now.year(),
    notes: '',
  })
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const { data: houses    = [] } = useQuery({ queryKey: ['houses'],    queryFn: () => api.get('/houses').then((r) => r.data) })
  const { data: residents = [] } = useQuery({ queryKey: ['residents'], queryFn: () => api.get('/residents').then((r) => r.data) })
  const { data: dueTypes  = [] } = useQuery({ queryKey: ['due-types'], queryFn: () => api.get('/due-types').then((r) => r.data) })

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold">Catat Pembayaran Iuran</h3>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="p-6 space-y-4">
          <div>
            <label className="label">Rumah</label>
            <select className="input" value={form.house_id} onChange={(e) => {
              const hId = e.target.value;
              const house = houses.find(h => h.id == hId);
              let rId = '';
              if (house && house.house_residents && house.house_residents.length > 0) {
                rId = house.house_residents[0].resident_id;
              }
              setForm(p => ({ ...p, house_id: hId, resident_id: rId || p.resident_id }));
            }} required>
              <option value="">-- Pilih Rumah --</option>
              {houses.map((h) => <option key={h.id} value={h.id}>{h.house_number} — {h.address}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Penghuni</label>
            <select className="input" value={form.resident_id} onChange={(e) => set('resident_id', e.target.value)} required>
              <option value="">-- Pilih Penghuni --</option>
              {residents.map((r) => <option key={r.id} value={r.id}>{r.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Jenis Iuran</label>
            <select className="input" value={form.due_type_id} onChange={(e) => set('due_type_id', e.target.value)} required>
              <option value="">-- Pilih Iuran --</option>
              {dueTypes.map((d) => <option key={d.id} value={d.id}>{d.name} — {fmt(d.amount)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Tanggal Bayar</label>
            <input type="date" className="input" value={form.paid_at} onChange={(e) => set('paid_at', e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Dari Bulan</label>
              <select className="input" value={form.period_start_month} onChange={(e) => set('period_start_month', +e.target.value)}>
                {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tahun</label>
              <select className="input" value={form.period_start_year} onChange={(e) => set('period_start_year', +e.target.value)}>
                {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Sampai Bulan</label>
              <select className="input" value={form.period_end_month} onChange={(e) => set('period_end_month', +e.target.value)}>
                {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tahun</label>
              <select className="input" value={form.period_end_year} onChange={(e) => set('period_end_year', +e.target.value)}>
                {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Catatan (opsional)</label>
            <textarea className="input resize-none" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
          <p className="text-xs text-slate-400">
            Pembayaran sekaligus beberapa bulan didukung. Tagihan terkait akan otomatis ditandai Lunas.
          </p>
          <div className="flex gap-2 pt-2">
            <button type="submit" className="btn-primary flex-1">Simpan Pembayaran</button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PaymentPage() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(false)

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => api.get('/payments').then((r) => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (form) => api.post('/payments', form),
    onSuccess: (res) => {
      toast.success(res.data.message)
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['billings'] })
      qc.invalidateQueries({ queryKey: ['billing-summary'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
      setModal(false)
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal menyimpan.'),
  })

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pembayaran</h1>
          <p className="text-slate-500 text-sm">Riwayat semua pembayaran iuran warga</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Catat Pembayaran
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Tgl Bayar</th>
              <th className="table-th">Rumah</th>
              <th className="table-th">Penghuni</th>
              <th className="table-th">Jenis Iuran</th>
              <th className="table-th">Periode</th>
              <th className="table-th">Jumlah</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={6} className="table-td text-center py-8 text-slate-400">Memuat...</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={6} className="table-td text-center py-8 text-slate-400">Belum ada data pembayaran.</td></tr>
            ) : payments.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="table-td">{dayjs(p.paid_at).format('D MMM YYYY')}</td>
                <td className="table-td font-medium">{p.house?.house_number}</td>
                <td className="table-td">{p.resident?.full_name}</td>
                <td className="table-td">{p.due_type?.name}</td>
                <td className="table-td text-xs text-slate-500">
                  {MONTHS[p.period_start_month - 1]} {p.period_start_year}
                  {(p.period_start_month !== p.period_end_month || p.period_start_year !== p.period_end_year)
                    ? ` — ${MONTHS[p.period_end_month - 1]} ${p.period_end_year}` : ''}
                </td>
                <td className="table-td font-semibold text-green-600">{fmt(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && <PaymentForm onClose={() => setModal(false)} onSave={(f) => saveMutation.mutate(f)} />}
    </div>
  )
}
