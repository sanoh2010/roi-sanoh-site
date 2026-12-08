const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const TV_FILE = path.join(__dirname, "../tv-config.json");
const ADMIN_SECRET = process.env.ADMIN_TV_SECRET || "CHANGE_MOI_EN_VARIABLE_ENV";

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "").trim();
  if (!token || token !== ADMIN_SECRET) {
    return res.status(403).json({ ok: false, message: "Accès refusé : administrateur requis." });
  }
  next();
}

router.get("/tv", (req, res) => {
  if (!fs.existsSync(TV_FILE)) {
    return res.json({ title: "STUDIO LIVE", streamUrl: "", isLive: false });
  }
  const data = JSON.parse(fs.readFileSync(TV_FILE, "utf8"));
  res.json(data);
});

router.post("/admin/tv", requireAdmin, (req, res) => {
  const { title, streamUrl, isLive = true } = req.body || {};
  if (!title || !streamUrl) {
    return res.status(400).json({ ok: false, message: "Titre et URL du flux obligatoires." });
  }

  const nextConfig = {
    title: String(title).trim(),
    streamUrl: String(streamUrl).trim(),
    isLive: Boolean(isLive),
    updatedAt: new Date().toISOString()
  };

  fs.writeFileSync(TV_FILE, JSON.stringify(nextConfig, null, 2), "utf8");
  res.json({ ok: true, data: nextConfig });
});

module.exports = router;
