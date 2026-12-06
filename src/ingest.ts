import { pool } from "./db";

const FEED =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson";

interface Feature {
  id: string;
  properties: {
    mag: number | null;
    place: string | null;
    time: number;
    url: string | null;
  };
  geometry: { coordinates: [number, number, number] };
}

function regionName(place: string | null): string {
  if (!place) return "Unknown";
  const i = place.lastIndexOf(", ");
  return i === -1 ? place : place.slice(i + 2);
}

async function main() {
  const res = await fetch(FEED);
  if (!res.ok) throw new Error(`USGS request failed: ${res.status}`);
  const data = (await res.json()) as { features: Feature[] };

  let inserted = 0;
  for (const f of data.features) {
    const [lon, lat, depth] = f.geometry.coordinates;

    const region = await pool.query(
      `INSERT INTO regions (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [regionName(f.properties.place)]
    );

    const result = await pool.query(
      `INSERT INTO earthquakes
         (id, region_id, magnitude, place, latitude, longitude, depth_km, occurred_at, url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, to_timestamp($8 / 1000.0), $9)
       ON CONFLICT (id) DO NOTHING`,
      [f.id, region.rows[0].id, f.properties.mag, f.properties.place,
       lat, lon, depth, f.properties.time, f.properties.url]
    );
    inserted += result.rowCount ?? 0;
  }

  console.log(`Fetched ${data.features.length}, inserted ${inserted} new`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});



/*

import {pool} from "./db"

const FEED =    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson";


interface Feature{

  id: string;
  properties:{
    mag: number | null;
    place: string| null;
    time: number;
    url:  string| null
  }
}


async  function main () {

  const res = await fetch (feed);
  if(!res.ok) return "Unkown" throw New Error ('USGS failed : ${res.status})
  const data = (await.json()) as  {features: Feature[]}
 }

 let isnerted = 0;

 for ( const f of features.data) {

  const [lon, lat, deptj] = f.geometry.coordiantes;

  const region =  await.pool.query(
    `INSERT into regions (name) Values ($1) 
    ON CONFLICT DO  UPDATE SET name = EXCLUDED.name
    RETURNING id
  )

  const result = await pool.query(
    `INSERT INTO earthquakes
    (id,, region_id, , magnitude, place, lattitude , longitude, , depth_km,  occured_at, url)
    Values($1, $2, $3, $4, $5, $6,, $7, timestamp($8/100.0) $9)
    ON CONFLICT DO NOTHING
  )

  await pool.end



  
  main.catch(err) => {
    console.error(err);
    process.exit;
  }






*/