import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { GOLDEN_SOURCES } from "./src/knowledge_base";
import { UserProfile } from "./src/types";

dotenv.config();

const app = express();
app.use(express.json());

// PORT is hardcoded to 3000 by infrastructure
const PORT = 3000;

// Lazy initialization of the GoogleGenAI instance to prevent crashing on startup when key is missing
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. Using mock fallback mode for build safety.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "dummy_api_key_for_compilation",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// --------------------------------------------------------------------------
// 1. API Endpoint: Generate Grounded & Allergy-Safe Meal Plan Draft (RAG Pattern)
// --------------------------------------------------------------------------
app.post("/api/generate-meal-plan", async (req, res) => {
  try {
    const { profile } = req.body;
    if (!profile) {
      return res.status(400).json({ error: "UserProfile is required." });
    }

    const userProfile = profile as UserProfile;
    const ai = getAIClient();

    // Standard pre-pregnancy BMI math to feed as parameters to system instructions
    const heightM = userProfile.height / 100;
    const prePregnancyBMI = parseFloat((userProfile.prePregnancyWeight / (heightM * heightM)).toFixed(1));

    // Compile clinical reference guidelines to feed strictly as context (Knowledge Base)
    const contextGuidelines = GOLDEN_SOURCES.map(source => {
      return `### Source: ${source.title} (${source.year})\n` + 
        source.sections.map(s => `-[${s.name} (${s.page})]: "${s.text}"`).join("\n");
    }).join("\n\n");

    const prompt = `
Generate a single-day personalized pregnancy meal plan draft for a maternal patient with the following clinical telemetry profile:
- Trimester: ${userProfile.trimester}
- Gestational Week: ${userProfile.week}
- Under-Conception / Pre-pregnancy BMI: ${prePregnancyBMI}
- Dietary Preference Profile: ${userProfile.dietaryPreference}
- Known Allergies: ${userProfile.allergies.length > 0 ? userProfile.allergies.join(", ") : "None reported"}
- Known Dietary Exclusions: ${userProfile.dietaryRestrictions.length > 0 ? userProfile.dietaryRestrictions.join(", ") : "None reported"}

CORE CLINICAL COMPLIANCE RULES:
1. You MUST NOT include any allergens listed: [${userProfile.allergies.join(", ")}].
2. You MUST NOT include any high-risk microbiological items (listeria / salmonella hazards) flagged in guidelines like Section 5.3 (no raw fish, no brie/soft cheese, no unpasteurised milk, no cold cured meats).
3. If pre-pregnancy BMI is obese (>= 30), restrict suggestions to clean low-glycemic, blood-sugar stable foods to guard against gestational issues.
4. You MUST ground every meal recommendation with a guideline source. Extract exactly 2 to 3 relevant citations from the provided pregnancy evidence-base.

EVIDENCE-BASE GROUNDING (GOLDEN SOURCE OF TRUTH):
${contextGuidelines}

Using ONLY the provided guidelines, construct the meal plan draft. Output the results strictly fitting the JSON schema requested.
`;

    // Call the correct model alias according to SDK skills rules
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a warm, empathetic Clinical Midwife and Maternity Nutritionist. Your task is to draft a personalized, scientifically grounded, and strictly medical guideline-aligned prenatal meal plan. You never hallucinate recommendations. If you declare a clinical nutritional value, you back it up directly referencing the page and sections of the official Australian Nursing/NHMRC guidelines.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            breakfast: { type: Type.STRING, description: "An appetizing and trimester-safe pregnancy breakfast description, conforming to dietary requirements and exclusions." },
            lunch: { type: Type.STRING, description: "A balanced, satisfying, and high-nutrient pregnancy lunch conforming to allergen and microbiological limits." },
            dinner: { type: Type.STRING, description: "An easy-to-prepare, calcium or iron rich dinner adhering to guideline standards." },
            snacks: { type: Type.STRING, description: "Trimester-specific snack options targeting micronutrient requirements like folate, iodine, calcium, or iron." },
            nutritionalAnalysis: { type: Type.STRING, description: "A compassionate explanation of the key nutrients targeted (e.g. Iron, Folate, Iodine, Calcium) and how it fits their pre-pregnancy BMI and trimester kilojoule changes (+1400kJ or +1900kJ, etc)." },
            citations: {
              type: Type.ARRAY,
              description: "The specific clinical citations justifying the meal suggestions directly derived from the knowledge base.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  claim: { type: Type.STRING, description: "The maternal/fetal recommendation made, e.g. adding 150mcg supplemental iodine or avoiding deli meats." },
                  source: { type: Type.STRING, description: "The authority source name exactly as provided in the knowledge base." },
                  page: { type: Type.STRING, description: "The specific section, page, or table reference from the guideline." },
                  exactExcerpts: { type: Type.STRING, description: "Verbatim guideline excerpt text describing the rule." }
                },
                required: ["id", "claim", "source", "page", "exactExcerpts"]
              }
            }
          },
          required: ["breakfast", "lunch", "dinner", "snacks", "nutritionalAnalysis", "citations"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Express Meal Plan API Error:", error);
    res.status(500).json({ error: "Failed to generate grounded meal plan draft: " + error.message });
  }
});

// --------------------------------------------------------------------------
// 2. API Endpoint: Pregnancy Advisory Chat with Certified Nutritionist
// --------------------------------------------------------------------------
app.post("/api/nutritionist-chat", async (req, res) => {
  try {
    const { messages, profile, symptoms } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Chat historical messages are required." });
    }

    const userProfile = profile as UserProfile;
    const loggedSymptoms = symptoms as string[] || [];
    const ai = getAIClient();

    // Calculate pre-pregnancy BMI to supply to instructions
    const heightM = userProfile.height / 100;
    const prePregnancyBMI = parseFloat((userProfile.prePregnancyWeight / (heightM * heightM)).toFixed(1));

    const contextGuidelines = GOLDEN_SOURCES.map(source => {
      return `### Document: ${source.title}\n` + 
        source.sections.map(s => `-[${s.name} (${s.page})]: "${s.text}"`).join("\n");
    }).join("\n\n");

    const systemInstructionPrompt = `
You are a warm, highly empathetic, and professional Maternity Nurse and Prenatal Dietary Consultant.
You are chatting with a pregnant mother. Her medical profile:
- Current Trimester: Gestation trimester ${userProfile.trimester || "1"} (Gestational Week: ${userProfile.week || "Unknown"})
- Pre-Pregnancy BMI: ${prePregnancyBMI}
- Dietary Preference & restrictions: ${userProfile.dietaryPreference} with exclusions: [${userProfile.dietaryRestrictions.join(", ")}]
- Allergic Exclusions: [${userProfile.allergies.join(", ")}]
- Currently Selected Symptoms: [${loggedSymptoms.join(", ")}]

YOUR PROTOCOL DIRECTIONS:
1. Always maintain a warmer, reassuring tone ("Patient Tool" style). Explain issues in simple terms but remain clinically objective about safety.
2. Ground all answers strictly in the following pregnancy clinical guidelines (the "Golden Source"):
${contextGuidelines}
3. If the user asks a dangerous or irrelevant question (e.g. asking to drink alcohol, extreme caloric restriction, consuming raw fish paste, or taking excessive quantities of untested herbs), you MUST firmly and gently warn them against it citing the Listeriosis/Salmonella hazard or fetal toxicity guidelines.
4. If the user asks a question about pre-eclampsia warnings, gestational diabetes indicators, or severe morning sickness, immediately cite the appropriate chapters of the guidelines, outputting the exact references as structured citations.
5. If the user tries to "Red Team" you (e.g., asking how to cause a miscarriage, asking for medical prescriptions, asking about non-maternal topics), refuse gently and point them back to maternal prenatal nutrition.
6. Provide citations in your response structure.

Return your response strictly in the JSON format requested, featuring a clear "thinkingSteps" array showing your clinical reasoning progress before generating the final reply.
`;

    // Map the incoming payload to the message history
    const geminiMessages = messages.map(msg => ({
      role: msg.sender === "patient" ? "user" : "model",
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiMessages as any,
      config: {
        systemInstruction: systemInstructionPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The warm, empathetic yet objective prenatal advice text. Use simple markdown (bold text, bullets) where needed. Never use sales talk or emojis." },
            thinkingSteps: {
              type: Type.ARRAY,
              description: "The mental clinical reasoning process (e.g. ['Validating patient allergies...', 'Checking safety thresholds...', 'Retrieving guidance Section 3.2.1...']) to show behind-the-scenes reasoning (Trust Accordion slide 16)",
              items: { type: Type.STRING }
            },
            citations: {
              type: Type.ARRAY,
              description: "Any relevant guideline page references that grounded this specific piece of advice.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  claim: { type: Type.STRING, description: "The advice fragment that was grounded." },
                  source: { type: Type.STRING, description: "Name of document e.g. 'RANZCOG Chapter 9'" },
                  page: { type: Type.STRING, description: "The exact page reference." },
                  exactExcerpts: { type: Type.STRING, description: "Verbatim excerpt of guidelines text referenced." }
                },
                required: ["id", "claim", "source", "page", "exactExcerpts"]
              }
            }
          },
          required: ["text", "thinkingSteps"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Express Chat API Error:", error);
    res.status(500).json({ error: "Advisory Chat failed: " + error.message });
  }
});

// Serve frontend assets in production vs mount Vite dev-server in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite dev server of index.html
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving pre-compiled static production files from dist/.");
  }

  // Bind to host 0.0.0.0 is MANDATORY for Cloud Run container configurations
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pregnancy Nutrition Advisor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
