import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID!;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET!;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI!;

const scopes = [
  "user-read-playback-state",
  "user-modify-playback-state",
  "user-read-currently-playing",
];

app.get("/login", async (_, res) => {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    scope: scopes.join(" "),
    redirect_uri: REDIRECT_URI,
  });

  res.redirect(
    `https://accounts.spotify.com/authorize?${params.toString()}`
  );
});

app.get("/callback", async (req, res) => {
  const code = req.query.code as string;

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI,
  });

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    }
  );

  const data = await response.json();

  console.log("\n✅ ACCESS TOKEN:\n");
  console.log(data.access_token);

  console.log("\n✅ REFRESH TOKEN:\n");
  console.log(data.refresh_token);

  res.send("Success! Check terminal.");
});

app.listen(8888, () => {
  console.log("Open:");
  console.log("http://127.0.0.1:8888/login");
});