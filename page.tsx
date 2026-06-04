'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Nav } from '@/components/Nav';
import { supabase } from '@/lib/supabaseClient';

const DEFAULT_EVENT_ID = '00000000-0000-0000-0000-000000000001';

type ImportRow = {
  first_name?: string;
  last_name?: string;
  full_name?: string;
  email?: string;
  ticket_type?: string;
  booking_reference?: string;
  notes?: string;
};

function normaliseRow(row: Record<string, unknown>): ImportRow {
  const mapped: Record<string, string> = {};
  for (const [key, value] of Object.entries(row)) {
    const cleanKey = key.toLowerCase().trim().replace(/\s+/g, '_');
    mapped[cleanKey] = String(value ?? '').trim();
  }
  const firstName = mapped.first_name || mapped.firstname || '';
  const lastName = mapped.last_name || mapped.lastname || '';
  const fullName = mapped.full_name || mapped.name || `${firstName} ${lastName}`.trim();
  return {
    first_name: firstName,
    last_name: lastName,
    full_name: fullName,
    email: mapped.email || mapped.email_address || '',
    ticket_type: mapped.ticket_type || mapped.ticket || '',
    booking_reference: mapped.booking_reference || mapped.reference || mapped.order_id || '',
    notes: mapped.notes || ''
  };
}

export default function ImportPage() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function handleFile(file: File) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => setRows((result.data as Record<string, unknown>[]).map(normaliseRow).filter((r) => r.full_name || r.email))
      });
      return;
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
    setRows(json.map(normaliseRow).filter((r) => r.full_name || r.email));
  }

  async function importRows() {
    const payload = rows.map((row) => ({
      event_id: DEFAULT_EVENT_ID,
      first_name: row.first_name || null,
      last_name: row.last_name || null,
      full_name: row.full_name || `${row.first_name ?? ''} ${row.last_name ?? ''}`.trim(),
      email: row.email || null,
      ticket_type: row.ticket_type || null,
      booking_reference: row.booking_reference || null,
      source: 'file_upload',
      notes: row.notes || null
    }));

    const { error } = await supabase.from('attendees').upsert(payload, {
      onConflict: 'event_id,email'
    });

    if (error) {
      setMessage(`Import failed: ${error.message}`);
      return;
    }

    setMessage(`Imported ${payload.length} attendee record(s).`);
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl p-4 md:p-6">
        <section className="mb-6 rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="mb-2 text-3xl font-bold">Import attendees</h1>
          <p className="mb-5 text-slate-600">Upload a CSV or Excel file. Expected fields: first_name, last_name, full_name, email, ticket_type, booking_reference, notes.</p>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="block w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6"
          />
          {message && <p className="mt-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{message}</p>}
        </section>

        {rows.length > 0 && (
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold">Preview {rows.length} row(s)</h2>
              <button onClick={importRows} className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white">
                Confirm import
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2">Name</th>
                    <th>Email</th>
                    <th>Ticket type</th>
                    <th>Booking ref</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 100).map((row, index) => (
                    <tr key={index} className="border-b last:border-0">
                      <td className="py-2">{row.full_name}</td>
                      <td>{row.email}</td>
                      <td>{row.ticket_type}</td>
                      <td>{row.booking_reference}</td>
                      <td>{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
