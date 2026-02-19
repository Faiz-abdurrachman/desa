import { NavLink } from 'react-router-dom';

const navItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 13h7V4H4v9Zm9 7h7v-7h-7v7Zm0-9h7V4h-7v7Zm-9 9h7v-5H4v5Z" />
      </svg>
    ),
  },
  {
    label: 'Citizens',
    path: '/citizens',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="8.5" cy="7" r="3.5" />
        <path d="M20 8v6M23 11h-6" />
      </svg>
    ),
  },
];

function Sidebar({ collapsed, mobileOpen, onClose }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-slate-950 text-slate-100 transition-transform duration-300 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      } ${collapsed ? 'md:w-24' : 'md:w-72'}`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-5">
        <div className={`flex items-center gap-3 ${collapsed ? 'md:justify-center md:w-full md:gap-0' : ''}`}>
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600/20 text-brand-100">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 20V9l8-5 8 5v11" />
              <path d="M10 20v-6h4v6" />
            </svg>
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-semibold tracking-wide">SiDesa Admin</p>
              <p className="text-xs text-slate-400">Population System</p>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 md:hidden"
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 space-y-2 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                collapsed ? 'md:justify-center' : 'justify-start gap-3'
              } ${
                isActive
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-700/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 px-4 py-4">
        {!collapsed ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">Environment</p>
            <p className="mt-1 text-sm font-semibold">Production-ready UI</p>
          </div>
        ) : (
          <div className="mx-auto h-10 w-10 rounded-xl border border-slate-700 bg-slate-900" />
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
