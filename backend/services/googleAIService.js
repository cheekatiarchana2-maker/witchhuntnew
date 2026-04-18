const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

class GoogleAIService {
  async generateMCQs(topic, count = 5) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Generate ${count} multiple choice questions on the topic "${topic}". 
      Format: Return ONLY valid JSON array with this structure:
      [{"question":"Q1?","options":["A","B","C","D"],"correctAnswer":"A","explanation":"why A is correct"}]`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const content = response.text();

      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const mcqs = jsonMatch ? JSON.parse(jsonMatch[0]) : this.generateMockMCQs(topic, count);
      return mcqs;
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return this.generateMockMCQs(topic, count);
    }
  }

  async generateExplanation(topic, difficulty = 'simple') {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Explain the topic "${topic}" in ${difficulty} language using analogies and examples.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return `Explanation for ${topic}: This is a fundamental concept in the subject matter.`;
    }
  }

  async generateRevisionNotes(topic) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

      const prompt = `Create concise bullet-point revision notes for "${topic}". Include key formulas and important points.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Google AI Error:', error.message);
      return `📝 Revision Notes for ${topic}\n• Key Concept 1\n• Key Concept 2\n• Important Formula`;
    }
  }

  generateMockMCQs(topic, count) {
    const mcqs = [];
    for (let i = 0; i < count; i++) {
      mcqs.push({
        question: `What is the definition of ${topic} (Question ${i + 1})?`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: 'Option A',
        explanation: 'Option A is the correct definition.',
      });
    }
    return mcqs;
  }
}

module.exports = new GoogleAIService();