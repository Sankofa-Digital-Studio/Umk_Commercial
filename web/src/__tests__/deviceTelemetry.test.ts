import { expect, it, vi } from 'vitest';
import { getDeviceTelemetry } from '../services/deviceTelemetry';

it('prioritises offline state over cached network type and recovers on reconnect', async () => {
  const network = { onLine: false, connection: { effectiveType: '4g' } };
  vi.stubGlobal('navigator', network);
  try {
    expect(await getDeviceTelemetry()).toMatchObject({ isOnline: false, connectionType: 'Offline' });
    network.onLine = true;
    expect(await getDeviceTelemetry()).toMatchObject({ isOnline: true, connectionType: '4G · Connected' });
  } finally {
    vi.unstubAllGlobals();
  }
});
