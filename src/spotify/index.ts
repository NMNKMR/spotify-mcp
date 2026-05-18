import {
  SpotifyApi,
  type AccessToken,
  type IAuthStrategy,
  type SdkConfiguration,
} from "@spotify/web-api-ts-sdk";
import dotenv from "dotenv";

dotenv.config();

const clientId = process.env.SPOTIFY_CLIENT_ID!;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN!;

class RefreshTokenStrategy implements IAuthStrategy {
  private token: AccessToken | null = null;

  setConfiguration(_config: SdkConfiguration): void {}

  removeAccessToken(): void {
    this.token = null;
  }

  async getOrCreateAccessToken(): Promise<AccessToken> {
    return (await this.getAccessToken()) ?? this.refresh();
  }

  async getAccessToken(): Promise<AccessToken | null> {
    if (this.token && Date.now() < this.token.expires! - 60_000) {
      return this.token;
    }
    return null;
  }

  private async refresh(): Promise<AccessToken> {
    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    });

    if (!res.ok) {
      throw new Error(`Token refresh failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as {
      access_token: string;
      expires_in: number;
    };

    this.token = {
      access_token: data.access_token,
      token_type: "Bearer",
      expires_in: data.expires_in,
      refresh_token: refreshToken,
      expires: Date.now() + data.expires_in * 1000,
    };

    return this.token;
  }
}

const spotify = new SpotifyApi(new RefreshTokenStrategy());

export const getSpotifyClient = (): SpotifyApi => spotify;

let cachedDeviceId: string | null = null;

export async function ensureDevice(): Promise<string> {
  if (cachedDeviceId) return cachedDeviceId;

  const { devices } = await spotify.player.getAvailableDevices();
  const chosen =
    devices.find((d) => d.is_active && d.id) ?? devices.find((d) => d.id);

  if (!chosen?.id) {
    throw new Error(
      "No active Spotify device. Open Spotify on a device first.",
    );
  }

  if (!chosen.is_active) {
    await spotify.player.transferPlayback([chosen.id], false);
  }

  cachedDeviceId = chosen.id;
  return cachedDeviceId;
}

export const invalidateDevice = (): void => {
  cachedDeviceId = null;
};
