import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import Table from '../components/Table';
import { Input, Select, FormGrid, FormActions } from '../components/Form';
import { getDoctors, saveDoctors, getCurrentUser, genId } from '../utils/localStorageHelper';
import { useToast } from '../components/Toast';

const SPECIALTIES = [
  'Cardiology', 'Dermatology', 'Emergency Medicine', 'Endocrinology',
  'Gastroenterology', 'General Practice', 'Hematology', 'Neurology',
  'Obstetrics & Gynecology', 'Oncology', 'Ophthalmology', 'Orthopedics',
  'Pediatrics', 'Psychiatry', 'Pulmonology', 'Radiology',
  'Rheumatology', 'Surgery', 'Urology', 'Other',
];

const AVAILABILITIES = ['Full-Time', 'Part-Time', 'On-Call', 'Weekdays Only', 'Weekends Only'];

const EMPTY = { name: '', specialty: '', contact: '', availability: '', email: '' };

export default function Doctors() {
  const router = useRouter();
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  useEffect(() => {
    if (!getCurrentUser()) { router.replace('/login'); return; }
    const data = getDoctors();
    setDoctors(data);
    setFiltered(data);
  }, [router]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      q ? doctors.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q) ||
        d.availability?.toLowerCase().includes(q)
      ) : doctors
    );
    setPage(1);
  }, [search, doctors]);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (d) => { setForm({ ...d }); setEditing(d.id); setErrors({}); setShowModal(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.specialty) e.specialty = 'Specialty is required';
    if (!form.contact.trim()) e.contact = 'Contact is required';
    if (!form.availability) e.availability = 'Availability is required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    let updated;
    if (editing) {
      updated = doctors.map(d => d.id === editing ? { ...form, id: editing } : d);
      toast('Doctor updated successfully', 'success');
    } else {
      updated = [...doctors, { ...form, id: genId() }];
      toast('Doctor added successfully', 'success');
    }
    saveDoctors(updated);
    setDoctors(updated);
    setShowModal(false);
  };

  const handleDelete = (id) => {
    const updated = doctors.filter(d => d.id !== id);
    saveDoctors(updated);
    setDoctors(updated);
    setDeleteConfirm(null);
    toast('Doctor removed', 'info');
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  const availColor = {
    'Full-Time': 'bg-emerald-100 text-emerald-700',
    'Part-Time': 'bg-blue-100 text-blue-700',
    'On-Call': 'bg-amber-100 text-amber-700',
    'Weekdays Only': 'bg-purple-100 text-purple-700',
    'Weekends Only': 'bg-rose-100 text-rose-700',
  };

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const columns = [
    { key: 'name', label: 'Doctor', render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {v?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-800">Dr. {v}</p>
          <p className="text-xs text-slate-400">{row.email || 'No email'}</p>
        </div>
      </div>
    )},
    { key: 'specialty', label: 'Specialty', render: (v) => (
      <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium">{v}</span>
    )},
    { key: 'contact', label: 'Contact' },
    { key: 'availability', label: 'Availability', render: (v) => (
      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${availColor[v] || 'bg-slate-100 text-slate-600'}`}>{v}</span>
    )},
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800" style={{fontFamily:'Syne,sans-serif'}}>Doctors</h2>
          <p className="text-sm text-slate-500">{doctors.length} doctors on staff</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-emerald-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add Doctor
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-4">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, specialty, or availability..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 text-slate-800 placeholder-slate-400"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 lg:p-6">
        <Table
          columns={columns}
          data={paginated}
          onEdit={openEdit}
          onDelete={(id) => setDeleteConfirm(id)}
          emptyMessage="No doctors found"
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
                  className={`w-8 h-8 text-xs rounded-lg font-medium transition-colors ${n === page ? 'bg-emerald-600 text-white' : 'border border-slate-200 hover:bg-slate-50'}`}>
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
        <Modal title={editing ? 'Edit Doctor' : 'Add New Doctor'} onClose={() => setShowModal(false)} size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormGrid>
              <Input label="Full Name" required placeholder="DR. Waseen Anwer" value={form.name} onChange={set('name')} error={errors.name} />
              <Select label="Specialty" required value={form.specialty} onChange={set('specialty')} error={errors.specialty}
                options={SPECIALTIES} placeholder="Select specialty" />
            </FormGrid>
            <FormGrid>
              <Input label="Contact Number" required placeholder="+92 3414071986" value={form.contact} onChange={set('contact')} error={errors.contact} />
              <Select label="Availability" required value={form.availability} onChange={set('availability')} error={errors.availability}
                options={AVAILABILITIES} placeholder="Select availability" />
            </FormGrid>
            <Input label="Email (optional)" type="email" placeholder="doctor@hospital.com" value={form.email} onChange={set('email')} error={errors.email} />
            <FormActions onCancel={() => setShowModal(false)} submitLabel={editing ? 'Update Doctor' : 'Add Doctor'} />
          </form>
        </Modal>
      )}

      {deleteConfirm && (
        <Modal title="Confirm Deletion" onClose={() => setDeleteConfirm(null)} size="sm">
          <p className="text-slate-600 text-sm mb-6">Are you sure you want to remove this doctor from the system?</p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors">Remove</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
