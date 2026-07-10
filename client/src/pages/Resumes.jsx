import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { exportResumesToCSV } from '../utils/exportToCSV.js';

const initialForm = {
  application: '',
  versionName: '',
  targetRole: '',
  resumeLink: '',
  coverLetterLink: '',
  notes: ''
};

const Resumes = () => {
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [applicationsResponse, resumesResponse] = await Promise.all([
        api.get('/applications'),
        api.get('/resumes')
      ]);

      setApplications(applicationsResponse.data);
      setResumes(resumesResponse.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredResumes = resumes.filter((resume) => {
    const query = search.toLowerCase();

    return (
      resume.versionName?.toLowerCase().includes(query) ||
      resume.targetRole?.toLowerCase().includes(query) ||
      resume.application?.companyName?.toLowerCase().includes(query) ||
      resume.application?.role?.toLowerCase().includes(query)
    );
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      application: form.application || undefined
    };

    try {
      if (editingId) {
        await api.put(`/resumes/${editingId}`, payload);
        toast.success('Resume record updated');
      } else {
        await api.post('/resumes', payload);
        toast.success('Resume record added');
      }

      setForm(initialForm);
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save resume record');
    }
  };

  const handleEdit = (resume) => {
    setEditingId(resume._id);

    setForm({
      application: resume.application?._id || '',
      versionName: resume.versionName || '',
      targetRole: resume.targetRole || '',
      resumeLink: resume.resumeLink || '',
      coverLetterLink: resume.coverLetterLink || '',
      notes: resume.notes || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Delete this resume record?');

    if (!confirmDelete) return;

    try {
      await api.delete(`/resumes/${id}`);
      toast.success('Resume record deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete resume record');
    }
  };

  const handleExportCSV = () => {
    const success = exportResumesToCSV(filteredResumes);

    if (success) {
      toast.success('Resume CSV exported successfully');
    } else {
      toast.error('No resume records available to export');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  if (loading) {
    return <main className="page-container">Loading resumes...</main>;
  }

  return (
    <main className="page-container">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Manage resume versions and cover letters
          </p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Resume Tracker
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
          {editingId ? 'Edit Resume Record' : 'Add Resume Record'}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <input
            required
            className="rounded-lg border px-3 py-2"
            placeholder="Version name e.g. Frontend Resume v2"
            value={form.versionName}
            onChange={(e) => setForm({ ...form, versionName: e.target.value })}
          />

          <input
            required
            className="rounded-lg border px-3 py-2"
            placeholder="Target role e.g. React Developer"
            value={form.targetRole}
            onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
          />

          <input
            required
            type="url"
            className="rounded-lg border px-3 py-2"
            placeholder="Resume link e.g. Google Drive / Portfolio URL"
            value={form.resumeLink}
            onChange={(e) => setForm({ ...form, resumeLink: e.target.value })}
          />

          <input
            type="url"
            className="rounded-lg border px-3 py-2"
            placeholder="Cover letter link optional"
            value={form.coverLetterLink}
            onChange={(e) => setForm({ ...form, coverLetterLink: e.target.value })}
          />

          <select
            className="rounded-lg border px-3 py-2 md:col-span-2"
            value={form.application}
            onChange={(e) => setForm({ ...form, application: e.target.value })}
          >
            <option value="">Link with job application optional</option>
            {applications.map((app) => (
              <option key={app._id} value={app._id}>
                {app.companyName} - {app.role}
              </option>
            ))}
          </select>

          <textarea
            className="rounded-lg border px-3 py-2 md:col-span-2"
            rows="4"
            placeholder="Notes: what changed, keywords added, job-specific tailoring, etc."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white">
              {editingId ? 'Update Resume' : 'Add Resume'}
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              All Resume Records
            </h2>
            <p className="text-sm text-slate-500">
              Track which resume version was used for which role.
            </p>
          </div>

          <input
            className="rounded-lg border px-3 py-2 text-sm lg:max-w-xs"
            placeholder="Search resumes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="mt-5 grid gap-4">
          {filteredResumes.map((resume) => (
            <article
              key={resume._id}
              className="rounded-2xl border bg-slate-50 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {resume.versionName}
                  </h3>

                  <p className="mt-1 break-words text-sm text-slate-600">
                    Target role: {resume.targetRole}
                  </p>

                  {resume.application && (
                    <p className="mt-1 break-words text-sm text-slate-500">
                      Linked application: {resume.application.companyName} -{' '}
                      {resume.application.role}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleEdit(resume)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(resume._id)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={resume.resumeLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  Open Resume
                </a>

                {resume.coverLetterLink && (
                  <a
                    href={resume.coverLetterLink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border bg-white px-3 py-2 text-sm"
                  >
                    Open Cover Letter
                  </a>
                )}
              </div>

              {resume.notes && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Notes
                  </p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">
                    {resume.notes}
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs text-slate-400">
                Created: {formatDisplayDate(resume.createdAt)}
              </p>
            </article>
          ))}

          {filteredResumes.length === 0 && (
            <p className="rounded-xl border border-dashed p-6 text-center text-slate-500">
              No resume records found.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

const formatDisplayDate = (value) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium'
  }).format(new Date(value));
};

export default Resumes;