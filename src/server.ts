import express from "express";
import { pool } from "./db";
import { authRouter } from "./auth";
import { watchlistRouter } from "./watchlist";  

const app = express();


app.use(express.json());
app.use("/auth", authRouter);
app.use("/watchlist", watchlistRouter);  


app.get("/health", (req, res) => {
    res.json({status:"ok"});
})


app.get("/earthquakes", async (req,res) =>  {

    const minMag = Number(req.query.minMag) || 0;
    const limit  = Math.min(Number(req.query.limit) || 50, 500);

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


const port = Number(process.env.PORT) || 3000;
app.listen(port,() => {

    console.log(`API listening on http://localhost:${port}`);
})


app.get("/regions", async (_req, res) => {
    const { rows } = await pool.query(`SELECT id, name FROM regions ORDER BY name`);
    res.json(rows);
  });