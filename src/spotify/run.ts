import type { SpotifyApi } from "@spotify/web-api-ts-sdk";
import { ensureDevice, getSpotifyClient, invalidateDevice } from "./index.js";

type SpotifyOp<T> = (spotify: SpotifyApi, deviceId: string) => Promise<T>;

function isStaleDeviceError(err: unknown): boolean {
  const e = err as { status?: number; message?: string } | null;
  return (
    e?.status === 404 ||
    /no active device|device not found/i.test(e?.message ?? "")
  );
}

export async function withSpotify<T>(op: SpotifyOp<T>): Promise<T> {
  const spotify = getSpotifyClient();
  try {
    return await op(spotify, await ensureDevice());
  } catch (err) {
    if (isStaleDeviceError(err)) {
      invalidateDevice();
      return await op(spotify, await ensureDevice());
    }
    throw err;
  }
}
