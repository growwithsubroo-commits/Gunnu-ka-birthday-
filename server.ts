import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { BirthdayState, Memory, Wish } from "./src/types";

const app = express();
const PORT = 3000;

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const STATE_FILE = path.join(UPLOADS_DIR, "state.json");

// Define a breathtaking default aesthetic state so the site looks gorgeous on first load
const defaultState: BirthdayState = {
  memories: [
    {
      id: "default-1",
      type: "letter",
      url: "",
      title: "Dear sister Gunnu...",
      caption: "From the day you were born, you made my life infinite times brighter. You're not just my sister, you are my absolute best friend and partner-in-crime. Happy Birthday, my shining star! 🌟",
      sender: "Gunu",
      date: "Tomorrow",
      backgroundStyle: "rose",
      likes: 5
    },
    {
      id: "default-2",
      type: "image",
      url: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1200",
      title: "Cozy Polaroid Sparks",
      caption: "Capturing all our late-night secrets, endless laughter, and the beautiful static of life together. Cheers to more magical polaroids! ✨",
      sender: "Gunu",
      date: "A Magical Memory",
      likes: 12
    },
    {
      id: "default-3",
      type: "image",
      url: "https://images.unsplash.com/photo-1535141192574-5d4897c13636?q=80&w=1200",
      title: "A Minimalist Birthday Wish",
      caption: "Wishing you a year filled with sweet surprises, laughter, and your favorite floral cakes. May all your dreams unfold beautifully. 🎂🌸",
      sender: "Gunu",
      date: "Birthday Eve",
      likes: 8
    },
    {
      id: "default-4",
      type: "video",
      url: "https://assets.mixkit.co/videos/preview/mixkit-starry-night-sky-with-shining-stars-and-clouds-34404-large.mp4",
      title: "Starry Sky Symphony",
      caption: "Just like the night sky, you are full of celestial wonder and light. Never stop shining bright, Gunnu! 🌠",
      sender: "Gunu",
      date: "Every Day",
      likes: 15
    },
    {
      id: "default-5",
      type: "letter",
      url: "",
      title: "Our Sacred Promise",
      caption: "No matter how old we get, where life takes us, or how many birthday candles we blow out — we will always have each other. Sisters forever, bound by stars. 🤍",
      sender: "Gunu",
      date: "Forever & Always",
      backgroundStyle: "starry",
      likes: 10
    }
  ],
  wishes: [
    {
      id: "wish-1",
      name: "Gunu",
      relation: "Sister",
      text: "Happy Birthday my precious Gunnu! 🎂 May this day bring you the absolute peace, magic, and boundless happiness you deserve. I love you to the moon and back! 🌙✨",
      avatar: "🌸",
      timestamp: Date.now()
    },
    {
      id: "wish-2",
      name: "Mom & Dad",
      relation: "Parents",
      text: "Happy Birthday our dearest daughter Gunnu! We are so proud of the beautiful, intelligent, and kind soul you have grown into. God bless you always! ❤️",
      avatar: "💖",
      timestamp: Date.now() - 3600000
    }
  ]
};

// Load state from file or use default
function loadState(): BirthdayState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const content = fs.readFileSync(STATE_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Error reading state file:", error);
  }
  
  // Save default state if no file exists
  saveState(defaultState);
  return defaultState;
}

function saveState(state: BirthdayState) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing state file:", error);
  }
}

// Support large file uploads (images / videos) via JSON base64 payloads
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// Serve static uploaded files
app.use("/uploads", express.static(UPLOADS_DIR));

// --- API ROUTES ---

// 1. Get entire birthday state
app.get("/api/state", (req, res) => {
  res.json(loadState());
});

// 2. Add a new memory (with optional file upload)
app.post("/api/memories", (req, res) => {
  const { type, url, title, caption, sender, date, backgroundStyle } = req.body;
  
  if (!type || !title || !caption) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const state = loadState();
  const newMemory: Memory = {
    id: `mem-${Date.now()}`,
    type,
    url: url || "",
    title,
    caption,
    sender: sender || "Gunu",
    date: date || "Today",
    backgroundStyle,
    likes: 0
  };

  state.memories.unshift(newMemory); // Add to the top
  saveState(state);
  res.json(newMemory);
});

// 3. Upload a photo or video (base64)
app.post("/api/upload", (req, res) => {
  const { fileName, fileType, base64Data } = req.body;

  if (!fileName || !fileType || !base64Data) {
    return res.status(400).json({ error: "Missing file payload" });
  }

  try {
    // Strip header prefix if present (e.g. "data:image/jpeg;base64,")
    const base64Clean = base64Data.replace(/^data:.*?;base64,/, "");
    const buffer = Buffer.from(base64Clean, "base64");
    
    // Create unique safe file name
    const safeFileName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const filePath = path.join(UPLOADS_DIR, safeFileName);
    
    fs.writeFileSync(filePath, buffer);
    
    const url = `/uploads/${safeFileName}`;
    res.json({ url });
  } catch (err: any) {
    console.error("File upload error:", err);
    res.status(500).json({ error: "Failed to write file to disk" });
  }
});

// 4. Delete a memory
app.delete("/api/memories/:id", (req, res) => {
  const { id } = req.params;
  const state = loadState();
  
  const memoryIndex = state.memories.findIndex((m) => m.id === id);
  if (memoryIndex === -1) {
    return res.status(404).json({ error: "Memory not found" });
  }

  // Delete local file if it's stored in uploads folder
  const memory = state.memories[memoryIndex];
  if (memory.url.startsWith("/uploads/")) {
    try {
      const fileName = memory.url.split("/").pop();
      if (fileName) {
        const filePath = path.join(UPLOADS_DIR, fileName);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    } catch (e) {
      console.error("Failed to delete file on disk:", e);
    }
  }

  state.memories.splice(memoryIndex, 1);
  saveState(state);
  res.json({ success: true });
});

// 5. Add a birthday wish
app.post("/api/wishes", (req, res) => {
  const { name, relation, text, avatar } = req.body;

  if (!name || !text) {
    return res.status(400).json({ error: "Missing name or text" });
  }

  const state = loadState();
  const newWish: Wish = {
    id: `wish-${Date.now()}`,
    name,
    relation: relation || "Friend",
    text,
    avatar: avatar || "✨",
    timestamp: Date.now()
  };

  state.wishes.unshift(newWish);
  saveState(state);
  res.json(newWish);
});

// 6. Delete a wish (admin action)
app.delete("/api/wishes/:id", (req, res) => {
  const { id } = req.params;
  const state = loadState();

  const wishIndex = state.wishes.findIndex((w) => w.id === id);
  if (wishIndex === -1) {
    return res.status(404).json({ error: "Wish not found" });
  }

  state.wishes.splice(wishIndex, 1);
  saveState(state);
  res.json({ success: true });
});

// 7. Increment likes
app.post("/api/memories/:id/like", (req, res) => {
  const { id } = req.params;
  const state = loadState();

  const memory = state.memories.find((m) => m.id === id);
  if (!memory) {
    return res.status(404).json({ error: "Memory not found" });
  }

  memory.likes = (memory.likes || 0) + 1;
  saveState(state);
  res.json({ success: true, likes: memory.likes });
});


// --- INTEGRATE VITE FOR FE ASSETS ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Started Vite Dev Middleware");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving Production Build files");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
