const API_KEY = process.env.NASA_API_KEY || "urld1jCBRmBUxVBGQBb09POjdBdh1kk3mCsdSFdA";
import axios from "axios";
const NASA_API_URL = "https://api.nasa.gov/neo/rest/v1/feed";
export const fetchTodayNEOS = async () => {
  if (!API_KEY) {
    throw new Error("NASA API key missing");
  }

  const startDate = "2026-02-01";
  const endDate = "2026-02-08";

  const response = await axios.get(NASA_API_URL, {
    params: {
      start_date: startDate,
      end_date: endDate,
      api_key: API_KEY,
    },
  });

  const objects = response.data.near_earth_objects;

  const allNEOS = Object.values(objects).flat();

  return {
    source: "api",
    element_count: allNEOS.length,
   neos: allNEOS.map((neo) => {
  const speed = Number(
    neo.close_approach_data?.[0]?.relative_velocity
      ?.kilometers_per_hour || 0
  );

  return {
    name: neo.name,
    hazard: neo.is_potentially_hazardous_asteroid,
    speed, 
    riskLevel: speed > 20000 || neo.is_potentially_hazardous_asteroid
      ? "HIGH"
      : "LOW",
  };
}),
  };
}
