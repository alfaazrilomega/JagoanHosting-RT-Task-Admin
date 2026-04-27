import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, Trash2, X } from 'lucide-react'
import dayjs from 'dayjs'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

function ExpenseForm({ onClose, onSave, categories }) {
  const [form, setForm] = useState({ category_id: '', description: '', amount: '', expense_date: dayjs().format('YYYY-MM-DD') })
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }))
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="font-semibold">Tambah Pengeluaran</h3>
          <button onClick={onClose}><X size={18} className="text-slate-400" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(form) }} className="p-6 space-y-4">
          <div>
            <label className="label">Kategori</label>
            <select className="input" value={form.category_id} onChange={(e) => set('category_id', e.target.value)} required>
              <option value="">-- Pilih --</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Deskripsi</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <label className="label">Jumlah (Rp)</label>
            <input type="number" min="0" className="input" value={form.amount} onChange={(e) => set('amount', e.target.value)} required />
          </div>
          <div>
            <label className="label">Tanggal</label>
            <input type="date" className="input" value={form.expense_date} onChange={(e) => set('expense_date', e.target.value)} required />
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

export default function ExpensePage() {
  const qc = useQueryClient()
  const now = dayjs()
  const [month, setMonth] = useState(now.month() + 1)
  const [year,  setYear]  = useState(now.year())
  const [modal, setModal] = useState(false)

  const { data: expenses   = [], isLoading } = useQuery({
    queryKey: ['expenses', month, year],
    queryFn: () => api.get('/expenses', { params: { month, year } }).then((r) => r.data),
  })
  const { data: categories = [] } = useQuery({
    queryKey: ['expense-categories'],
    queryFn: () => api.get('/expense-categories').then((r) => r.data),
  })

  const saveMutation = useMutation({
    mutationFn: (form) => api.post('/expenses', form),
    onSuccess: () => {
      toast.success('Pengeluaran disimpan.')
      qc.invalidateQueries({ queryKey: ['expenses'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
      setModal(false)
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal menyimpan.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/expenses/${id}`),
    onSuccess: () => { toast.success('Dihapus.'); qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard-stats'] }) },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal menghapus.'),
  })

  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pengeluaran</h1>
          <p className="text-slate-500 text-sm">Kelola pengeluaran bulanan RT</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Pengeluaran
        </button>
      </div>

      <div className="flex gap-3 items-center">
        <select className="input w-32" value={month} onChange={(e) => setMonth(+e.target.value)}>
          {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
        <select className="input w-24" value={year} onChange={(e) => setYear(+e.target.value)}>
          {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <div className="ml-auto card py-2 px-4 flex items-center gap-2">
          <span className="text-sm text-slate-500">Total:</span>
          <span className="font-bold text-red-500">{fmt(total)}</span>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Tanggal</th>
              <th className="table-th">Kategori</th>
              <th className="table-th">Deskripsi</th>
              <th className="table-th">Jumlah</th>
              <th className="table-th">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={5} className="table-td text-center py-8 text-slate-400">Memuat...</td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan={5} className="table-td text-center py-8 text-slate-400">Belum ada pengeluaran.</td></tr>
            ) : expenses.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="table-td">{dayjs(e.expense_date).format('D MMM YYYY')}</td>
                <td className="table-td"><span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full">{e.category?.name}</span></td>
                <td className="table-td text-slate-500">{e.description || '—'}</td>
                <td className="table-td font-semibold text-red-500">{fmt(e.amount)}</td>
                <td className="table-td">
                  <button onClick={() => { if (window.confirm('Hapus?')) deleteMutation.mutate(e.id) }} className="text-red-400 hover:text-red-600">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>

      {modal && <ExpenseForm categories={categories} onClose={() => setModal(false)} onSave={(f) => saveMutation.mutate(f)} />}
    </div>
  )
}
