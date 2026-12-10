import React, { useState } from 'react';
import { BorrowRequestsAdmin } from './BorrowRequestsAdmin';
import { BookingsAdmin } from './BookingsAdmin';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'borrows' | 'bookings'>('borrows');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              Librarian Console
            </span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Circulation &amp; Space Operations
            </h1>
          </div>

          <nav className="flex rounded-lg bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('borrows')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === 'borrows'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Borrow Requests
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === 'bookings'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Space Bookings
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {activeTab === 'borrows' ? <BorrowRequestsAdmin /> : <BookingsAdmin />}
      </main>
    </div>
  );
};
