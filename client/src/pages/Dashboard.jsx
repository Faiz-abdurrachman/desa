import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import StatCard from '../components/StatCard';

const dashboardInitialState = {
  total_citizens: 0,
  total_family_cards: 0,
  total_male: 0,
  total_female: 0,
  total_deceased: 0,
};

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(dashboardInitialState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard');
        setStats(response.data);
      } catch (requestError) {
        const statusCode = requestError.response?.status;

        if (statusCode === 401 || statusCode === 403) {
          setError('Invalid or expired token');
          window.alert('Invalid or expired token');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login', { replace: true });
          return;
        }

        setError(requestError.response?.data?.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const genderData = useMemo(
    () => [
      { label: 'Male', total: stats.total_male },
      { label: 'Female', total: stats.total_female },
    ],
    [stats.total_male, stats.total_female]
  );

  const cards = [
    {
      title: 'Total Citizens',
      value: stats.total_citizens,
      description: 'All active and recorded citizens',
      accentClass: 'bg-slate-900',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      title: 'Family Cards',
      value: stats.total_family_cards,
      description: 'Registered family card records',
      accentClass: 'bg-brand-600',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <path d="M7 15h4" />
        </svg>
      ),
    },
    {
      title: 'Male Citizens',
      value: stats.total_male,
      description: 'Population by gender (male)',
      accentClass: 'bg-sky-600',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9" cy="15" r="5" />
          <path d="M13 11 21 3" />
          <path d="M16 3h5v5" />
        </svg>
      ),
    },
    {
      title: 'Female Citizens',
      value: stats.total_female,
      description: 'Population by gender (female)',
      accentClass: 'bg-teal-600',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="8" r="5" />
          <path d="M12 13v8M8 17h8" />
        </svg>
      ),
    },
    {
      title: 'Deceased Citizens',
      value: stats.total_deceased,
      description: 'Citizens with deceased status',
      accentClass: 'bg-rose-600',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.65-7 10-7 10Z" />
        </svg>
      ),
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Village Analytics</h2>
          <p className="mt-1 text-sm text-slate-500">Live summary from population management records</p>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, index) => (
              <div key={`skeleton-${index}`} className="surface-card h-36 animate-pulse bg-slate-200/60" />
            ))
          : cards.map((card) => <StatCard key={card.title} {...card} />)}
      </div>

      <article className="surface-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">Gender Distribution</h3>
          <p className="text-sm text-slate-500">Comparison of male and female citizens</p>
        </div>

        {loading ? (
          <div className="h-72 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genderData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: '#e2e8f0',
                    boxShadow: '0 12px 24px -14px rgba(15, 23, 42, 0.45)',
                  }}
                />
                <Bar dataKey="total" fill="#1d4ed8" radius={[10, 10, 0, 0]} barSize={46} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  );
}

export default Dashboard;
