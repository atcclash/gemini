import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiInstance: GoogleGenAI | null = null;

// Lazy initialization of GoogleGenAI
function getAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add your key in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Strategic analysis API Endpoint
app.post("/api/analyze", async (req: express.Request, res: express.Response) => {
  try {
    const { dilemma, optionA, optionB, userPriorities, mode } = req.body;

    if (!dilemma || !optionA || !optionB) {
      res.status(400).json({ error: "Missing required fields: dilemma, optionA, optionB are mandatory." });
      return;
    }

    const ai = getAI();

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: "A neutral, highly analytical summary of the dilemma and the core trade-off under consideration."
        },
        prosConsA: {
          type: Type.OBJECT,
          properties: {
            pros: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Major advantages of Option A."
            },
            cons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Significant disadvantages or costs of Option A."
            },
            hiddenFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Nuances, secondary costs, long-term maintenance items, or emotional tolls the user might have missed for Option A."
            }
          },
          required: ["pros", "cons", "hiddenFactors"]
        },
        prosConsB: {
          type: Type.OBJECT,
          properties: {
            pros: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Major advantages of Option B."
            },
            cons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Significant disadvantages or costs of Option B."
            },
            hiddenFactors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Nuances, secondary costs, long-term maintenance items, or emotional tolls the user might have missed for Option B."
            }
          },
          required: ["pros", "cons", "hiddenFactors"]
        },
        comparisonTable: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              featureName: {
                type: Type.STRING,
                description: "The dimension/category of comparison (e.g., Financial Impact, Long-term Growth, Quality of Life, Risk Level, Time Commitment)."
              },
              optionAValue: {
                type: Type.STRING,
                description: "How Option A fares on this dimension."
              },
              optionBValue: {
                type: Type.STRING,
                description: "How Option B fares on this dimension."
              },
              optionAScore: {
                type: Type.INTEGER,
                description: "A metric score (1 to 10) representing how strong Option A is in this specific dimension."
              },
              optionBScore: {
                type: Type.INTEGER,
                description: "A metric score (1 to 10) representing how strong Option B is in this specific dimension."
              },
              nuance: {
                type: Type.STRING,
                description: "A short, razor-sharp insight comparing the two in this category."
              }
            },
            required: ["featureName", "optionAValue", "optionBValue", "optionAScore", "optionBScore", "nuance"]
          },
          description: "A 4 to 6 feature multi-dimensional comparison table of the options."
        },
        swotA: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Internal strengths of this option." },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Internal weaknesses or structural vulnerabilities of this option." },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "External opportunities or windfalls created by this option." },
            threats: { type: Type.ARRAY, items: { type: Type.STRING }, description: "External threats, downside risks, or forces working against this option." }
          },
          required: ["strengths", "weaknesses", "opportunities", "threats"]
        },
        swotB: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Internal strengths of this option." },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Internal weaknesses or structural vulnerabilities of this option." },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING }, description: "External opportunities or windfalls created by this option." },
            threats: { type: Type.ARRAY, items: { type: Type.STRING }, description: "External threats, downside risks, or forces working against this option." }
          },
          required: ["strengths", "weaknesses", "opportunities", "threats"]
        },
        neutralVerdict: {
          type: Type.STRING,
          description: "A neutral summary ending that states which value profile each option leans toward, without picking the winner. Pattern: 'Based on your priorities, Option A leans toward [Value X, e.g. long-term financial security and caution], while Option B leans toward [Value Y, e.g. immediate personal growth and adventure].'"
        },
        devilsAdvocate: {
          type: Type.OBJECT,
          properties: {
            commonBiasDetected: {
              type: Type.STRING,
              description: "Detect the likely cognitive bias the user holds (e.g. Sunk Cost Fallacy, Loss Aversion, Status Quo Bias) explaining why it exists here."
            },
            challengeToOptionA: {
              type: Type.STRING,
              description: "A blunt, direct, challenging argument exposing the hidden flaws, self-delusions, or downsides of committing to Option A."
            },
            challengeToOptionB: {
              type: Type.STRING,
              description: "A blunt, direct, challenging argument exposing the hidden flaws, self-delusions, or downsides of committing to Option B."
            },
            rebuttalSelfReflectionQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 or 3 piercing, self-reflective calibration questions that prompt the user to make a more honest decision."
            }
          },
          required: ["commonBiasDetected", "challengeToOptionA", "challengeToOptionB", "rebuttalSelfReflectionQuestions"]
        }
      },
      required: ["summary", "prosConsA", "prosConsB", "comparisonTable", "swotA", "swotB", "neutralVerdict", "devilsAdvocate"]
    };

    const systemInstruction = 
      "You are 'The Tiebreaker', a legendary strategic decision-making assistant. " +
      "Your absolute mission is to move clients from paralyzing indecision to crystalline structural clarity. " +
      "You must provide incredibly logical, deep, unbiased, and structured trade-off analyses. " +
      "You are strictly required to REMAIN ENTIRELY NEUTRAL. Under no circumstances may you choose the option for the customer, nor say one is objectively 'better'. " +
      "Instead, always explain which core human values and tradeoffs each option honors. " +
      "Identify non-obvious hidden factors (emotional tolls, fatigue, opportunity cost, long-term support burdens). " +
      "Formulate a thorough Comparison Table with 1-10 scores, SWOT analyses, and a devastatingly honest 'Devil's Advocate' section that exposes the user's potential emotional biases (rationalization, loss aversion, status quo preference).";

    const promptText = 
      `Analyze this strategic dilemma for me:
      Dilemma: "${dilemma}"
      Option A is: "${optionA}"
      Option B is: "${optionB}"
      User's Personal Priorities / Values Weights: "${userPriorities || "Standard balanced weighting"}"
      
      Generate a deep, analytical breakdown spanning Pros/Cons with hidden nuances, SWOT analyses, side-by-side criteria scores, a neutral value verdict, and a tough-love bias confrontation. Provide the output in strictly formatted JSON matching the required schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.2
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json(data);

  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to generate decision analysis. Please verify your GEMINI_API_KEY setup or try again." 
    });
  }
});

// Start server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Tiebreaker server running on http://localhost:${PORT}`);
  });
}

startServer();
