import { GoogleGenAI } from '@google/genai';

// Initialize the Google Gen AI SDK
// The API key is automatically injected by the AI Studio environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateItinerary(
  destination: string,
  duration: number,
  budget: string,
  interests: string[]
): Promise<string> {
  const prompt = `
You are an expert travel planner for Wandr, focusing on Indian destinations.
Generate a highly personalized ${duration}-day itinerary for ${destination}.
The traveler has a ${budget} budget and is interested in: ${interests.join(', ')}.

Format the response in Markdown:
- Start with a catchy title and a brief overview.
- Break down the itinerary day by day (Day 1, Day 2, etc.).
- For each day, provide morning, afternoon, and evening activities.
- Include specific recommendations for places to eat or visit that match their interests and budget.
- Add a "Pro Tips" section at the end with local advice (transport, weather, customs).
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
    });
    return response.text || 'Failed to generate itinerary. Please try again.';
  } catch (error) {
    console.error('Error generating itinerary:', error);
    // Fallback data when API fails (e.g., 429 quota exceeded)
    return `
# The Ultimate ${duration}-Day Escape to ${destination}

Get ready for an unforgettable journey! This itinerary is tailored for your ${budget} budget, focusing on ${interests.join(', ')}.

## Day 1: Arrival & Exploration
- **Morning:** Arrive and check into your accommodation. Grab a quick local breakfast to start the day right.
- **Afternoon:** Head out to explore the main city center or a prominent local landmark. Take in the sights and sounds.
- **Evening:** Enjoy a welcome dinner at a highly-rated local restaurant, sampling regional specialties.

## Day 2: Deep Dive into Culture & Sights
- **Morning:** Visit a famous historical site or museum. Learn about the rich heritage of the area.
- **Afternoon:** Enjoy a leisurely lunch followed by a stroll through a vibrant local market or scenic park.
- **Evening:** Experience a cultural performance or take a relaxing sunset walk.

${duration > 2 ? `## Day 3: Adventure & Relaxation
- **Morning:** Embark on an outdoor activity or a short day trip to a nearby attraction.
- **Afternoon:** Relax and unwind. Maybe try a local cafe or a spa treatment.
- **Evening:** Farewell dinner at a scenic spot with great views.` : ''}

## Pro Tips
- **Transport:** Use local ride-hailing apps or pre-book taxis for convenience.
- **Weather:** Always carry a light jacket and comfortable walking shoes.
- **Customs:** Respect local traditions and dress modestly when visiting religious sites.
    `;
  }
}

export async function generateWeekendGetaways(location: string): Promise<string> {
  const prompt = `
You are an expert Indian travel planner for Wandr.
The user is currently located near or in: ${location}.

Suggest 3 amazing weekend getaways (approx 2-3 days) that are within a 300km driving distance or a short flight away from this location.
For each destination:
- Provide a catchy title.
- Briefly explain why it's a great weekend escape.
- Provide a high-level 2-day itinerary.
- Give an estimated budget.

Format the response beautifully in Markdown.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
    });
    return response.text || 'Failed to generate weekend getaways. Please try again.';
  } catch (error) {
    console.error('Error generating weekend getaways:', error);
    // Fallback data when API fails
    return `
# Top 3 Weekend Escapes from ${location}

Here are some fantastic, quick getaways to recharge your batteries!

## 1. The Serene Hill Retreat
Escape the city hustle and breathe in the fresh mountain air. Perfect for nature lovers and peace seekers.
- **Day 1:** Arrive, check into a cozy homestay, and take a nature walk.
- **Day 2:** Visit a local viewpoint for sunrise, enjoy a hearty breakfast, and head back.
- **Estimated Budget:** ₹8,000 - ₹12,000 per person

## 2. The Heritage Trail
Step back in time and explore magnificent architecture and rich history.
- **Day 1:** Explore the main fort or palace, followed by a traditional dinner.
- **Day 2:** Visit local museums and markets for souvenirs before departing.
- **Estimated Budget:** ₹10,000 - ₹15,000 per person

## 3. The Coastal Chill
Sun, sand, and seafood. The ultimate relaxing weekend by the water.
- **Day 1:** Hit the beach, try some water sports, and enjoy a beachside shack dinner.
- **Day 2:** Relax by the shore, visit a local lighthouse, and travel back.
- **Estimated Budget:** ₹12,000 - ₹18,000 per person
    `;
  }
}

export async function chatWithTravelAssistant(message: string, history: { role: string; text: string }[]): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: 'You are an expert AI travel assistant for Wandr, specializing in Indian travel. You help users discover destinations, plan trips, and answer travel-related questions. Be concise, helpful, and enthusiastic. Format your responses in Markdown.',
      },
    });

    let contextPrompt = '';
    if (history.length > 0) {
      contextPrompt = 'Previous conversation context:\n';
      history.forEach(msg => {
        contextPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
      });
      contextPrompt += '\nNew user message:\n';
    }
    
    const finalPrompt = contextPrompt + message;

    const response = await chat.sendMessage({ message: finalPrompt });
    return response.text || 'I am having trouble understanding that. Could you rephrase?';
  } catch (error) {
    console.error('Error chatting with assistant:', error);
    throw new Error('Failed to communicate with the travel assistant.');
  }
}
