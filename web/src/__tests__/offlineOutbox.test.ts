import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  queueOfflineSosBeacon,
  queueOfflineIncident,
  getQueuedOutboxItems,
  removeOutboxItem,
  drainOutbox,
  getOfflineEmergencyActions,
  OUTBOX_STORAGE_KEY
} from "../services/offlineOutbox";

describe("Encrypted Offline Outbox & Load-Shedding Resilience", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("queues SOS telemetry with client-side AES-256-GCM encryption", async () => {
    const telemetry = {
      latitude: 0,
      longitude: 0,
      isDuress: true,
      batteryPercentage: 42
    };

    const item = await queueOfflineSosBeacon(telemetry);

    expect(item).toBeDefined();
    expect(item.type).toBe("SOS_BEACON");
    expect(item.encryptedPayload.startsWith("ENC:")).toBe(true);

    const rawInStorage = localStorage.getItem(OUTBOX_STORAGE_KEY);
    expect(rawInStorage).not.toContain("latitude"); // Never plain coordinates in storage
    expect(rawInStorage).toContain("ENC:");
  });

  it("queues incident vault evidence with encryption and no plaintext leak", async () => {
    const incident = {
      perpetrator: "Synthetic example",
      description: "Synthetic record for an encryption assertion.",
      policeObNumber: "SYNTHETIC-REFERENCE"
    };

    const item = await queueOfflineIncident(incident);

    expect(item.type).toBe("INCIDENT_VAULT");
    expect(item.encryptedPayload.startsWith("ENC:")).toBe(true);

    const items = getQueuedOutboxItems();
    expect(items.length).toBe(1);

    const rawInStorage = localStorage.getItem(OUTBOX_STORAGE_KEY);
    expect(rawInStorage).not.toContain("Synthetic example");
    expect(rawInStorage).not.toContain("SYNTHETIC-REFERENCE");
  });

  it("drains outbox when connection is restored", async () => {
    const item1 = await queueOfflineSosBeacon({ alert: "SOS 1" });
    const item2 = await queueOfflineIncident({ title: "Incident 2" });

    expect(getQueuedOutboxItems().length).toBe(2);

    const processedPayloads: any[] = [];
    const mockDispatcher = vi.fn().mockImplementation(async (type, payload) => {
      processedPayloads.push({ type, payload });
      return true;
    });

    const processedCount = await drainOutbox(mockDispatcher);

    expect(processedCount).toBe(2);
    expect(mockDispatcher).toHaveBeenCalledTimes(2);
    expect(getQueuedOutboxItems().length).toBe(0);
    expect(processedPayloads[0].payload).toEqual({ alert: "SOS 1" });
  });

  it("retains work until acknowledged and preserves retry order", async () => {
    const first = await queueOfflineIncident({ text: "first" });
    const second = await queueOfflineIncident({ text: "second" });
    expect(await drainOutbox()).toBe(0);
    const rejecting = vi.fn().mockResolvedValue(false);
    expect(await drainOutbox(rejecting)).toBe(0);
    expect(rejecting).toHaveBeenCalledOnce();
    expect(getQueuedOutboxItems().map(item => item.id)).toEqual([first.id, second.id]);

    const accepting = vi.fn().mockResolvedValue(true);
    expect(await drainOutbox(accepting)).toBe(2);
    expect(accepting.mock.calls.map(call => call[2])).toEqual([first.id, second.id]);
  });

  it("deduplicates queued IDs during concurrent drains", async () => {
    const item = await queueOfflineIncident({ text: "synthetic" });
    localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify([item, item]));
    const dispatcher = vi.fn().mockResolvedValue(true);
    expect(await Promise.all([drainOutbox(dispatcher), drainOutbox(dispatcher)])).toEqual([1, 1]);
    expect(dispatcher).toHaveBeenCalledOnce();
    expect(getQueuedOutboxItems()).toEqual([]);
  });

  it("retains stale and unauthenticated entries without dispatch", async () => {
    const expired = await queueOfflineSosBeacon({ text: "obsolete" });
    const malformed = await queueOfflineIncident({ text: "untrusted" });
    localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify([
      { ...expired, createdAt: new Date(Date.now() - 73 * 60 * 60 * 1000).toISOString() },
      { ...malformed, encryptedPayload: '{"text":"untrusted"}' },
    ]));
    const dispatcher = vi.fn().mockResolvedValue(true);
    expect(await drainOutbox(dispatcher)).toBe(0);
    expect(dispatcher).not.toHaveBeenCalled();
    expect(getQueuedOutboxItems()).toHaveLength(2);
  });

  it("preserves corrupt storage and rejects a new write", async () => {
    const corrupt = "unparseable legacy outbox";
    localStorage.setItem(OUTBOX_STORAGE_KEY, corrupt);
    await expect(queueOfflineIncident({ text: "synthetic" })).rejects.toThrow();
    expect(localStorage.getItem(OUTBOX_STORAGE_KEY)).toBe(corrupt);
  });

  it("provides statutory zero-airtime USSD and direct SMS fallback lifelines", () => {
    const actions = getOfflineEmergencyActions();

    expect(actions.ussdGbvCommandCentre.displayCode).toBe("*120*7867#");
    expect(actions.ussdGbvCommandCentre.dialUrl).toBe("tel:*120*7867%23");
    expect(actions.ussdGbvCommandCentre.zeroRated).toBe(true);

    const smsText = actions.smsEmergencyTemplate({ lat: 0, lng: 0 });
    expect(smsText).toContain("EMERGENCY SOS");
    expect(smsText).toContain("https://maps.google.com/?q=0,0");
  });
});
