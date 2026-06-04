export type UserRole = 'admin' | 'staff' | 'viewer';
export type SyncStatus = 'synced' | 'pending' | 'conflict' | 'failed';

export type EventRecord = {
  id: string;
  event_name: string;
  event_date: string | null;
  venue: string | null;
  created_at: string;
};

export type Attendee = {
  id: string;
  event_id: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string;
  email: string | null;
  ticket_type: string | null;
  booking_reference: string | null;
  checked_in: boolean;
  checked_in_at: string | null;
  checked_in_by: string | null;
  source: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CheckInLog = {
  id: string;
  attendee_id: string;
  event_id: string;
  checked_in_at: string;
  synced_at: string | null;
  checked_in_by: string | null;
  device_id: string;
  check_in_method: 'search' | 'qr' | 'manual';
  sync_status: SyncStatus;
  offline_created: boolean;
};
