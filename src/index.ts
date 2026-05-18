import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  addToQueue,
  getCurrentPlayback,
  nextTrack,
  pausePlayback,
  playSong,
  previousTrack,
  resumePlayback,
  seek,
  setRepeatMode,
  setVolume,
  toggleShuffle,
} from "./spotify/tools.js";

const server = new McpServer({
  name: "spotify-mcp",
  description: "An MCP server that can control Spotify playback",
  version: "1.0.0",
});

//Play Song
server.registerTool(
  "play_song",
  {
    description: "Search for and play a song on Spotify",
    inputSchema: {
      query: z.string().describe("The search query for the song to play"),
    },
  },
  async ({ query }) => {
    const text = await playSong(query);
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Pause Playback
server.registerTool(
  "pause_playback",
  {
    description: "Pause playback on Spotify",
  },
  async () => {
    const text = await pausePlayback();
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Resume Playback
server.registerTool(
  "resume_playback",
  {
    description: "Resume paused playback on Spotify",
  },
  async () => {
    const text = await resumePlayback();
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Next Track
server.registerTool(
  "next_track",
  {
    description: "Skip to the next track",
  },
  async () => {
    const text = await nextTrack();
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Previous Track
server.registerTool(
  "previous_track",
  {
    description: "Go back to the previous track",
  },
  async () => {
    const text = await previousTrack();
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Set Volume
server.registerTool(
  "set_volume",
  {
    description: "Set playback volume on Spotify",
    inputSchema: {
      volumePercent: z
        .number()
        .int()
        .min(0)
        .max(100)
        .describe("Volume level between 0 and 100"),
    },
  },
  async ({ volumePercent }) => {
    const text = await setVolume(volumePercent);
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Seek
server.registerTool(
  "seek",
  {
    description: "Seek to a position in the currently playing track",
    inputSchema: {
      positionMs: z
        .number()
        .int()
        .min(0)
        .describe("Position to seek to, in milliseconds"),
    },
  },
  async ({ positionMs }) => {
    const text = await seek(positionMs);
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Toggle Shuffle
server.registerTool(
  "toggle_shuffle",
  {
    description: "Enable or disable shuffle mode",
    inputSchema: {
      shuffle: z.boolean().describe("true to enable shuffle, false to disable"),
    },
  },
  async ({ shuffle }) => {
    const text = await toggleShuffle(shuffle);
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Set Repeat Mode
server.registerTool(
  "set_repeat_mode",
  {
    description:
      "Set repeat mode: 'off' = no repeat, 'track' = repeat current track, 'context' = repeat playlist/album",
    inputSchema: {
      mode: z
        .enum(["off", "track", "context"])
        .describe("The repeat mode to set"),
    },
  },
  async ({ mode }) => {
    const text = await setRepeatMode(mode);
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Get Current Playback
server.registerTool(
  "get_current_playback",
  {
    description: "Get information about the currently playing track",
  },
  async () => {
    const text = await getCurrentPlayback();
    return {
      content: [{ type: "text", text }],
    };
  },
);

//Add To Queue
server.registerTool(
  "add_to_queue",
  {
    description: "Search for a track and add it to the playback queue",
    inputSchema: {
      query: z.string().describe("The search query for the song to queue"),
    },
  },
  async ({ query }) => {
    const text = await addToQueue(query);
    return {
      content: [{ type: "text", text }],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Spotify MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
