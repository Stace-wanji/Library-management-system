import React, { useEffect, useState } from 'react';

interface BookingItem {
  id: string;
  startTime: string;
  endTime: string;
  purpose?: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  space: { id: string; name: string; location?: string; capacity: number };
  user: { id: string; name: string; email: string };
}

export const BookingsAdmin: React.FC = () => {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const query = selectedDate ? `?date=${selectedDate}` : '';
      const res = await fetch(`/api/bookings${query}`, {
        headers: { 'x-user-role': 'LIBRARIAN' },
      });
      const data = await res.json();
      setBookings(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedDate]);

  const handleCancel = async (id: string) => {
    await fetch(`/api/bookings/${id}/cancel`, {
      method: 'PATCH',
      headers: { 'x-user-role': 'LIBRARIAN' },
    });
    fetchBookings();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Room &amp; Study Space Schedule</h2>
          <p className="text-xs text-slate-500">
            Overlap-protected reservations across all active library spaces
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
          />
          {selectedDate && (
            <button
              onClick={() => setSelectedDate('')}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Space</th>
              <th className="px-6 py-3.5">Reserved By</th>
              <th className="px-6 py-3.5">Time Slot</th>
              <th className="px-6 py-3.5">Purpose</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  Loading bookings...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                  No space bookings found.
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/75">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{b.space.name}</div>
                    <div className="text-xs text-slate-500">
                      {b.space.location || 'Main Floor'} · Cap {b.space.capacity}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{b.user.name}</div>
                    <div className="text-xs text-slate-500">{b.user.email}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">
                    <div>{new Date(b.startTime).toLocaleDateString()}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(b.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      –{' '}
                      {new Date(b.endTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{b.purpose || '—'}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {b.status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className="rounded-md border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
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
