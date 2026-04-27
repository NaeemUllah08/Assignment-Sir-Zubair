import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import Table from '../components/Table';
import { Input, Select, FormGrid, FormActions } from '../components/Form';
import {
  getAppointments, saveAppointments,
  getPatients, getDoctors,
  getCurrentUser, genId
} from '../utils/localStorageHelper';
import { useToast } from '../components/Toast';

const STATUSES = ['Scheduled', 'In Progress', 'Completed', 'Cancelled'];
const EMPTY = { patientName: '', doctorName: '', date: '', time: '', status: 'Scheduled', notes: '' };

export default function Appointments() {
  const router = useRouter();
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  useEffect(() => {
    if (!getCurrentUser()) { router.replace('/login'); return; }
    setAppointments(getAppointments());
    setPatients(getPatients());
    setDoctors(getDoctors());
  }, [router]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(appointments.filter(a => {
      const matchQ = !q || a.patientName?.toLowerCase().includes(q) || a.doctorName?.toLowerCase().includes(q);
      const matchS = !statusFilter || a.status === statusFilter;
      return matchQ && matchS;
    }));
    setPage(1);
  }, [search, statusFilter, appointments]);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (a) => { setForm({ ...a }); setEditing(a.id); setErrors({}); setShowModal(true); };

  const validate = () => {
    const e = {};
    if (!form.patientName) e.patientName = 'Patient is required';
    if (!form.doctorName) e.doctorName = 'Doctor is required';
    if (!form.date) e.date = 'Date is required';
    if (!form.time) e.time = 'Time is required';
    if (!form.status) e.status = 'Status is required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    let updated;
    if (editing) {
      updated = appointments.map(a => a.id === editing ? { ...form, id: editing } : a);
      toast('Appointment updated', 'success');
    } else {
      updated = [...appointments, { ...form, id: genId() }];
      toast('Appointment booked', 'success');
    }
    saveAppointments(updated);
    setAppointments(updated);
    setShowModal(false);
  };

  const handleDelete = (id) => {
    const updated = appointments.filter(a => a.id !== id);
    saveAppointments(updated);
    setAppointments(updated);
    setDeleteConfirm(null);
    toast('Appointment removed', 'info');
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  const statusColors = {
    'Scheduled': 'bg-blue-100 text-blue-700',
    'In Progress': 'bg-amber-100 text-amber-700',
    'Completed': 'bg-emerald-100 text-emerald-700',
    'Cancelled': 'bg-rose-100 text-rose-700',
  };

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const patientOptions = patients.map(p => ({ value: p.name, label: p.name }));
  const doctorOptions = doctors.map(d => ({ value: d.name, label: `Dr. ${d.name}` }));

  const columns = [
    { key: 'patientName', label: 'Patient', render: (v) => (
      <span className="font-semibold text-slate-800">{v}</span>
    )},
    { key: 'doctorName', label: 'Doctor', render: (v) => (
      <span className="text-slate-700">Dr. {v}</span>
    )},
    { key: 'date', label: 'Date & Time', render: (v, row) => (
      <div>
        <p className="text-slate-700 text-sm">{v}</p>
        <p className="text-slate-400 text-xs">{row.time}</p>
      </div>
    )},
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[v] || 'bg-slate-100 text-slate-600'}`}>{v}</span>
    )},
  ];

  // Counts
  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = appointments.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800" style={{fontFamily:'Syne,sans-serif'}}>Appointments</h2>
          <p className="text-sm text-slate-500">{appointments.length} total appointments</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-violet-700 transition-colors shadow-md shadow-violet-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Book Appointment
        </button>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { s: 'Scheduled', color: 'border-l-blue-500', bg: 'bg-blue-50', text: 'text-blue-700' },
          { s: 'In Progress', color: 'border-l-amber-500', bg: 'bg-amber-50', text: 'text-amber-700' },
          { s: 'Completed', color: 'border-l-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
          { s: 'Cancelled', color: 'border-l-rose-500', bg: 'bg-rose-50', text: 'text-rose-700' },
        ].map(item => (
          <button
            key={item.s}
            onClick={() => setStatusFilter(statusFilter === item.s ? '' : item.s)}
            className={`${item.bg} border-l-4 ${item.color} rounded-xl p-3 text-left transition-all hover:opacity-80 ${statusFilter === item.s ? 'ring-2 ring-offset-1 ring-violet-400' : ''}`}
          >
            <p className={`text-2xl font-bold ${item.text}`} style={{fontFamily:'Syne,sans-serif'}}>{counts[item.s] || 0}</p>
            <p className="text-xs text-slate-500 mt-0.5">{item.s}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by patient or doctor name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400 text-slate-800 placeholder-slate-400"
          />
        </div>
        {statusFilter && (
          <button onClick={() => setStatusFilter('')} className="px-3 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap">
            Clear filter ✕
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 lg:p-6">
        <Table
          columns={columns}
          data={paginated}
          onEdit={openEdit}
          onDelete={(id) => setDeleteConfirm(id)}
          emptyMessage="No appointments found"
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-colors">← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-8 h-8 text-xs rounded-lg font-medium transition-colors ${n === page ? 'bg-violet-600 text-white' : 'border border-slate-200 hover:bg-slate-50'}`}>
                  {n}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Appointment' : 'Book Appointment'} onClose={() => setShowModal(false)} size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormGrid>
              <Select
                label="Patient Name" required
                value={form.patientName} onChange={set('patientName')} error={errors.patientName}
                options={patientOptions.length ? patientOptions : []}
                placeholder={patientOptions.length ? 'Select patient' : 'No patients registered yet'}
              />
              <Select
                label="Doctor Name" required
                value={form.doctorName} onChange={set('doctorName')} error={errors.doctorName}
                options={doctorOptions.length ? doctorOptions : []}
                placeholder={doctorOptions.length ? 'Select doctor' : 'No doctors registered yet'}
              />
            </FormGrid>
            <FormGrid>
              <Input label="Date" required type="date" value={form.date} onChange={set('date')} error={errors.date} />
              <Input label="Time" required type="time" value={form.time} onChange={set('time')} error={errors.time} />
            </FormGrid>
            <Select label="Status" required value={form.status} onChange={set('status')} error={errors.status}
              options={STATUSES} placeholder="Select status" />

            {patientOptions.length === 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                ⚠️ No patients registered. <a href="/patients" className="underline font-medium">Add patients first</a>.
              </p>
            )}
            {doctorOptions.length === 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                ⚠️ No doctors registered. <a href="/doctors" className="underline font-medium">Add doctors first</a>.
              </p>
            )}

            <FormActions onCancel={() => setShowModal(false)} submitLabel={editing ? 'Update Appointment' : 'Book Appointment'} />
          </form>
        </Modal>
      )}

      {deleteConfirm && (
        <Modal title="Confirm Deletion" onClose={() => setDeleteConfirm(null)} size="sm">
          <p className="text-slate-600 text-sm mb-6">Remove this appointment? This action cannot be undone.</p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors">Delete</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
