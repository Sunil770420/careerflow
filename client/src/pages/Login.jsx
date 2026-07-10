import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      toast.error('Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      await login(form.email, form.password);

      toast.success('Login successful');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-[calc(100vh-64px)] place-items-center px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-sm sm:p-6"
      >
        <h1 className="text-2xl font-bold text-slate-900">Login</h1>

        <p className="mt-1 text-sm text-slate-500">
          Track your jobs, interviews and resumes.
        </p>

        <div className="mt-6 space-y-4">
          <input
            required
            className="w-full rounded-lg border px-3 py-2"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <input
            required
            className="w-full rounded-lg border px-3 py-2"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          New here?{' '}
          <Link to="/register" className="font-medium text-slate-950">
            Create account
          </Link>
        </p>
      </form>
    </main>
  );
};

export default Login;