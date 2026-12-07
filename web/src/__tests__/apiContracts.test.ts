import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("API Contracts & Zero-Knowledge Sync Guarantees", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("dispatchServerSos fails closed when no authenticated user session is present", async () => {
    const { dispatchServerSos } = await import("../services/supabase");
    await expect(
      dispatchServerSos({
        isDuress: true,
        areaName: "Test Area",
      })
    ).rejects.toThrow(/secure user session is required/i);
  });

  it("vaultIncident encrypts sensitive fields, never leaks plaintext rawNarrativeForAi, and buffers to pcalc_sync_buffer offline", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, statusText: "Offline" });
    vi.stubGlobal("fetch", fetchMock);

    const { vaultIncident } = await import("../services/supabase");
    const secretNarrative = "CONFIDENTIAL_SURVIVOR_NARRATIVE_SHOULD_NOT_BE_PLAINTEXT";

    const res = await vaultIncident({
      incidentType: "Physical Assault",
      severityLevel: 5,
      perpetrator: "Partner",
      locationDescription: "Home",
      description: secretNarrative,
      injuriesOrImpact: "None",
      witnesses: "None",
    });

    expect(res.success).toBe(true);
    expect(res.offlineStored).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, requestInit] = fetchMock.mock.calls[0];
    const body = JSON.parse(String(requestInit.body));
    expect(body.encryptedPayload).toBeTruthy();
    expect(body.encryptedPayload).not.toContain(secretNarrative);
    expect(body.rawNarrativeForAi).toBeUndefined();
    expect(body.sha256Checksum).toMatch(/^[a-f0-9]{64}$/i);

    const buffered = JSON.parse(localStorage.getItem("pcalc_sync_buffer") || "[]");
    expect(buffered).toHaveLength(1);
    expect(localStorage.getItem("offline_vault_queue")).toBeNull();
  });

  it("verifies Supabase Edge Function get-beacon contract (POST only, UUIDv4 regex, Cache-Control: no-store)", () => {
    const edgePath = path.resolve(process.cwd(), "../supabase/functions/get-beacon/index.ts");
    const source = fs.readFileSync(edgePath, "utf-8");

    expect(source).toContain('request.method !== "POST"');
    expect(source).toContain("status: 405");
    expect(source).toContain("status: 400");
    expect(source).toContain('"Cache-Control": "no-store, private"');
    expect(source).toMatch(/\[0-9a-f\]\{8\}-\[0-9a-f\]\{4\}-4\[0-9a-f\]\{3\}/);
  });

  it("verifies Supabase Edge Function dispatch-sos contract (Authorization JWT verification & 401 fail-closed)", () => {
    const edgePath = path.resolve(process.cwd(), "../supabase/functions/dispatch-sos/index.ts");
    const source = fs.readFileSync(edgePath, "utf-8");

    expect(source).toContain('req.headers.get("Authorization")');
    expect(source).toContain("supabaseAdmin.auth.getUser(jwt)");
    expect(source).toContain("status: 401");
    expect(source).toContain("responder_token: responderToken");
  });
});
