import express from "express";
import { pool } from "./db";
import { authRouter } from "./auth";
import { watchlistRouter } from "./watchlist";

export const app = express();

app.use(express.json());
app.use("/auth", authRouter);
app.use("/watchlist", watchlistRouter);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (_req, res) => {
    res.json({
      name: "Earthquake Tracker API",
      endpoints: ["/health", "/earthquakes", "/regions"],
    });
  });

app.get("/earthquakes", async (req, res) => {
  const minMag = Number(req.query.minMag) || 0;
  const limit = Math.min(Number(req.query.limit) || 50, 500);

  const { rows } = await pool.query(
    `SELECT e.id, e.magnitude, e.place, e.latitude, e.longitude,
            e.depth_km, e.occurred_at, r.name AS region
     FROM earthquakes e
     LEFT JOIN regions r ON r.id = e.region_id
     WHERE e.magnitude >= $1
     ORDER BY e.occurred_at DESC
     LIMIT $2`,
    [minMag, limit]
  );
  res.json(rows);
});