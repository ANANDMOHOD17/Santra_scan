// Idempotent client submission ID generator + offline sync queue.
// Ensures submissions never duplicate on retry and queue offline when network/backend is absent.

const QUEUE_KEY = 'santrascan_offline_sync_queue_v1';

export function generateClientUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getBackendApiUrl() {
  const raw = (import.meta.env?.VITE_API_URL || '').trim();
  return raw.replace(/\/+$/, '');
}

export function isAiBackendConfigured() {
  return Boolean(getBackendApiUrl());
}

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveOfflineQueue(items) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueScanForSync(scanRecord) {
  const queue = getOfflineQueue();
  const exists = queue.some((item) => item.clientSubmissionId === scanRecord.clientSubmissionId);
  if (exists) return queue;

  const updated = [
    ...queue,
    {
      clientSubmissionId: scanRecord.clientSubmissionId,
      scanId: scanRecord.id,
      scanUid: scanRecord.scan_uid,
      queuedAt: new Date().toISOString(),
      payload: scanRecord,
    },
  ];
  saveOfflineQueue(updated);
  return updated;
}

export async function syncPendingScans() {
  const queue = getOfflineQueue();
  const apiBase = getBackendApiUrl();

  if (!queue.length) {
    return { synced: 0, remaining: 0, reason: 'empty' };
  }
  if (!apiBase) {
    return { synced: 0, remaining: queue.length, reason: 'no_backend_configured' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { synced: 0, remaining: queue.length, reason: 'offline' };
  }

  const remaining = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const resp = await fetch(`${apiBase}/api/v1/scans/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': item.clientSubmissionId,
        },
        body: JSON.stringify(item.payload),
      });
      if (resp.ok) {
        synced++;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  saveOfflineQueue(remaining);
  return { synced, remaining: remaining.length, reason: synced > 0 ? 'synced' : 'backend_unreachable' };
}
