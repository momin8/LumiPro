import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeScene = async (base64Image: string): Promise<AIAnalysisResult> => {
  try {
    // Clean base64 string if it contains headers
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64
            }
          },
          {
            text: "You are a professional lighting director for a camera app. Analyze this webcam frame. Suggest the best screen fill-light brightness (0-100) and color temperature (2000 warm to 8000 cool) to make the subject look their best. Also provide a 1 sentence critique. Return JSON."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestion: { type: Type.STRING },
            optimizedSettings: {
              type: Type.OBJECT,
              properties: {
                brightness: { type: Type.INTEGER },
                colorTemp: { type: Type.INTEGER }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIAnalysisResult;
    }
    throw new Error("No response from AI");

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback if AI fails
    return {
      suggestion: "AI Analysis failed. Using balanced defaults.",
      optimizedSettings: {
        brightness: 70,
        colorTemp: 4500
      }
    };
  }
};