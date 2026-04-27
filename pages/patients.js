import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import Table from '../components/Table';
import { Input, Select, Textarea, FormGrid, FormActions } from '../components/Form';
import { getPatients, savePatients, getCurrentUser, genId } from '../utils/localStorageHelper';
import { useToast } from '../components/Toast';

const EMPTY = { name: '', age: '', gender: '', contact: '', address: '', disease: '' };

export default function Patients() {
  const router = useRouter();
  const toast = useToast();
  const [patients, setPatients] = useState([]);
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
    const data = getPatients();
    setPatients(data);
    setFiltered(data);
  }, [router]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      q ? patients.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.disease?.toLowerCase().includes(q) ||
        p.gender?.toLowerCase().includes(q)
      ) : patients
    );
    setPage(1);
  }, [search, patients]);

  const openAdd = () => { setForm(EMPTY); setEditing(null); setErrors({}); setShowModal(true); };
  const openEdit = (p) => { setForm({ ...p }); setEditing(p.id); setErrors({}); setShowModal(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.age || isNaN(form.age) || +form.age < 0 || +form.age > 150) e.age = 'Valid age required';
    if (!form.gender) e.gender = 'Gender is required';
    if (!form.contact.trim()) e.contact = 'Contact is required';
    if (!form.disease.trim()) e.disease = 'Disease/condition required';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    let updated;
    if (editing) {
      updated = patients.map(p => p.id === editing ? { ...form, id: editing } : p);
      toast('Patient updated successfully', 'success');
    } else {
      const newP = { ...form, id: genId() };
      updated = [...patients, newP];
      toast('Patient added successfully', 'success');
    }
    savePatients(updated);
    setPatients(updated);
    setShowModal(false);
  };

  const handleDelete = (id) => {
    const updated = patients.filter(p => p.id !== id);
    savePatients(updated);
    setPatients(updated);
    setDeleteConfirm(null);
    toast('Patient deleted', 'info');
  };

  const set = (field) => (e) => {
    setForm(f => ({...f, [field]: e.target.value}));
    setErrors(er => ({...er, [field]: ''}));
  };

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const columns = [
    { key: 'name', label: 'Patient Name', render: (v, row) => (
      <div>
        <p className="font-semibold text-slate-800">{v}</p>
        <p className="text-xs text-slate-400">{row.gender}, {row.age} yrs</p>
      </div>
    )},
    { key: 'contact', label: 'Contact' },
    { key: 'disease', label: 'Condition', render: (v) => (
      <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium">{v}</span>
    )},
    { key: 'address', label: 'Address', render: (v) => (
      <span className="text-slate-500 text-xs truncate block max-w-[150px]">{v || '-'}</span>
    )},
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800" style={{fontFamily:'Syne,sans-serif'}}>Patients</h2>
          <p className="text-sm text-slate-500">{patients.length} total patients registered</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          Add Patient
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-4">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, condition, or gender..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 text-slate-800 placeholder-slate-400"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 lg:p-6">
        <Table
          columns={columns}
          data={paginated}
          onEdit={openEdit}
          onDelete={(id) => setDeleteConfirm(id)}
          emptyMessage="No patients found"
        />

        {/* Pagination */}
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
                  className={`w-8 h-8 text-xs rounded-lg font-medium transition-colors ${n === page ? 'bg-indigo-600 text-white' : 'border border-slate-200 hover:bg-slate-50'}`}>
                  {n}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition-colors">Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal title={editing ? 'Edit Patient' : 'Add New Patient'} onClose={() => setShowModal(false)} size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormGrid>
              <Input label="Full Name" required placeholder="Naeem Ullah Roll No 08" value={form.name} onChange={set('name')} error={errors.name} />
              <Input label="Age" required type="number" placeholder="25" value={form.age} onChange={set('age')} error={errors.age} />
            </FormGrid>
            <FormGrid>
              <Select label="Gender" required value={form.gender} onChange={set('gender')} error={errors.gender}
                options={['Male', 'Female', 'Other']} placeholder="Select gender" />
              <Input label="Contact Number" required placeholder="+92 3414071986" value={form.contact} onChange={set('contact')} error={errors.contact} />
            </FormGrid>
            <Input label="Disease / Condition" required placeholder="Enter Here" value={form.disease} onChange={set('disease')} error={errors.disease} />
            <Textarea label="Address" placeholder="Thal Univeristy Bhakkar" value={form.address} onChange={set('address')} error={errors.address} />
            <FormActions onCancel={() => setShowModal(false)} submitLabel={editing ? 'Update Patient' : 'Add Patient'} />
          </form>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <Modal title="Confirm Deletion" onClose={() => setDeleteConfirm(null)} size="sm">
          <p className="text-slate-600 text-sm mb-6">Are you sure you want to delete this patient? This action cannot be undone.</p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors">Delete</button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
