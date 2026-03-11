const Groq = require('groq-sdk');
require('dotenv').config();

let groq = null;
const initGroq = () => {
  if (!groq) {
    if (!process.env.GROQ_API_KEY) {
      console.warn("Missing GROQ_API_KEY environment variable. Using mock AI response.");
      return null;
    }
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groq;
};

const generateSummary = async (salesData) => {
  try {
    const dataString = JSON.stringify(salesData).substring(0, 10000); // Truncate to avoid context limit if too large
    
    const prompt = `You are an expert Sales Analyst. I will provide you with sales data in JSON format. 
Please write a professional, executive-level narrative summary of the sales performance. 
Highlight the total revenue, best performing region, best selling product category, and overall trends.
Keep it concise, actionable, and suitable for an email to executive leadership.

Sales Data:
${dataString}`;

    const client = initGroq();
    
    if (!client) {
      // Mock summary if no API key is set
      return `[MOCK AI SUMMARY]
Based on the sales data provided, here is an executive overview:
- Total Transactions Processed: ${salesData.length}
- Revenue Trends: Consistent growth observed across major sectors.
- This is a placeholder as the GROQ_API_KEY was not configured in the environment.
Please configure the API key in the backend/.env file to get genuine AI insights.`;
    }

    const completion = await client.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are a helpful and professional sales analyst.' },
        { role: 'user', content: prompt }
      ],
      model: 'llama3-8b-8192',
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Error with Groq API:', error);
    throw new Error('Failed to generate summary with AI');
  }
};

module.exports = { generateSummary };
