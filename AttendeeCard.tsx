'use client';

import type { Attendee } from '@/lib/types';
import { StatusPill } from './StatusPill';

export function AttendeeCard({ attendee, onCheckIn }: { attendee: Attendee; onCheckIn: (attendee: Attendee) => void }) {
  return (
    <article className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-bold">{attendee.full_name}</h3>
          <p className="text-sm text-slate-600">{attendee.email || 'No email'}</p>
          <p className="mt-1 text-sm text-slate-700">{attendee.ticket_type || 'No ticket type'}</p>
          {attendee.booking_reference && <p className="text-xs text-slate-500">Ref: {attendee.booking_reference}</p>}
          {attendee.checked_in_at && <p className="mt-2 text-xs text-slate-500">Checked in at: {new Date(attendee.checked_in_at).toLocaleString()}</p>}
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <StatusPill checkedIn={attendee.checked_in} />
          <button
            disabled={attendee.checked_in}
            onClick={() => onCheckIn(attendee)}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {attendee.checked_in ? 'Already checked in' : 'Check in'}
          </button>
        </div>
      </div>
    </article>
  );
}
