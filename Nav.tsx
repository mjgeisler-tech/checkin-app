import Link from 'next/link';

export function Nav() {
  return (
    <nav className="border-b bg-white px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
        <Link className="font-bold" href="/">Check In</Link>
        <Link className="text-sm text-slate-600" href="/check-in">Door</Link>
        <Link className="text-sm text-slate-600" href="/admin/import">Import</Link>
        <Link className="text-sm text-slate-600" href="/admin/attendees">Attendees</Link>
      </div>
    </nav>
  );
}
