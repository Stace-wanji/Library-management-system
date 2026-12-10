import React, { useEffect, useState } from 'react';

type BorrowStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED' | 'OVERDUE';

interface BorrowRequestItem {
  id: string;
  status: BorrowStatus;
  requestedAt: string;
  dueDate: string | null;
  returnedAt: string | null;
  fineAmount: number;
  book: { id: string; title: string; author: string; availableCopies: number };
  user: { id: string; name: string; email: string };
}

const STATUS_STYLES: Record<BorrowStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  APPROVED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  REJECTED: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  RETURNED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  OVERDUE: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export const BorrowRequestsAdmin: React.FC = () => {
  const [requests, setRequests] = useState<BorrowRequestItem[]>([]);
  const [filter, setFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const query = filter !== 'ALL' ? `?status=${filter}` : '';
      const res = await fetch(`/api/borrow-requests${query}`, {
        headers: { 'x-user-role': 'LIBRARIAN' },
      });
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const handleStatusUpdate = async (id: string, status: BorrowStatus) => {
    setUpdatingId(id);
    setBanner(null);
    try {
      const res = await fetch(`/api/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': 'LIBRARIAN',
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to update status');
      }

      const updated: BorrowRequestItem = await res.json();
      if (status === 'RETURNED' && updated.fineAmount > 0) {
        setBanner(
          `Book returned late. Assessed late fee: $${updated.fineAmount.toFixed(2)}`,
        );
      }
      await fetchRequests();
    } catch (err: any) {
      setBanner(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const activeCount = requests.filter((r) => r.status === 'APPROVED').length;
  const totalFines = requests.reduce((sum, r) => sum + (r.fineAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Pending Approvals
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{pendingCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Active Loans
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Total Assessed Fines
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            ${totalFines.toFixed(2)}
          </p>
        </div>
      </div>

      {banner && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-800">
          {banner}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'PENDING', 'APPROVED', 'RETURNED', 'REJECTED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Member</th>
              <th className="px-6 py-3.5">Book</th>
              <th className="px-6 py-3.5">Due Date</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5">Fine</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  Loading borrow requests...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  No borrow requests match the selected filter.
                </td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/75">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{req.user.name}</div>
                    <div className="text-xs text-slate-500">{req.user.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{req.book.title}</div>
                    <div className="text-xs text-slate-500">
                      {req.book.author} · {req.book.availableCopies} in stock
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                        STATUS_STYLES[req.status]
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-700">
                    {req.fineAmount > 0 ? (
                      <span className="font-semibold text-rose-600">
                        ${req.fineAmount.toFixed(2)}
                      </span>
                    ) : (
                      '$0.00'
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex gap-2">
                      {req.status === 'PENDING' && (
                        <>
                          <button
                            disabled={updatingId === req.id}
                            onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                            className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            disabled={updatingId === req.id}
                            onClick={() => handleStatusUpdate(req.id, 'REJECTED')}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(req.status === 'APPROVED' || req.status === 'OVERDUE') && (
                        <button
                          disabled={updatingId === req.id}
                          onClick={() => handleStatusUpdate(req.id, 'RETURNED')}
                          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          Mark Returned
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
