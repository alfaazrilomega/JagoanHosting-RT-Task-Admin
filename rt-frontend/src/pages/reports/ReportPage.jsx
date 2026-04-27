import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../api/axios'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import dayjs from 'dayjs'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export default function ReportPage() {
  const now = dayjs()
  const [year,  setYear]  = useState(now.year())
  const [month, setMonth] = useState(now.month() + 1)

  const { data: chart } = useQuery({
    queryKey: ['yearly-chart', year],
    queryFn: () => api.get('/reports/yearly-chart', { params: { year } }).then((r) => r.data),
  })

  const { data: detail } = useQuery({
    queryKey: ['monthly-detail', month, year],
    queryFn: () => api.get('/reports/monthly-detail', { params: { month, year } }).then((r) => r.data),
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Laporan Keuangan</h1>
        <p className="text-slate-500 text-sm">Rekapitulasi pemasukan & pengeluaran</p>
      </div>

      {/* Yearly Chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Grafik Tahunan</h2>
          <select className="input w-24" value={year} onChange={(e) => setYear(+e.target.value)}>
            {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chart?.data ?? []} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Legend />
            <Bar dataKey="income"  name="Pemasukan"  fill="#22c55e" radius={[4,4,0,0]} />
            <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Balance trend */}
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">Tren Saldo Bersih {year}</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chart?.data ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(v)} />
            <Line type="monotone" dataKey="balance" name="Saldo" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Detail */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Detail Bulanan</h2>
          <div className="flex gap-2">
            <select className="input w-32" value={month} onChange={(e) => setMonth(e.target.value === 'all' ? 'all' : +e.target.value)}>
              <option value="all">Semua Bulan</option>
              {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
            </select>
            <select className="input w-20" value={year} onChange={(e) => setYear(+e.target.value)}>
              {[2024,2025,2026,2027].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {detail && (
          <>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 rounded-xl p-4 text-center">
                <p className="text-xs text-green-600 font-medium uppercase tracking-wide">Total Pemasukan</p>
                <p className="text-xl font-bold text-green-700 mt-1">{fmt(detail.total_income)}</p>
              </div>
              <div className="bg-red-50 rounded-xl p-4 text-center">
                <p className="text-xs text-red-500 font-medium uppercase tracking-wide">Total Pengeluaran</p>
                <p className="text-xl font-bold text-red-600 mt-1">{fmt(detail.total_expense)}</p>
              </div>
              <div className={`${detail.balance >= 0 ? 'bg-blue-50' : 'bg-amber-50'} rounded-xl p-4 text-center`}>
                <p className={`text-xs font-medium uppercase tracking-wide ${detail.balance >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>Saldo</p>
                <p className={`text-xl font-bold mt-1 ${detail.balance >= 0 ? 'text-blue-700' : 'text-amber-700'}`}>{fmt(detail.balance)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Rincian Pemasukan</h3>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {detail.income_items.map((b) => (
                    <div key={b.id} className="flex justify-between py-1.5 border-b border-slate-50 text-sm">
                      <span>{b.house?.house_number} — {b.due_type?.name}</span>
                      <span className="font-medium text-green-600">{fmt(b.amount)}</span>
                    </div>
                  ))}
                  {detail.income_items.length === 0 && <p className="text-slate-400 text-sm">Tidak ada pemasukan.</p>}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Rincian Pengeluaran</h3>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {detail.expense_items.map((e) => (
                    <div key={e.id} className="flex justify-between py-1.5 border-b border-slate-50 text-sm">
                      <span>{e.category?.name}{e.description ? ` — ${e.description}` : ''}</span>
                      <span className="font-medium text-red-500">{fmt(e.amount)}</span>
                    </div>
                  ))}
                  {detail.expense_items.length === 0 && <p className="text-slate-400 text-sm">Tidak ada pengeluaran.</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
