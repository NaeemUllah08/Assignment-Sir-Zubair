import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getUsers, saveUsers, saveCurrentUser, getCurrentUser, genId } from '../utils/localStorageHelper';
import { useToast } from '../components/Toast';

export default function Signup() {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getCurrentUser()) router.replace('/dashboard');
  }, [router]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (!form.confirm) errs.confirm = 'Please confirm your password';
    else if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      const users = getUsers();
      if (users.find(u => u.email === form.email)) {
        setErrors({ email: 'Email already registered' });
        setLoading(false);
        return;
      }
      const newUser = { id: genId(), name: form.name.trim(), email: form.email.trim(), password: form.password };
      saveUsers([...users, newUser]);
      saveCurrentUser(newUser);
      toast('Account created! Welcome, ' + form.name + '!', 'success');
      router.push('/dashboard');
    }, 500);
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 rounded-xl border text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-all ${
      errors[field]
        ? 'border-rose-300 focus:ring-rose-200 bg-rose-50'
        : 'border-slate-200 focus:ring-indigo-200 focus:border-indigo-400 bg-white'
    }`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 p-6" style={{fontFamily:'DM Sans,sans-serif'}}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-indigo-700" style={{fontFamily:'Syne,sans-serif'}}>MediCore</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800" style={{fontFamily:'Syne,sans-serif'}}>Create your account</h1>
          <p className="text-slate-500 text-sm mt-1">Get started with MediCore for free</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 p-8 border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name <span className="text-rose-500">*</span></label>
              <input type="text" placeholder="Dr. DR. Waseen Anwer" value={form.name} onChange={set('name')} className={inputClass('name')} />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address <span className="text-rose-500">*</span></label>
              <input type="email" placeholder="you@hospital.com" value={form.email} onChange={set('email')} className={inputClass('email')} />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password <span className="text-rose-500">*</span></label>
              <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} className={inputClass('password')} />
              {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password <span className="text-rose-500">*</span></label>
              <input type="password" placeholder="Repeat your password" value={form.confirm} onChange={set('confirm')} className={inputClass('confirm')} />
              {errors.confirm && <p className="mt-1 text-xs text-rose-500">{errors.confirm}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 disabled:opacity-60 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Creating account...
                </>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
