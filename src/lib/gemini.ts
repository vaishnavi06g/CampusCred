import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getCourseRecommendations(skills: string[], achievements: string[]) {
  if (!process.env.GEMINI_API_KEY) {
    return { error: "Gemini API key not configured" };
  }

  const prompt = `Based on the following skills: ${skills.join(', ')} and achievements: ${achievements.join(', ')}, suggest 3 personalized online courses or learning paths for a college student. Provide the response in JSON format with fields: title, platform, description, and reason.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              platform: { type: Type.STRING },
              description: { type: Type.STRING },
              reason: { type: Type.STRING }
            },
            required: ["title", "platform", "description", "reason"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
}
