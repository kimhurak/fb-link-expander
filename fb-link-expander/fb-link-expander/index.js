import express from "express";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable("x-powered-by");

// Serve static UI
app.use(express.static(path.join(__dirname, "public")));

function isAllowedFacebookUrl(raw) {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./, "");
    // allow common facebook hosts
    return (
      host === "facebook.com" ||
      host === "m.facebook.com" ||
      host === "fb.watch"
    );
  } catch {
    return false;
  }
}

async function expandUrl(startUrl, maxHops = 10) {
  let url = startUrl;

  for (let i = 0; i < maxHops; i++) {
    const res = await fetch(url, {
      method: "GET",
      redirect: "manual", // follow ourselves
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8",
        "Accept":
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return url;
      url = new URL(loc, url).toString();
      continue;
    }

    // 200/4xx/5xx: stop and return the latest url we reached
    return url;
  }

  return url;
}

// API: returns expanded URL
app.get("/api/expand", async (req, res) => {
  const input = req.query.url;

  if (!input || typeof input !== "string") {
    return res.status(400).json({ error: "url query required" });
  }
  if (!isAllowedFacebookUrl(input)) {
    return res.status(400).json({ error: "only facebook.com / m.facebook.com / fb.watch urls allowed" });
  }

  try {
    const finalUrl = await expandUrl(input);
    return res.json({ input, finalUrl });
  } catch (e) {
    return res.status(500).json({ error: "expand failed" });
  }
});

// Redirect helper: /u?url=...
app.get("/u", async (req, res) => {
  const input = req.query.url;

  if (!input || typeof input !== "string") {
    return res.status(400).send("url query required");
  }
  if (!isAllowedFacebookUrl(input)) {
    return res.status(400).send("only facebook.com / m.facebook.com / fb.watch urls allowed");
  }

  try {
    const finalUrl = await expandUrl(input);
    // Use 302 if you want non-cached behavior
    return res.redirect(301, finalUrl);
  } catch (e) {
    return res.status(500).send("expand failed");
  }
});

// SPA fallback (optional): send index.html for unknown routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`FB Link Expander running on http://localhost:${PORT}`);
});
