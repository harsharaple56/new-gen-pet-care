import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PageHeader } from '../components/PageHeader';
import { dashboardApi } from '../services/admin';
import { getErrorMessage } from '../services/api';
import type { DashboardSummary } from '../types';

const COLORS = ['#4f46e5', '#16a34a', '#d97706', '#dc2626', '#2563eb'];

export function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi.summary().then(setData).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="spinner">Loading dashboard…</div>;

  const c = data.counts;
  const stats: [string, number][] = [
    ['Total Users', c.totalUsers], ['Total Pets', c.totalPets], ['Active Pets', c.activePets],
    ['Sold Pets', c.soldPets], ['Total Shops', c.totalShops], ['Verified Shops', c.verifiedShops],
    ['Open Reports', c.openReports], ['Reviews', c.totalReviews],
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Platform overview" />
      <div className="stat-grid">
        {stats.map(([label, value]) => (
          <div className="card stat" key={label}>
            <div className="label">{label}</div>
            <div className="value">{value}</div>
          </div>
        ))}
      </div>
      <div className="chart-grid">
        <div className="card stat">
          <h4>Pet Status</h4>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.charts.petStatus} dataKey="value" nameKey="name" outerRadius={80} label>
                {data.charts.petStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card stat">
          <h4>Shop Verification</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.charts.shopVerification}>
              <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="value" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card stat">
          <h4>Reports</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.charts.reportStatus}>
              <XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="value" fill="#d97706" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
