import { fetchTodayNEOS } from "../services/nasa.services.js";
export const getTodayNEOS = async (req, res) => {
  try {
    const data = await fetchTodayNEOS();
    res.json(data);
  } catch (err) {
    res.status(500).json({
      source: "api",
      error: err.message,
      element_count: 0,
      neos: [],
    });
  }
};
