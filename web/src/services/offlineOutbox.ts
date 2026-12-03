import { encryptData, decryptDataStrict } from "./crypto";


export interface OutboxItem {
  id: string;
  type: "SOS_BEACON" | "INCIDENT_VAULT";
  encryptedPayload: string;
  createdAt: string;
  status: "QUEUED" | "SYNCING" | "DELIVERED";
}

export const OUTBOX_STORAGE_KEY = "pcalc_offline_outbox_v1";
export const LEGACY_OUTBOX_STORAGE_KEY = "umkhuseli_offline_outbox_v1";

const SOS_EXPIRY_MS = 72 * 60 * 60 * 1000;
type Dispatcher = (
  type: OutboxItem["type"],
  payload: Record<string, unknown>,
  itemId: string
) => Promise<boolean>;
let activeDrain: Promise<number> | undefined;

/**
 * Checks if the device currently has active network connectivity
 */
export function isNetworkOnline(): boolean {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

/**
 * Retrieves all encrypted items from the offline outbox
 */
export function getQueuedOutboxItems(): OutboxItem[] {
  try {
    return readOutbox();
  } catch {
    return [];
  }
}

function readOutbox(): OutboxItem[] {
  const raw = window.localStorage.getItem(OUTBOX_STORAGE_KEY) ??
    window.localStorage.getItem(LEGACY_OUTBOX_STORAGE_KEY);
  if (raw === null) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every((item: unknown) => {
    if (!item || typeof item !== "object") return false;
    const row = item as Partial<OutboxItem>;
    return typeof row.id === "string" &&
      (row.type === "SOS_BEACON" || row.type === "INCIDENT_VAULT") &&
      typeof row.encryptedPayload === "string" &&
      typeof row.createdAt === "string" &&
      Number.isFinite(Date.parse(row.createdAt));
  })) {
    throw new Error("The offline outbox could not be read.");
  }
  return parsed;
}

function writeOutbox(items: OutboxItem[]): void {
  window.localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(items));
  window.localStorage.removeItem(LEGACY_OUTBOX_STORAGE_KEY);
}

/**
 * Enqueues an offline SOS beacon payload with client-side AES-256-GCM encryption
 */
export async function queueOfflineSosBeacon(telemetry: Record<string, unknown>): Promise<OutboxItem> {
  const jsonPayload = JSON.stringify(telemetry);
  const encryptedPayload = await encryptData(jsonPayload);

  const item: OutboxItem = {
    id: `sos_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    type: "SOS_BEACON",
    encryptedPayload,
    createdAt: new Date().toISOString(),
    status: "QUEUED"
  };

  saveOutboxItem(item);
  return item;
}

/**
 * Enqueues an offline incident evidence report with client-side AES-256-GCM encryption
 */
export async function queueOfflineIncident(incident: Record<string, unknown>): Promise<OutboxItem> {
  const jsonPayload = JSON.stringify(incident);
  const encryptedPayload = await encryptData(jsonPayload);

  const item: OutboxItem = {
    id: `inc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    type: "INCIDENT_VAULT",
    encryptedPayload,
    createdAt: new Date().toISOString(),
    status: "QUEUED"
  };

  saveOutboxItem(item);
  return item;
}

function saveOutboxItem(item: OutboxItem): void {
  if (!item.encryptedPayload.startsWith("ENC:")) throw new Error("Outbox encryption unavailable.");
  writeOutbox([...readOutbox(), item]);
}

export function removeOutboxItem(id: string): void {
  writeOutbox(readOutbox().filter(item => item.id !== id));
}

/** Only remove an item after the dispatcher acknowledges its stable ID. */
export function drainOutbox(dispatcher?: Dispatcher): Promise<number> {
  if (!dispatcher || !isNetworkOnline()) return Promise.resolve(0);
  if (activeDrain) return activeDrain;
  const run = async (): Promise<number> => {
    const drain = () => dispatchQueuedItems(dispatcher);
    if (typeof navigator !== "undefined" && navigator.locks) {
      return await navigator.locks.request(OUTBOX_STORAGE_KEY, { ifAvailable: true }, lock => lock ? drain() : 0);
    }
    return drain();
  };
  activeDrain = run().finally(() => { activeDrain = undefined; });
  return activeDrain;
}

async function dispatchQueuedItems(dispatcher: Dispatcher): Promise<number> {
  let processed = 0;
  const seen = new Set<string>();
  for (const item of readOutbox()) {
    if (!isNetworkOnline()) break;
    if (seen.has(item.id) || item.status === "DELIVERED") continue;
    seen.add(item.id);
    if (item.type === "SOS_BEACON" && Date.now() - Date.parse(item.createdAt) >= SOS_EXPIRY_MS) continue;
    let payload: unknown;
    try {
      if (!item.encryptedPayload.startsWith("ENC:")) continue;
      payload = JSON.parse(await decryptDataStrict(item.encryptedPayload));
    } catch {
      continue;
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) continue;
    try {
      if (!await dispatcher(item.type, payload as Record<string, unknown>, item.id)) break;
      removeOutboxItem(item.id);
      processed++;
    } catch {
      break;
    }
  }
  return processed;
}

/**
 * Statutory zero-airtime offline lifelines available during Stage 6 grid collapse
 */
export function getOfflineEmergencyActions() {
  return {
    ussdGbvCommandCentre: {
      label: "Zero-Airtime GBV Command Centre USSD",
      displayCode: "*120*7867#",
      dialUrl: "tel:*120*7867%23",
      zeroRated: true
    },
    police10111: {
      label: "SAPS Flying Squad Emergency",
      displayCode: "10111",
      dialUrl: "tel:10111",
      zeroRated: false
    },
    smsEmergencyTemplate: (coordinates?: { lat: number; lng: number }) => {
      const locText = coordinates
        ? ` Location: https://maps.google.com/?q=${coordinates.lat},${coordinates.lng}`
        : "";
      return `EMERGENCY SOS: I need urgent safety assistance.${locText}`;
    }
  };
}
