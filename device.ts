export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  const key = 'checkin_device_id';
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const deviceId = crypto.randomUUID();
  window.localStorage.setItem(key, deviceId);
  return deviceId;
}
