import { withSpotify } from "./run.js";

export const playSong = (query: string): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    const results = await spotify.search(query, ["track"], undefined, 1);
    const track = results.tracks?.items?.[0];

    if (!track) return "No track found";

    await spotify.player.startResumePlayback(deviceId, undefined, [track.uri]);

    return `▶️ Playing: ${track.name} - ${track.artists[0]?.name}`;
  });

export const pausePlayback = (): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.pausePlayback(deviceId);
    return "⏸️ Paused";
  });

export const resumePlayback = (): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.startResumePlayback(deviceId);
    return "▶️ Resumed playback";
  });

export const nextTrack = (): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.skipToNext(deviceId);
    return "⏭️ Skipped to next track";
  });

export const previousTrack = (): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.skipToPrevious(deviceId);
    return "⏮️ Skipped to previous track";
  });

export const setVolume = (volumePercent: number): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.setPlaybackVolume(volumePercent, deviceId);
    return `🔊 Volume set to ${volumePercent}%`;
  });

export const seek = (positionMs: number): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.seekToPosition(positionMs, deviceId);
    return `⏩ Seeked to ${Math.floor(positionMs / 1000)}s`;
  });

export const toggleShuffle = (shuffle: boolean): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    await spotify.player.togglePlaybackShuffle(shuffle, deviceId);
    return shuffle ? "🔀 Shuffle enabled" : "🔀 Shuffle disabled";
  });

export const setRepeatMode = (
  mode: "off" | "track" | "context",
): Promise<string> =>
  withSpotify(async (spotify, deviceId) => {
    const spotifyMode =
      mode === "off" ? "off" : mode === "track" ? "track" : "context";
    await spotify.player.setRepeatMode(spotifyMode, deviceId);
    return `🔁 Repeat mode set to ${mode}`;
  });

export const getCurrentPlayback = (): Promise<string> =>
  withSpotify(async (spotify) => {
    const playback = await spotify.player.getCurrentlyPlayingTrack();
    if (!playback || !playback.item) return "No track currently playing";

    const track = playback.item;
    return `🎵 Currently playing: ${track.name}`;
  });

export const addToQueue = (query: string): Promise<string> =>
  withSpotify(async (spotify) => {
    const results = await spotify.search(query, ["track"], undefined, 1);
    const track = results.tracks?.items?.[0];

    if (!track) return "No track found";

    await spotify.player.addItemToPlaybackQueue(track.uri);
    return `➕ Added to queue: ${track.name} - ${track.artists[0]?.name}`;
  });
