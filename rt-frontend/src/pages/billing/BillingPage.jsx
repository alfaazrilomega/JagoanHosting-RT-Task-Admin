import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { RefreshCw, X } from 'lucide-react'
import dayjs from 'dayjs'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export default function BillingPage() {
  const qc = useQueryClient()
  const now = dayjs()
  const [month, setMonth] = useState(now.month() + 1)
  const [year,  setYear]  = useState(now.year())

  const { data, isLoading } = useQuery({
    queryKey: ['billings', month, year],
    queryFn: () => api.get('/billings', { params: { month, year } }).then((r) => r.data),
  })

  const { data: summary } = useQuery({
    queryKey: ['billing-summary', month, year],
    queryFn: () => api.get('/billings/summary', { params: { month, year } }).then((r) => r.data),
  })

  const generateMutation = useMutation({
    mutationFn: () => api.post('/billings/generate', { month, year }),
    onSuccess: (res) => { toast.success(res.data.message); qc.invalidateQueries({ queryKey: ['billings'] }); qc.invalidateQueries({ queryKey: ['billing-summary'] }) },
    onError: (e) => toast.error(e.response?.data?.message || 'Gagal generate tagihan.'),
  })

  const billings = data ?? []

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tagihan Iuran</h1>
          <p className="text-slate-500 text-sm">Status pembayaran per bulan</p>
        </div>
        <button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending} className="btn-primary flex items-center gap-2">
          <RefreshCw size={16} className={generateMutation.isPending ? 'animate-spin' : ''} />
          Generate Tagihan
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 items-center">
        <select className="input w-32" value={month} onChange={(e) => setMonth(+e.target.value)}>
          {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
        <select className="input w-24" value={year} onChange={(e) => setYear(+e.target.value)}>
          {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card text-center"><p className="text-3xl font-bold text-slate-900">{summary.total}</p><p className="text-sm text-slate-500 mt-1">Total Tagihan</p></div>
          <div className="card text-center"><p className="text-3xl font-bold text-green-600">{summary.lunas}</p><p className="text-sm text-slate-500 mt-1">Lunas</p></div>
          <div className="card text-center"><p className="text-3xl font-bold text-red-500">{summary.belum}</p><p className="text-sm text-slate-500 mt-1">Belum Bayar</p></div>
          <div className="card text-center"><p className="text-xl font-bold text-blue-600">{fmt(summary.income)}</p><p className="text-sm text-slate-500 mt-1">Terkumpul</p></div>
        </div>
      )}

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Rumah</th>
              <th className="table-th">Penghuni</th>
              <th className="table-th">Jenis Iuran</th>
              <th className="table-th">Jumlah</th>
              <th className="table-th">Status</th>
              <th className="table-th">Tgl Bayar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={6} className="table-td text-center py-8 text-slate-400">Memuat...</td></tr>
            ) : billings.length === 0 ? (
              <tr><td colSpan={6} className="table-td text-center py-8 text-slate-400">
                Belum ada tagihan. Klik "Generate Tagihan" untuk membuat tagihan otomatis.
              </td></tr>
            ) : billings.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="table-td font-medium">{b.house?.house_number}</td>
                <td className="table-td">{b.resident?.full_name ?? '-'}</td>
                <td className="table-td">{b.due_type?.name}</td>
                <td className="table-td">{fmt(b.amount)}</td>
                <td className="table-td">
                  {b.status === 'lunas' ? <span className="badge-lunas">Lunas</span> : <span className="badge-belum">Belum</span>}
                </td>
                <td className="table-td text-slate-400 text-xs">
                  {b.paid_at ? dayjs(b.paid_at).format('D MMM YYYY') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
