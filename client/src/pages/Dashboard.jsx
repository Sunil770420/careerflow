import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

const Dashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      const { data } = await api.get('/applications');
      setApplications(data);
      setLoading(false);
    };

    fetchApplications();
  }, []);

  const stats = useMemo(() => {
    const total = applications.length;
    const interviews = applications.filter((app) => app.status === 'Interview').length;
    const offers = applications.filter((app) => app.status === 'Offer').length;
    const rejected = applications.filter((app) => app.status === 'Rejected').length;

    return { total, interviews, offers, rejected };
  }, [applications]);

  if (loading) return <main className="page-container">Loading...</main>;

  return (
    <main className="page-container">
      <div>
        <p className="text-sm text-slate-500">Welcome back, {user?.name}</p>
        <h1 className="text-3xl font-bold text-slate-900">Career Dashboard</h1>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Applied" value={stats.total} />
        <StatCard title="Interviews" value={stats.interviews} />
        <StatCard title="Offers" value={stats.offers} />
        <StatCard title="Rejected" value={stats.rejected} />
      </section>

      <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Recent Applications</h2>
        <div className="mt-4 divide-y">
          {applications.slice(0, 5).map((app) => (
            <div key={app._id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-slate-900">{app.role}</p>
                <p className="text-sm text-slate-500">{app.companyName}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{app.status}</span>
            </div>
          ))}
          {applications.length === 0 && <p className="py-6 text-slate-500">No applications yet.</p>}
        </div>
      </section>
    </main>
  );
};

const StatCard = ({ title, value }) => (
  <div className="rounded-2xl border bg-white p-5 shadow-sm">
    <p className="text-sm text-slate-500">{title}</p>
    <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
  </div>
);

export default Dashboard;
