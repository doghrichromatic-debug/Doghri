import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. It should be injected by the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Sends an image to Gemini to be converted to black and white line art.
 */
export const convertToBlackAndWhite = async (
  base64Data: string,
  mimeType: string,
  customInstruction?: string
): Promise<string> => {
  const ai = getAiClient();
  const model = 'gemini-2.5-flash-image';

  // Clean the base64 string if it contains the header
  const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");

  const prompt = customInstruction || 
    "Convert this image into a strict high-contrast black and white line art style. " +
    "Remove all paper texture, shadows, and background noise. " +
    "The background should be pure white (#FFFFFF) and the strokes pure black (#000000). " +
    "Preserve the details of the calligraphy or sketch.";

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract the image from the response
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};