import { pool } from "./db";

async function main() {
  const { rows } = await pool.query("SELECT count(*)::int AS n FROM earthquakes");
  console.log("earthquakes rows:", rows[0].n);
  await pool.end();
}

main();
