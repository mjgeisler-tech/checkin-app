export function StatusPill({ checkedIn }: { checkedIn: boolean }) {
  return checkedIn ? (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">Checked in</span>
  ) : (
    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">Not checked in</span>
  );
}
