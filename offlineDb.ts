import { openDB } from 'idb';
import type { Attendee, CheckInLog } from './types';

const DB_NAME = 'event-checkin-offline';
const DB_VERSION = 1;

export async function getOfflineDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('attendees')) {
        db.createObjectStore('attendees', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('checkinQueue')) {
        db.createObjectStore('checkinQueue', { keyPath: 'id' });
      }
    }
  });
}

export async function cacheAttendees(attendees: Attendee[]) {
  const db = await getOfflineDb();
  const tx = db.transaction('attendees', 'readwrite');
  await Promise.all(attendees.map((attendee) => tx.store.put(attendee)));
  await tx.done;
}

export async function getCachedAttendees(): Promise<Attendee[]> {
  const db = await getOfflineDb();
  return db.getAll('attendees') as Promise<Attendee[]>;
}

export async function updateCachedAttendee(attendee: Attendee) {
  const db = await getOfflineDb();
  await db.put('attendees', attendee);
}

export async function addQueuedCheckIn(log: CheckInLog) {
  const db = await getOfflineDb();
  await db.put('checkinQueue', log);
}

export async function getQueuedCheckIns(): Promise<CheckInLog[]> {
  const db = await getOfflineDb();
  return db.getAll('checkinQueue') as Promise<CheckInLog[]>;
}

export async function removeQueuedCheckIn(id: string) {
  const db = await getOfflineDb();
  await db.delete('checkinQueue', id);
}
