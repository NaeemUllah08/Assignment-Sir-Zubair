import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { getCurrentUser, getPatients, getDoctors, getAppointments } from '../utils/localStorageHelper';

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 mb-1" style={{fontFamily:'Syne,sans-serif'}}>{value}</p>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0, today: 0 });
  const [recentAppts, setRecentAppts] = useState([]);

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) { router.replace('/login'); return; }
    setUser(u);

    const patients = getPatients();
    const doctors = getDoctors();
    const appointments = getAppointments();
    const todayStr = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === todayStr);

    setStats({
      patients: patients.length,
      doctors: doctors.length,
      appointments: appointments.length,
      today: todayAppts.length,
    });

    setRecentAppts(appointments.slice(-5).reverse());
  }, [router]);

  const statusColors = {
    Scheduled: 'bg-blue-100 text-blue-700',
    Completed: 'bg-emerald-100 text-emerald-700',
    Cancelled: 'bg-rose-100 text-rose-700',
    'In Progress': 'bg-amber-100 text-amber-700',
  };

  return (
    <Layout>
      {/* Welcome */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-1" style={{fontFamily:'Syne,sans-serif'}}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-slate-500">Here&apos;s what&apos;s happening at your hospital today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Patients"
          value={stats.patients}
          color="bg-indigo-50"
          sub="Registered patients"
          icon={
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          label="Doctors"
          value={stats.doctors}
          color="bg-emerald-50"
          sub="Active staff"
          icon={
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Appointments"
          value={stats.appointments}
          color="bg-violet-50"
          sub="All time"
          icon={
            <svg className="w-6 h-6 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Today's Appts"
          value={stats.today}
          color="bg-amber-50"
          sub={new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          icon={
            <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent appointments */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-800" style={{fontFamily:'Syne,sans-serif'}}>Recent Appointments</h3>
            <button onClick={() => router.push('/appointments')} className="text-xs text-indigo-600 font-semibold hover:underline">View all →</button>
          </div>

          {recentAppts.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-sm">No appointments yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAppts.map(appt => (
                <div key={appt.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{appt.patientName}</p>
                    <p className="text-xs text-slate-400">Dr. {appt.doctorName} · {appt.date} at {appt.time}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[appt.status] || 'bg-slate-100 text-slate-600'}`}>
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-bold text-slate-800 mb-5" style={{fontFamily:'Syne,sans-serif'}}>Quick Actions</h3>
          <div className="space-y-3">
            {[
              { label: 'Add New Patient', href: '/patients', color: 'bg-indigo-600 hover:bg-indigo-700', icon: '👤' },
              { label: 'Add New Doctor', href: '/doctors', color: 'bg-emerald-600 hover:bg-emerald-700', icon: '🩺' },
              { label: 'Book Appointment', href: '/appointments', color: 'bg-violet-600 hover:bg-violet-700', icon: '📅' },
            ].map(action => (
              <button
                key={action.href}
                onClick={() => router.push(action.href)}
                className={`w-full ${action.color} text-white text-sm font-semibold py-3 px-4 rounded-xl text-left flex items-center gap-3 transition-colors`}
              >
                <span>{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>

          <div className="mt-6 p-4 bg-indigo-50 rounded-xl">
            <p className="text-xs font-semibold text-indigo-700 mb-1">System Status</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-slate-600">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
