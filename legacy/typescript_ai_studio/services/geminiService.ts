

import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedMenuData, MenuRequest } from "../types";

const getSchema = (restaurantName: string) => ({
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A creative title for the menu based on cuisine and star rating" },
    tagline: { type: Type.STRING, description: `A short welcoming tagline or slogan specifically tailored for the hotel/restaurant named "${restaurantName}". It should align with the brand identity.` },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Section title e.g. Starters, Mains" },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Name of the dish" },
                description: { type: Type.STRING, description: "Appetizing description of ingredients and taste" },
                price: { type: Type.STRING, description: "Price range in Saudi Riyal e.g., '45-55'" },
                calories: { type: Type.STRING, description: "Calorie count e.g. '350 kcal'" },
                tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Dietary tags and Allergens like 'Contains Nuts', 'Dairy', 'Gluten-Free', 'Spicy'" },
                visual_description: { type: Type.STRING, description: "A short, vivid visual description of the dish for an AI image generator (e.g., 'A vibrant plate of pasta with basil on top, professional food photography, 4k')." },
              },
              required: ["name", "description", "price", "calories", "tags", "visual_description"],
            },
          },
        },
        required: ["title", "items"],
      },
    },
  },
  required: ["title", "tagline", "sections"],
});

export const generateMenuContent = async (request: MenuRequest, restaurantName: string): Promise<GeneratedMenuData> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Filter only selected categories and format them
  const selectedCategories = Object.entries(request.categories)
    .filter(([_, val]) => val.selected)
    .map(([key, val]) => `${key}: ${val.count} items`)
    .join('\n    - ');

  const prompt = `
    You are a world-class executive chef and menu designer for "${restaurantName}", a ${request.starRating}-Star establishment in ${request.region}, Saudi Arabia.
    Create a menu with the following specifications:
    
    - Cuisines: ${request.cuisines.join(', ')}
    - Star Rating: ${request.starRating} Stars (affects complexity, ingredients, and pricing)
    - Region Context: ${request.region} (Include local flavors/influences if Middle Eastern/Saudi cuisine is selected or appropriate)
    - Language: ${request.language === 'ar' ? 'Arabic' : 'English'}
    - Price Currency: Saudi Riyal (SAR). 
    
    CRITICAL PRICING INSTRUCTION: 
    Generate a PRICE RANGE for each item (e.g., "45-55" or "120-140") based on the ${request.starRating}-Star rating and the ${request.region} economic context. The user will refine this later. Do NOT add the currency symbol in the string, just the numbers.

    CRITICAL HEALTH INFO:
    You MUST provide accurate calorie counts and list common ALLERGENS in the 'tags' field (e.g., "Dairy", "Nuts", "Gluten", "Shellfish") for every single dish.

    Please generate the following sections with exact dish counts:
    - ${selectedCategories}

    Ensure dish names and descriptions are extremely appetizing and match the ${request.starRating}-star vibe.
    For 5-star menus, use sophisticated culinary terminology.
    For 1-2 star menus, keep it simple and accessible.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getSchema(restaurantName),
        systemInstruction: "You are a specialized menu generator for the Saudi Arabian hospitality sector.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    
    const rawData = JSON.parse(text);
    
    // Map raw data to match our internal Typescript interfaces
    const sections = rawData.sections.map((sec: any) => ({
      ...sec,
      items: sec.items.map((item: any) => ({
        ...item,
        visualDescription: item.visual_description || `A delicious ${item.name}, professional food photography`,
      }))
    }));

    return { ...rawData, sections };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate menu. Please try again.");
  }
};

export const generateDishImage = async (dishName: string, visualDescription: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    // Updated prompt for consistent white background and tableware
    const prompt = `Professional food photography of ${dishName} served on a pristine white plate, isolated on a pure white background. The style should be consistent commercial food photography with bright, neutral studio lighting. Use standard white ceramic tableware and silver cutlery. Ensure the dish is the clear focal point, appetizing, and sharp. ${visualDescription}. High resolution, photorealistic, 8k, restaurant menu quality.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
    });
    
    let base64String = "";
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64String = part.inlineData.data;
        break; // Found the image
      }
    }

    if (!base64String) {
       throw new Error("No image data generated.");
    }

    return `data:image/png;base64,${base64String}`;

  } catch (error) {
    console.error("Image Generation Error:", error);
    throw new Error("Failed to generate image.");
  }
};
