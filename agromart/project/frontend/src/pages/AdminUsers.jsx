import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { adminListUsers, adminSetUserEnabled } from '../api/users';
import Banner from '../components/Banner';
import LoadingSpinner from '../components/LoadingSpinner';

const ROLE_FILTERS = ['ALL', 'BUYER', 'SELLER', 'ADMIN'];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    adminListUsers(filter === 'ALL' ? undefined : filter)
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  async function toggleEnabled(user) {
    setBusyId(user.id);
    setError('');
    try {
      const updated = await adminSetUserEnabled(user.id, !user.enabled);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-ink">Manage users</h1>

      <div className="mt-5 flex gap-2">
        {ROLE_FILTERS.map((r) => (
          <button
            key={r}
            onClick={() => setFilter(r)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              filter === r ? 'bg-field-700 text-white' : 'bg-white text-ink/60 border border-field-200'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {error && <div className="mt-4"><Banner tone="error">{error}</Banner></div>}

      {loading ? (
        <LoadingSpinner label="Loading users…" />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-field-100 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-field-100 bg-field-50 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-field-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                  <td className="px-4 py-3 text-ink/60">
                    <div>{u.phone}</div>
                    <div className="text-xs text-ink/40">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 text-ink/60">
                    {u.villageCity}{u.villageCity && u.district ? ', ' : ''}{u.district}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => (
                        <span
                          key={r}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                            r === 'ADMIN' ? 'bg-wheat-100 text-soil-700' : 'bg-field-100 text-field-700'
                          }`}
                        >
                          {r === 'ADMIN' && <ShieldCheck size={11} />} {r}
                        </span>
                      ))}
                      {u.gstVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-wheat-100 px-2 py-0.5 text-xs font-medium text-soil-700">
                          GST ✓
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.enabled ? 'bg-field-100 text-field-700' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {u.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!u.roles.includes('ADMIN') && (
                      <button
                        onClick={() => toggleEnabled(u)}
                        disabled={busyId === u.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                          u.enabled ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-field-100 text-field-700 hover:bg-field-200'
                        }`}
                      >
                        {u.enabled ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
