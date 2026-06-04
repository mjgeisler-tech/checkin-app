import { supabase } from './supabaseClient';
import { getDeviceId } from './device';
import { addQueuedCheckIn, removeQueuedCheckIn, updateCachedAttendee, getQueuedCheckIns } from './offlineDb';
import type { Attendee, CheckInLog } from './types';

export async function checkInAttendee(attendee: Attendee, userId: string | null, method: 'search' | 'qr' | 'manual' = 'search') {
  const now = new Date().toISOString();
  const deviceId = getDeviceId();
  const offlineCreated = !navigator.onLine;

  const log: CheckInLog = {
    id: crypto.randomUUID(),
    attendee_id: attendee.id,
    event_id: attendee.event_id,
    checked_in_at: now,
    synced_at: null,
    checked_in_by: userId,
    device_id: deviceId,
    check_in_method: method,
    sync_status: offlineCreated ? 'pending' : 'synced',
    offline_created: offlineCreated
  };

  const updatedAttendee: Attendee = {
    ...attendee,
    checked_in: true,
    checked_in_at: attendee.checked_in_at ?? now,
    checked_in_by: attendee.checked_in_by ?? userId,
    updated_at: now
  };

  await updateCachedAttendee(updatedAttendee);

  if (offlineCreated) {
    await addQueuedCheckIn(log);
    return { attendee: updatedAttendee, log, status: 'queued' as const };
  }

  const { error } = await supabase.rpc('check_in_attendee', {
    p_attendee_id: attendee.id,
    p_checked_in_by: userId,
    p_device_id: deviceId,
    p_check_in_method: method,
    p_checked_in_at: now
  });

  if (error) {
    log.sync_status = 'pending';
    log.offline_created = true;
    await addQueuedCheckIn(log);
    return { attendee: updatedAttendee, log, status: 'queued' as const };
  }

  return { attendee: updatedAttendee, log, status: 'synced' as const };
}

export async function syncQueuedCheckIns() {
  if (!navigator.onLine) return { synced: 0, failed: 0 };
  const queued = await getQueuedCheckIns();
  let synced = 0;
  let failed = 0;

  for (const log of queued) {
    const { error } = await supabase.rpc('check_in_attendee', {
      p_attendee_id: log.attendee_id,
      p_checked_in_by: log.checked_in_by,
      p_device_id: log.device_id,
      p_check_in_method: log.check_in_method,
      p_checked_in_at: log.checked_in_at
    });

    if (error) {
      failed += 1;
    } else {
      await removeQueuedCheckIn(log.id);
      synced += 1;
    }
  }

  return { synced, failed };
}
