
import { GoogleGenAI, Type } from "@google/genai";
import { CustomizationOptions } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCharacterInfo = async (options: CustomizationOptions) => {
  const accessoryText = options.accessory === 'Nenhum' ? 'no accessories' : `a ${options.accessory}`;
  const colorsText = options.clothingColors.join(', ');
  
  const prompt = `Generate a character profile for an American underworld dealer. 
    Gender: ${options.gender}. 
    Hair: ${options.hairStyle} in ${options.hairColor} color.
    Clothing: ${options.clothing} using the following color palette: ${colorsText}.
    Accessory: ${accessoryText}.
    The style is "Chibi" (cute, massive head, tiny body).`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          alias: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        required: ["name", "alias", "description"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateCharacterImage = async (details: { name: string; alias: string; description: string }, options: CustomizationOptions) => {
  const accessoryPart = options.accessory === 'Nenhum' ? 'NO ACCESSORIES' : `wearing ${options.accessory}`;
  const colorsPart = options.clothingColors.length > 0 ? `Color palette for clothing: ${options.clothingColors.join(', ')}.` : '';

  const visualPrompt = `
    PIXEL ART SPRITE SHEET - STATIC 4-DIRECTION PATTERN.
    FORMAT: A precise 4-row by 1-column grid (4 frames total).
    STYLE: 16-bit pixel art, high-quality Chibi aesthetic matching the reference style (massive rounded head, tiny body, thick black outlines).
    CHARACTER DESIGN:
    - Head: Massive, perfectly circular/rounded head (70% height).
    - Body: Very small, stubby torso and tiny limbs.
    - Face: Eyes are small black vertical dots. No nose or mouth.
    - Outline: Thick, clear black pixel outline.
    - Subject: An American urban drug dealer (${options.gender}).
    - Features: ${options.hairStyle} (${options.hairColor}), wearing ${options.clothing}.
    - ${colorsPart}
    - ${accessoryPart}.

    GRID LAYOUT (STRICT 1x4 PATTERN):
    - Row 1 (Top): FRONT VIEW (Facing Down/Forward)
    - Row 2: BACK VIEW (Facing Up)
    - Row 3: LEFT SIDE VIEW
    - Row 4 (Bottom): RIGHT SIDE VIEW

    Each frame must be a single static pose (Idle/Standing) for that direction.
    Isolated on a solid flat neutral light gray background (#E5E7EB).
    CRISP PIXELS, NO BLUR, NO TEXT, PERFECTLY ALIGNED 4-FRAME VERTICAL STRIP.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: visualPrompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("Failed to generate character frames");
};
