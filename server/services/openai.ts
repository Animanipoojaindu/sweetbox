import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface SweetRecommendation {
  sweetId: string;
  reason: string;
  quantity: number;
  unit: 'piece' | 'weight';
}

export interface AIRecommendationRequest {
  boxCapacity: number;
  boxSections: number;
  currentWeight: number;
  selectedSweets: Array<{
    id: string;
    name: string;
    category: string;
  }>;
  availableSweets: Array<{
    id: string;
    name: string;
    category: string;
    pricePerWeight: number;
    pricePerPiece: number;
    weightPerPiece: number;
  }>;
}

export async function generateSweetRecommendations(
  request: AIRecommendationRequest
): Promise<SweetRecommendation[]> {
  try {
    const prompt = `
      You are an AI assistant for a premium Indian sweet shop. Based on the following information, recommend 3-4 sweets that would complement the current selection and fit within the box capacity.

      Box Details:
      - Capacity: ${request.boxCapacity}g
      - Sections: ${request.boxSections}
      - Current Weight: ${request.currentWeight}g
      - Remaining Capacity: ${request.boxCapacity - request.currentWeight}g

      Current Selection: ${request.selectedSweets.map(s => `${s.name} (${s.category})`).join(', ') || 'None'}

      Available Sweets: ${JSON.stringify(request.availableSweets, null, 2)}

      Please recommend sweets that:
      1. Complement the existing selection with different flavors/textures
      2. Fit within the remaining capacity
      3. Provide good variety across categories
      4. Consider traditional pairing preferences

      Respond with JSON in this format:
      {
        "recommendations": [
          {
            "sweetId": "sweet-id",
            "reason": "brief reason for recommendation",
            "quantity": 2,
            "unit": "piece" or "weight"
          }
        ]
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert in Indian sweets and gift box curation. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"recommendations": []}');
    return result.recommendations || [];
  } catch (error) {
    console.error("Error generating sweet recommendations:", error);
    return [];
  }
}

export interface ProductDescriptionRequest {
  boxName: string;
  boxCapacity: number;
  boxSections: number;
  selectedSweets: Array<{
    name: string;
    quantity: number;
    unit: 'piece' | 'weight';
    category: string;
    description: string;
  }>;
  totalWeight: number;
  totalPrice: number;
}

export async function generateProductDescription(
  request: ProductDescriptionRequest
): Promise<string> {
  try {
    const sweetsList = request.selectedSweets
      .map(s => `${s.name} (${s.quantity} ${s.unit === 'piece' ? 'pieces' : 'x100g'})`)
      .join(', ');

    const categories = Array.from(new Set(request.selectedSweets.map(s => s.category)));

    const prompt = `
      Create an engaging, professional product description for a custom Indian sweet box with these details:

      Box: ${request.boxName}
      Capacity: ${request.boxCapacity}g (${request.boxSections} sections)
      Total Weight: ${request.totalWeight}g
      Total Price: ₹${request.totalPrice}

      Selected Sweets: ${sweetsList}
      Categories Included: ${categories.join(', ')}

      Write a compelling 2-3 paragraph product description that:
      1. Highlights the premium nature and customization
      2. Mentions the variety of flavors and textures
      3. Emphasizes quality and traditional craftsmanship
      4. Suitable for gifting or personal enjoyment
      5. Professional tone but warm and inviting

      Respond with JSON in this format:
      {
        "description": "your generated description here"
      }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional copywriter specializing in gourmet food products and gift descriptions."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"description": ""}');
    return result.description || "A carefully curated selection of premium Indian sweets.";
  } catch (error) {
    console.error("Error generating product description:", error);
    return "A carefully curated selection of premium Indian sweets, thoughtfully arranged in an elegant gift box.";
  }
}
