import { Router } from "express";
import { GetWeatherQueryParams } from "@workspace/api-zod";

const router = Router();

const WEATHER_BY_REGION: Record<string, any> = {
  nairobi: { base: 20, humidity: 65, condition: "Partly Cloudy", windSpeed: 12 },
  lagos: { base: 31, humidity: 78, condition: "Humid and Warm", windSpeed: 8 },
  accra: { base: 29, humidity: 72, condition: "Sunny", windSpeed: 14 },
  kampala: { base: 24, humidity: 70, condition: "Partly Cloudy", windSpeed: 10 },
  dar: { base: 28, humidity: 76, condition: "Tropical Warm", windSpeed: 11 },
  addis: { base: 16, humidity: 58, condition: "Cool and Clear", windSpeed: 9 },
  kigali: { base: 22, humidity: 68, condition: "Mild and Pleasant", windSpeed: 7 },
  lusaka: { base: 26, humidity: 55, condition: "Sunny and Dry", windSpeed: 13 },
};

const CONDITIONS = ["Sunny", "Partly Cloudy", "Cloudy", "Light Rain", "Heavy Rain", "Thunderstorms", "Clear"];
const FARMING_ADVICE = [
  "Ideal conditions for planting leafy vegetables. Consider irrigating in the evening.",
  "Good weather for harvesting. Avoid applying pesticides before expected rain.",
  "Rain expected — prepare drainage channels. Hold off on harvesting root crops.",
  "Excellent weather for field preparation. Soil moisture levels are optimal.",
  "High humidity — monitor crops for fungal diseases. Ensure good air circulation.",
  "Dry conditions — increase irrigation frequency. Mulch to retain soil moisture.",
  "Cool temperatures — good for brassicas and root vegetables. Frost protection may be needed at night.",
];

router.get("/", async (req, res) => {
  try {
    const { location } = GetWeatherQueryParams.parse(req.query);

    const locationLower = location.toLowerCase();
    let baseWeather = WEATHER_BY_REGION.nairobi;

    for (const [key, value] of Object.entries(WEATHER_BY_REGION)) {
      if (locationLower.includes(key)) {
        baseWeather = value;
        break;
      }
    }

    const tempVariation = (Math.random() * 6) - 3;
    const temperature = parseFloat((baseWeather.base + tempVariation).toFixed(1));
    const rainfall = Math.random() < 0.3 ? parseFloat((Math.random() * 15).toFixed(1)) : 0;

    const forecast = Array.from({ length: 5 }, (_, i) => {
      const dayVariation = (Math.random() * 8) - 4;
      const maxTemp = parseFloat((temperature + Math.abs(dayVariation) + 2).toFixed(1));
      const minTemp = parseFloat((temperature - Math.abs(dayVariation) - 2).toFixed(1));
      const date = new Date();
      date.setDate(date.getDate() + i + 1);

      return {
        date: date.toISOString().split("T")[0],
        condition: CONDITIONS[Math.floor(Math.random() * CONDITIONS.length)],
        maxTemp,
        minTemp,
        rainChance: Math.floor(Math.random() * 80),
      };
    });

    const farmingAdvice = FARMING_ADVICE[Math.floor(Math.random() * FARMING_ADVICE.length)];

    res.json({
      location: location,
      temperature,
      humidity: baseWeather.humidity + Math.floor((Math.random() * 10) - 5),
      rainfall,
      condition: baseWeather.condition,
      windSpeed: baseWeather.windSpeed + parseFloat((Math.random() * 4 - 2).toFixed(1)),
      forecast,
      farmingAdvice,
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
