import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { exportInterviewsToCSV } from '../utils/exportToCSV.js';

const initialForm = {
  application: '',
  roundName: 'HR Round',
  interviewDate: '',
  mode: 'Online',
  questionsAsked: '',
  feedback: '',
  rating: '3',
  nextRoundDate: ''
};

const Interviews = () => {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [applicationsResponse, interviewsResponse] = await Promise.all([
        api.get('/applications'),
        api.get('/interviews')
      ]);

      setApplications(applicationsResponse.data);
      setInterviews(interviewsResponse.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.application) {
      toast.error('Please select a job application');
      return;
    }

    const payload = {
      ...form,
      rating: Number(form.rating),
      interviewDate: form.interviewDate || undefined,
      nextRoundDate: form.nextRoundDate || undefined
    };

    try {
      if (editingId) {
        await api.put(`/interviews/${editingId}`, payload);
        toast.success('Interview note updated');
      } else {
        await api.post('/interviews', payload);
        toast.success('Interview note added');
      }

      setForm(initialForm);
      setEditingId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save interview note');
    }
  };

  const handleEdit = (interview) => {
    setEditingId(interview._id);

    setForm({
      application: interview.application?._id || interview.application || '',
      roundName: interview.roundName || 'HR Round',
      interviewDate: formatDateTimeLocal(interview.interviewDate),
      mode: interview.mode || 'Online',
      questionsAsked: interview.questionsAsked || '',
      feedback: interview.feedback || '',
      rating: String(interview.rating || 3),
      nextRoundDate: formatDateInput(interview.nextRoundDate)
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Delete this interview note?');

    if (!confirmDelete) return;

    try {
      await api.delete(`/interviews/${id}`);
      toast.success('Interview note deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete interview note');
    }
  };

  const handleExportCSV = () => {
    const success = exportInterviewsToCSV(interviews);

    if (success) {
      toast.success('Interview CSV exported successfully');
    } else {
      toast.error('No interview notes available to export');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  if (loading) {
    return <main className="page-container">Loading interviews...</main>;
  }

  return (
    <main className="page-container">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-slate-500">Track rounds, questions and feedback</p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Interview Notes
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
          {editingId ? 'Edit Interview Note' : 'Add Interview Note'}
        </h2>

        {applications.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            First add at least one job application, then you can create interview notes.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <select
              required
              className="rounded-lg border px-3 py-2"
              value={form.application}
              onChange={(e) => setForm({ ...form, application: e.target.value })}
            >
              <option value="">Select application</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.companyName} - {app.role}
                </option>
              ))}
            </select>

            <select
              className="rounded-lg border px-3 py-2"
              value={form.roundName}
              onChange={(e) => setForm({ ...form, roundName: e.target.value })}
            >
              <option>HR Round</option>
              <option>Technical Round</option>
              <option>Machine Coding</option>
              <option>Managerial Round</option>
              <option>Final Round</option>
            </select>

            <input
              type="datetime-local"
              className="rounded-lg border px-3 py-2"
              value={form.interviewDate}
              onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
            />

            <select
              className="rounded-lg border px-3 py-2"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            >
              <option>Online</option>
              <option>Phone</option>
              <option>In-person</option>
            </select>

            <select
              className="rounded-lg border px-3 py-2"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
            >
              <option value="1">1 - Poor</option>
              <option value="2">2 - Average</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Very Good</option>
              <option value="5">5 - Excellent</option>
            </select>

            <input
              type="date"
              className="rounded-lg border px-3 py-2"
              value={form.nextRoundDate}
              onChange={(e) => setForm({ ...form, nextRoundDate: e.target.value })}
            />

            <textarea
              className="rounded-lg border px-3 py-2 md:col-span-2"
              rows="4"
              placeholder="Questions asked in interview"
              value={form.questionsAsked}
              onChange={(e) => setForm({ ...form, questionsAsked: e.target.value })}
            />

            <textarea
              className="rounded-lg border px-3 py-2 md:col-span-2"
              rows="4"
              placeholder="Feedback, mistakes, improvements, next preparation plan"
              value={form.feedback}
              onChange={(e) => setForm({ ...form, feedback: e.target.value })}
            />

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white">
                {editingId ? 'Update Note' : 'Add Note'}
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
        )}
      </section>

      <section className="mt-6 rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">All Interview Notes</h2>
            <p className="text-sm text-slate-500">
              Review previous interviews and improve your preparation.
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
            {interviews.length} notes
          </span>
        </div>

        <div className="mt-5 grid gap-4">
          {interviews.map((interview) => (
            <article
              key={interview._id}
              className="rounded-2xl border bg-slate-50 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {interview.application?.companyName || 'Unknown Company'} -{' '}
                    {interview.application?.role || 'Unknown Role'}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                    <span className="rounded-full bg-white px-3 py-1">
                      {interview.roundName}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      {interview.mode}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1">
                      Rating: {interview.rating}/5
                    </span>
                    {interview.application?.status && (
                      <span className="rounded-full bg-white px-3 py-1">
                        Status: {interview.application.status}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleEdit(interview)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(interview._id)}
                    className="rounded-lg border bg-white px-3 py-1 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <InfoBlock
                  title="Interview date"
                  value={formatDisplayDateTime(interview.interviewDate)}
                />

                <InfoBlock
                  title="Next round"
                  value={formatDisplayDate(interview.nextRoundDate)}
                />
              </div>

              {interview.questionsAsked && (
                <InfoBlock
                  className="mt-4"
                  title="Questions asked"
                  value={interview.questionsAsked}
                />
              )}

              {interview.feedback && (
                <InfoBlock
                  className="mt-4"
                  title="Feedback / preparation notes"
                  value={interview.feedback}
                />
              )}
            </article>
          ))}

          {interviews.length === 0 && (
            <p className="rounded-xl border border-dashed p-6 text-center text-slate-500">
              No interview notes yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

const InfoBlock = ({ title, value, className = '' }) => (
  <div className={className}>
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
      {title}
    </p>
    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">
      {value || '-'}
    </p>
  </div>
);

const formatDateTimeLocal = (value) => {
  if (!value) return '';

  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 16);
};

const formatDateInput = (value) => {
  if (!value) return '';

  return new Date(value).toISOString().slice(0, 10);
};

const formatDisplayDateTime = (value) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
};

const formatDisplayDate = (value) => {
  if (!value) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium'
  }).format(new Date(value));
};

export default Interviews;