import { Router } from "express";
import { pool } from "./db";
import { requireAuth, AuthedRequest } from "./requireAuth";

export const watchlistRouter = Router();

watchlistRouter.use(requireAuth);

// List my watchlist
watchlistRouter.get("/", async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const { rows } = await pool.query(
    `SELECT w.id, r.name AS region, w.min_magnitude::float8 AS min_magnitude
     FROM watchlist w
     JOIN regions r ON r.id = w.region_id
     WHERE w.user_id = $1
     ORDER BY r.name`,
    [userId]
  );
  res.json(rows);
});

// Add (or update) a region
watchlistRouter.post("/", async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const { regionId, minMagnitude } = req.body ?? {};

  if (!Number.isInteger(regionId)) {
    res.status(400).json({ error: "regionId (integer) required" });
    return;
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO watchlist (user_id, region_id, min_magnitude)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, region_id)
       DO UPDATE SET min_magnitude = EXCLUDED.min_magnitude
       RETURNING id, region_id, min_magnitude::float8 AS min_magnitude`,
      [userId, regionId, Number(minMagnitude) || 4.0]
    );
    res.status(201).json(rows[0]);
  } catch (err: any) {
    if (err.code === "23503") {
      res.status(404).json({ error: "Region not found" });
      return;
    }
    throw err;
  }
});

// Remove one of my entries
watchlistRouter.delete("/:id", async (req, res) => {
  const userId = (req as AuthedRequest).userId;
  const result = await pool.query(
    `DELETE FROM watchlist WHERE id = $1 AND user_id = $2`,
    [Number(req.params.id), userId]
  );
  if (result.rowCount === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});