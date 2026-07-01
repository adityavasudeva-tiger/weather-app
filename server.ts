import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent server crash if API key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it via the Secrets panel in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Planning recommendations endpoint using Gemini
app.post("/api/recommendations", async (req, res) => {
  try {
    const { city, current, daily } = req.body;
    if (!city || !current || !daily) {
      return res.status(400).json({ error: "Missing required weather forecast data for planning." });
    }

    const ai = getGeminiClient();

    const prompt = `
      You are an expert weather analyst and personal activity planner.
      Generate highly contextual and useful recommendations for someone in or traveling to "${city}".
      
      Current weather conditions:
      - Temperature: ${current.temp}°C (Apparent/Feels Like: ${current.apparentTemp}°C)
      - Humidity: ${current.humidity}%
      - Wind Speed: ${current.windSpeed} km/h
      - Weather Code: ${current.weatherCode}
      
      7-Day Forecast:
      - Max Temperatures: ${daily.tempMax.join(", ")} °C
      - Min Temperatures: ${daily.tempMin.join(", ")} °C
      - Weather Codes (Daily): ${daily.weatherCode.join(", ")}
      - Precipitation Probability (Max %): ${daily.precipitationProbability.join(", ")} %
      - UV Index (Max): ${daily.uvIndex.join(", ")}
      
      Provide tailored planning recommendations. Structure your response in valid JSON exactly matches this schema:
      {
        "clothing": {
          "title": "What to Wear",
          "summary": "Short, actionable overall clothing advice based on temperatures and conditions.",
          "items": ["3-4 specific clothing items or accessories recommended"]
        },
        "activities": {
          "title": "Activities & Outdoors",
          "summary": "Outdoor/indoor activity compatibility recommendation based on forecasts.",
          "items": ["3-4 suitable activities or adjustments to plan (e.g. good for running, carry umbrella, stay indoors)"]
        },
        "health": {
          "title": "Health & Comfort",
          "summary": "Comfort, UV protection, hydration, wind-chill, or safety recommendations.",
          "items": ["2-3 specific health pointers (e.g., UV sunscreen alert, hydration warning, cold wind risk)"]
        },
        "highlights": {
          "summary": "A friendly 1-2 sentence overview summarizing the weather trend for this week."
        }
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clothing: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["title", "summary", "items"],
            },
            activities: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["title", "summary", "items"],
            },
            health: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ["title", "summary", "items"],
            },
            highlights: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
              },
              required: ["summary"],
            },
          },
          required: ["clothing", "activities", "health", "highlights"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from the Gemini model.");
    }

    const parsedData = JSON.parse(text);
    return res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Recommendations Error:", error);
    return res.status(500).json({
      error: error?.message || "An unexpected error occurred while generating recommendations.",
      isConfigError: error?.message?.includes("GEMINI_API_KEY") || false,
    });
  }
});

// Serve frontend assets and listen
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
