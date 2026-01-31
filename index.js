import "dotenv/config";
import express from "express";
import multer from "multer";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("ERROR: GEMINI_API_KEY belum ada. Cek file .env");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const MODEL = "gemini-2.5-flash";

const upload = multer({ dest: "uploads/" });

// 1) TEXT
app.post("/generate-text", async (req, res) => {
  try {
    const prompt = req.body?.prompt;
    if (!prompt) return res.status(400).json({ error: 'Body harus punya "prompt".' });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    return res.json({ text: response.text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Terjadi error di server." });
  }
});

// 2) IMAGE
app.post("/generate-from-image", upload.single("image"), async (req, res) => {
  try {
    const prompt = req.body?.prompt || "Jelaskan isi gambar ini.";
    if (!req.file) return res.status(400).json({ error: 'Harus upload file dengan key "image".' });

    const bytes = fs.readFileSync(req.file.path);
    const base64 = bytes.toString("base64");

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: base64 } },
      ],
    });

    fs.unlinkSync(req.file.path);
    return res.json({ text: response.text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Terjadi error di server." });
  }
});

// 3) DOCUMENT
app.post("/generate-from-document", upload.single("document"), async (req, res) => {
  try {
    const prompt = req.body?.prompt || "Ringkas dokumen ini.";
    if (!req.file) return res.status(400).json({ error: 'Harus upload file dengan key "document".' });

    const bytes = fs.readFileSync(req.file.path);
    const base64 = bytes.toString("base64");

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: base64 } },
      ],
    });

    fs.unlinkSync(req.file.path);
    return res.json({ text: response.text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Terjadi error di server." });
  }
});

// 4) AUDIO
app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
  try {
    const prompt = req.body?.prompt || "Transkripkan audio ini.";
    if (!req.file) return res.status(400).json({ error: 'Harus upload file dengan key "audio".' });

    const bytes = fs.readFileSync(req.file.path);
    const base64 = bytes.toString("base64");

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { text: prompt },
        { inlineData: { mimeType: req.file.mimetype, data: base64 } },
      ],
    });

    fs.unlinkSync(req.file.path);
    return res.json({ text: response.text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Terjadi error di server." });
  }
});

// RUN
app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});
