// Safe localStorage helpers (handles SSR)
export const getItem = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
};

export const setItem = (key, value) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
};

export const removeItem = (key) => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
};

// User helpers
export const getUsers = () => getItem('users') || [];
export const saveUsers = (users) => setItem('users', users);

export const getCurrentUser = () => getItem('currentUser');
export const saveCurrentUser = (user) => setItem('currentUser', user);
export const clearCurrentUser = () => removeItem('currentUser');

// Patients
export const getPatients = () => getItem('patients') || [];
export const savePatients = (patients) => setItem('patients', patients);

// Doctors
export const getDoctors = () => getItem('doctors') || [];
export const saveDoctors = (doctors) => setItem('doctors', doctors);

// Appointments
export const getAppointments = () => getItem('appointments') || [];
export const saveAppointments = (appts) => setItem('appointments', appts);

// Unique ID
export const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
