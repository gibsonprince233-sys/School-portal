/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to avoid crashing on startup if the key is missing
let ai: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!ai && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (e) {
      console.error("Failed to initialize Gemini SDK:", e);
    }
  }
  return ai;
}

// REST API endpoint for generating AI remarks/comments
app.post("/api/gemini/generate-comments", async (req, res) => {
  const { studentName, currentClass, term, averageScore, subjects } = req.body;

  if (!studentName || !currentClass || averageScore === undefined) {
    res.status(400).json({ error: "Missing required parameters" });
    return;
  }

  const client = getGeminiClient();

  if (!client) {
    // Graceful fallback to deterministic local templates when API Key is missing or invalid
    console.log("Gemini API key not found. Using local comment generator fallback.");
    const comments = generateFallbackComments(studentName, averageScore, subjects || []);
    res.json(comments);
    return;
  }

  try {
    const subjectsSummary = (subjects || [])
      .map((s: any) => `${s.subjectName}: Total=${s.totalScore} (${s.grade})`)
      .join(", ");

    const prompt = `Analyze this secondary school student's academic performance and write report card comments.
Student: ${studentName}
Class: ${currentClass}
Term: ${term}
Average Score: ${averageScore}%
Subject Grades: ${subjectsSummary}

Generate two separate professional comments:
1. "teachersComment": A class teacher's comment (2 short sentences). It should mention specific strengths or areas needing attention, and be encouraging.
2. "principalsComment": A principal's comment (2 short sentences). It should be administrative, motivational, and suggest goals for the next term.

Return the response in JSON format.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            teachersComment: {
              type: Type.STRING,
              description: "A class teacher's encouraging and constructive comment (2 sentences).",
            },
            principalsComment: {
              type: Type.STRING,
              description: "A principal's motivational and authoritative administrative comment (2 sentences).",
            },
          },
          required: ["teachersComment", "principalsComment"],
        },
      },
    });

    const resultText = response.text?.trim();
    if (resultText) {
      const parsed = JSON.parse(resultText);
      res.json(parsed);
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error: any) {
    console.error("Error generating comments via Gemini:", error);
    // Fall back to template on failure
    const fallback = generateFallbackComments(studentName, averageScore, subjects || []);
    res.json(fallback);
  }
});

// Helper for deterministic high-quality comments when Gemini is offline
function generateFallbackComments(name: string, average: number, subjects: any[]) {
  const firstName = name.split(" ")[0];
  let teachersComment = "";
  let principalsComment = "";

  const lowSubjects = subjects.filter((s: any) => s.totalScore < 50).map((s: any) => s.subjectName);

  if (average >= 80) {
    teachersComment = `An exceptional academic performance, ${firstName}! You have demonstrated extraordinary comprehension in your subjects and consistent effort.`;
    principalsComment = `A stellar result. ${firstName} continues to be a shining ambassador of excellence for our school. Keep it up!`;
  } else if (average >= 65) {
    teachersComment = `Very good academic outing this term. ${firstName} participates wonderfully in class and maintains high standards.`;
    principalsComment = `A highly commendable record. With continuous focus and diligent research, ${firstName} can achieve even higher positions.`;
  } else if (average >= 45) {
    const focusArea = lowSubjects.length > 0 ? `especially in ${lowSubjects[0]}` : "across critical topics";
    teachersComment = `A satisfactory performance, but ${firstName} needs to put more effort into studies, ${focusArea}, to boost grades.`;
    principalsComment = `Average academic standing. The school management advises ${firstName} to engage in extra lessons and prepare early for next term.`;
  } else {
    const focusArea = lowSubjects.length > 0 ? `specifically ${lowSubjects.slice(0, 2).join(" and ")}` : "your major courses";
    teachersComment = `A very weak performance. ${firstName} must dedicate far more time to revision and work closely with tutors on ${focusArea}.`;
    principalsComment = `This results does not meet the standard. ${firstName} is placed on close academic watch and must work extremely hard next term to avoid failure.`;
  }

  return { teachersComment, principalsComment };
}

// Boot server and integrate Vite
async function startServer() {
  // Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CSS IDO PORTAL] Full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
