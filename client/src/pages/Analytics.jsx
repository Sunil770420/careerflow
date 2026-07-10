import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import api from '../api/axios.js';

const statuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];
const jobTypes = ['Remote', 'Onsite', 'Hybrid', 'Internship', 'Full-time', 'Part-time'];
const chartColors = ['#0f172a', '#334155', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'];

const Analytics = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const { data } = await api.get('/applications');
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const analytics = useMemo(() => {
    const total = applications.length;

    const interviews = applications.filter((app) => app.status === 'Interview').length;
    const offers = applications.filter((app) => app.status === 'Offer').length;
    const rejected = applications.filter((app) => app.status === 'Rejected').length;

    const active = applications.filter(
      (app) => app.status !== 'Offer' && app.status !== 'Rejected'
    ).length;

    const statusData = statuses.map((status) => ({
      status,
      count: applications.filter((app) => app.status === status).length
    }));

    const jobTypeData = jobTypes
      .map((type) => ({
        type,
        count: applications.filter((app) => app.jobType === type).length
      }))
      .filter((item) => item.count > 0);

    const monthlyData = getLastSixMonths().map((month) => ({
      month: month.label,
      applications: applications.filter((app) => {
        const date = new Date(app.appliedDate || app.createdAt);
        if (Number.isNaN(date.getTime())) return false;

        return date.getMonth() === month.month && date.getFullYear() === month.year;
      }).length
    }));

    const interviewRate = total ? Math.round((interviews / total) * 100) : 0;
    const offerRate = total ? Math.round((offers / total) * 100) : 0;
    const rejectionRate = total ? Math.round((rejected / total) * 100) : 0;

    return {
      total,
      interviews,
      offers,
      rejected,
      active,
      interviewRate,
      offerRate,
      rejectionRate,
      statusData,
      jobTypeData,
      monthlyData
    };
  }, [applications]);

  if (loading) {
    return <main className="page-container">Loading analytics...</main>;
  }

  return (
    <main className="page-container">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">Track your job hunt performance</p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Analytics Dashboard
          </h1>
        </div>

        <p className="w-fit rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          Total applications: {analytics.total}
        </p>
      </div>

      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard title="Total" value={analytics.total} subtitle="All applications" />
        <StatCard title="Active" value={analytics.active} subtitle="Still in process" />
        <StatCard
          title="Interviews"
          value={analytics.interviews}
          subtitle={`${analytics.interviewRate}% rate`}
        />
        <StatCard
          title="Offers"
          value={analytics.offers}
          subtitle={`${analytics.offerRate}% rate`}
        />
        <StatCard
          title="Rejected"
          value={analytics.rejected}
          subtitle={`${analytics.rejectionRate}% rate`}
        />
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard
          title="Applications by status"
          description="Shows your pipeline distribution across each hiring stage."
        >
          <ChartFrame>
            {(width) => (
              <BarChart
                width={width}
                height={320}
                data={analytics.statusData}
                margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Applications"
                  fill="#0f172a"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            )}
          </ChartFrame>
        </ChartCard>

        <ChartCard
          title="Applications in last 6 months"
          description="Monthly application trend based on applied date."
        >
          <ChartFrame>
            {(width) => (
              <LineChart
                width={width}
                height={320}
                data={analytics.monthlyData}
                margin={{ top: 20, right: 20, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#0f172a"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            )}
          </ChartFrame>
        </ChartCard>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard
          title="Job type distribution"
          description="Breakdown of remote, onsite, hybrid and other job types."
        >
          {analytics.jobTypeData.length > 0 ? (
            <ChartFrame>
              {(width) => (
                <PieChart width={width} height={320}>
                  <Pie
                    data={analytics.jobTypeData}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {analytics.jobTypeData.map((entry, index) => (
                      <Cell
                        key={entry.type}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              )}
            </ChartFrame>
          ) : (
            <EmptyChartMessage message="Job type data available nahi hai." />
          )}
        </ChartCard>

        <ChartCard
          title="Conversion summary"
          description="Quick view of interview, offer and rejection percentages."
        >
          <div className="space-y-5 pt-4">
            <ProgressBar label="Interview rate" value={analytics.interviewRate} />
            <ProgressBar label="Offer rate" value={analytics.offerRate} />
            <ProgressBar label="Rejection rate" value={analytics.rejectionRate} />
          </div>
        </ChartCard>
      </section>
    </main>
  );
};

const ChartFrame = ({ children }) => {
  const containerRef = useRef(null);
  const [width, setWidth] = useState(500);

  useEffect(() => {
    const updateWidth = () => {
      if (!containerRef.current) return;

      const nextWidth = containerRef.current.offsetWidth;
      setWidth(Math.max(nextWidth, 320));
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(updateWidth);

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener('resize', updateWidth);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto">
      {children(width)}
    </div>
  );
};

const StatCard = ({ title, value, subtitle }) => (
  <div className="rounded-2xl border bg-white p-5 shadow-sm">
    <p className="text-sm text-slate-500">{title}</p>
    <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
    <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
  </div>
);

const ChartCard = ({ title, description, children }) => (
  <div className="rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
    <h2 className="break-words text-xl font-semibold text-slate-900">{title}</h2>
    <p className="mt-1 text-sm text-slate-500">{description}</p>
    <div className="mt-6">{children}</div>
  </div>
);

const ProgressBar = ({ label, value }) => (
  <div>
    <div className="mb-2 flex items-center justify-between text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <span className="text-slate-500">{value}%</span>
    </div>

    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-slate-900 transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

const EmptyChartMessage = ({ message }) => (
  <div className="flex h-[320px] items-center justify-center rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">
    {message}
  </div>
);

const getLastSixMonths = () => {
  const formatter = new Intl.DateTimeFormat('en', { month: 'short' });
  const months = [];
  const today = new Date();

  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1);

    months.push({
      label: formatter.format(date),
      month: date.getMonth(),
      year: date.getFullYear()
    });
  }

  return months;
};

export default Analytics;