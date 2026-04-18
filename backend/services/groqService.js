const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

class GroqService {
  async generateMCQs(topic, count = 5) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: `Generate ${count} multiple choice questions on the topic "${topic}". 
            Format: Return ONLY valid JSON array with this exact structure:
            [{"question":"Q1?","options":["A","B","C","D"],"correctAnswer":"A","explanation":"why A is correct"}]`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = completion.choices[0].message.content;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const mcqs = jsonMatch ? JSON.parse(jsonMatch[0]) : this.generateMockMCQs(topic, count);
      return mcqs;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return this.generateMockMCQs(topic, count);
    }
  }

  async generateExplanation(topic, difficulty = 'simple') {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: `Explain the topic "${topic}" in ${difficulty} language using analogies and real-world examples.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.8,
        max_tokens: 1000,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return `Explanation for ${topic}: This is a fundamental concept in the subject matter.`;
    }
  }

  async generateRevisionNotes(topic) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: `Create concise bullet-point revision notes for "${topic}". Include key formulas, definitions, and important points.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 1500,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Groq Error:', error.message);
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

module.exports = new GroqService();