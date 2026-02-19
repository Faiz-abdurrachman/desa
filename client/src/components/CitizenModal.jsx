import { useState } from 'react';

const initialForm = {
  nik: '',
  full_name: '',
  gender: 'L',
};

function CitizenModal({ onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(initialForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
    setForm(initialForm);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="surface-card relative z-10 w-full max-w-lg border-slate-200 animate-scale-in">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-bold text-slate-900">Add New Citizen</h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form className="space-y-4 p-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="nik" className="mb-2 block text-sm font-semibold text-slate-700">
              NIK
            </label>
            <input
              id="nik"
              name="nik"
              type="text"
              value={form.nik}
              onChange={handleChange}
              className="input-base"
              placeholder="Enter 16-digit NIK"
              minLength={16}
              maxLength={16}
              required
            />
          </div>

          <div>
            <label htmlFor="full_name" className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              value={form.full_name}
              onChange={handleChange}
              className="input-base"
              placeholder="Enter full name"
              required
            />
          </div>

          <div>
            <label htmlFor="gender" className="mb-2 block text-sm font-semibold text-slate-700">
              Gender
            </label>
            <select id="gender" name="gender" value={form.gender} onChange={handleChange} className="input-base" required>
              <option value="L">Male (L)</option>
              <option value="P">Female (P)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Saving...' : 'Save Citizen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CitizenModal;
