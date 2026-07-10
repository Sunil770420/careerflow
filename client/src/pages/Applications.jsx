import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { exportApplicationsToCSV } from '../utils/exportToCSV.js';

const initialForm = {
  companyName: '',
  role: '',
  location: '',
  jobType: 'Remote',
  salaryRange: '',
  jobLink: '',
  status: 'Applied',
  appliedDate: '',
  interviewDate: '',
  notes: ''
};

const statuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];
const jobTypes = ['Remote', 'Onsite', 'Hybrid', 'Internship', 'Full-time', 'Part-time'];

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const { data } = await api.get('/applications');
      setApplications(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const query = search.toLowerCase();

      const matchesSearch =
        app.companyName?.toLowerCase().includes(query) ||
        app.role?.toLowerCase().includes(query) ||
        app.location?.toLowerCase().includes(query);

      const matchesStatus = statusFilter ? app.status === statusFilter : true;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      appliedDate: form.appliedDate || undefined,
      interviewDate: form.interviewDate || undefined
    };

    try {
      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
        toast.success('Application updated successfully');
      } else {
        await api.post('/applications', payload);
        toast.success('Application added successfully');
      }

      setForm(initialForm);
      setEditingId(null);
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save application');
    }
  };

  const handleEdit = (application) => {
    setEditingId(application._id);

    setForm({
      companyName: application.companyName || '',
      role: application.role || '',
      location: application.location || '',
      jobType: application.jobType || 'Remote',
      salaryRange: application.salaryRange || '',
      jobLink: application.jobLink || '',
      status: application.status || 'Applied',
      appliedDate: formatDateInput(application.appliedDate),
      interviewDate: formatDateInput(application.interviewDate),
      notes: application.notes || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Delete this application?');

    if (!confirmDelete) return;

    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application deleted successfully');
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete application');
    }
  };

  const handleExportCSV = () => {
    const success = exportApplicationsToCSV(filteredApplications);

    if (success) {
      toast.success('CSV exported successfully');
    } else {
      toast.error('No applications available to export');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  if (loading) {
    return <main className="page-container">Loading applications...</main>;
  }

  return (
    <main className="page-container">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">Manage your job pipeline</p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Applications
          </h1>
        </div>

        <button
          onClick={handleExportCSV}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 sm:w-auto"
        >
          Export CSV
        </button>
      </div>

      <section className="mt-6 rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">
          {editingId ? 'Edit Application' : 'Add Application'}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            required
            className="rounded-lg border px-3 py-2"
            placeholder="Company name"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />

          <input
            required
            className="rounded-lg border px-3 py-2"
            placeholder="Role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          />

          <input
            className="rounded-lg border px-3 py-2"
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />

          <select
            className="rounded-lg border px-3 py-2"
            value={form.jobType}
            onChange={(e) => setForm({ ...form, jobType: e.target.value })}
          >
            {jobTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>

          <input
            className="rounded-lg border px-3 py-2"
            placeholder="Salary range"
            value={form.salaryRange}
            onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
          />

          <input
            type="url"
            className="rounded-lg border px-3 py-2"
            placeholder="Job link"
            value={form.jobLink}
            onChange={(e) => setForm({ ...form, jobLink: e.target.value })}
          />

          <select
            className="rounded-lg border px-3 py-2"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <input
            type="date"
            className="rounded-lg border px-3 py-2"
            value={form.appliedDate}
            onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
          />

          <input
            type="date"
            className="rounded-lg border px-3 py-2"
            value={form.interviewDate}
            onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
          />

          <textarea
            className="rounded-lg border px-3 py-2 md:col-span-2"
            rows="4"
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white">
              {editingId ? 'Update Application' : 'Add Application'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px]">
          <input
            className="rounded-lg border px-3 py-2"
            placeholder="Search by company, role or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="rounded-lg border px-3 py-2"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="mt-5 grid gap-4">
          {filteredApplications.map((application) => (
            <article
              key={application._id}
              className="rounded-2xl border bg-slate-50 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {application.role}
                  </h3>

                  <p className="mt-1 break-words text-sm text-slate-600">
                    {application.companyName}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-white px-3 py-1">
                      {application.status}
                    </span>

                    {application.jobType && (
                      <span className="rounded-full bg-white px-3 py-1">
                        {application.jobType}
                      </span>
                    )}

                    {application.location && (
                      <span className="rounded-full bg-white px-3 py-1">
                        {application.location}
                      </span>
                    )}

                    {application.salaryRange && (
                      <span className="rounded-full bg-white px-3 py-1">
                        {application.salaryRange}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {application.jobLink && (
                    <a
                      href={application.jobLink}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border bg-white px-3 py-1 text-sm"
                    >
                      Open Link
                    </a>
                  )}

                  <button
                    onClick={() => handleEdit(application)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(application._id)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm text-slate-600 md:grid-cols-2">
                <p>Applied: {formatDisplayDate(application.appliedDate)}</p>
                <p>Interview: {formatDisplayDate(application.interviewDate)}</p>
              </div>

              {application.notes && (
                <p className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-700">
                  {application.notes}
                </p>
              )}
            </article>
          ))}

          {filteredApplications.length === 0 && (
            <p className="rounded-xl border border-dashed p-6 text-center text-slate-500">
              No applications found.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

const formatDateInput = (value) => {
  if (!value) return '';

  return new Date(value).toISOString().slice(0, 10);
};

const formatDisplayDate = (value) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium'
  }).format(new Date(value));
};

export default Applications;