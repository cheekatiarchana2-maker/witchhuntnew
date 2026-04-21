const Groq = require('groq-sdk');
const { validateMcqs, buildDefaultMcQs } = require('./mcqUtils');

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
            content: `Generate exactly ${count} multiple choice questions on the topic "${topic}".
            
Requirements:
- Each topic must contain exactly ${count} questions
- All ${count} questions must be unique (no repetition)
- Every question must be strictly related to the selected topic
- Each question must have exactly 4 well-framed, meaningful options
- Only one correct answer, and the other 3 must be realistic distractors (not obviously wrong)
- Avoid placeholder or generic text like "correct definition" or "option A"
- Ensure the language is clear, exam-level, and tests understanding
- Use answer choices that teach the difference between closely related ideas

Example for topic "Input/Output":
Question: "Which statement best describes input in a program?"
Options: ["Input means taking data from the user", "Output means taking data from the user", "Output and Input are useful to interact with the user", "Input means saving data to a file"]
CorrectAnswer: "Input means taking data from the user"
Explanation: "Input is how a program receives data from the user, while output sends information back."

Format: Return ONLY valid JSON array with this exact structure:
[{"question":"Q1?","options":["Answer text A","Answer text B","Answer text C","Answer text D"],"correctAnswer":"Answer text A","explanation":"why this answer is correct"}]
Each option must be distinct and relevant to the topic. Set correctAnswer to the exact answer text from one of the options.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = completion.choices[0].message.content;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const mcqs = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      if (!validateMcqs(mcqs, topic, count)) {
        console.warn(`MCQ validation failed for topic ${topic}. Using fallback questions.`);
        return buildDefaultMcQs(topic, count);
      }
      return mcqs;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return buildDefaultMcQs(topic, count);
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
            content: `Create clear, exam-ready revision notes for "${topic}".
- Use short sections and bullet points.
- Explain the main concept, important terms, and common examples.
- Include one practical exam-style example or rule.
- Make the notes easy to read and memorize for the exam.`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 1500,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return `📝 Revision Notes for ${topic}\n• ${topic} is an important concept to understand for exams.\n• Focus on definitions, examples, and application.\n• Practice with one example question.\n• Review core terms and typical use cases.`;
    }
  }

  async summarizeNotes(topic, notesText) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: `You are an exam coach. The student uploaded notes on "${topic}" below.
Summarize these notes into an exam-ready review.
- Start with a clear definition of ${topic}.
- Highlight 3 to 5 key points.
- Correct unclear or incomplete parts.
- Add a concise example or exam tip.
- Keep the output structured, easy to read, and useful for final revision.

Student notes:\n${notesText}`,
          },
        ],
        model: 'mixtral-8x7b-32768',
        temperature: 0.7,
        max_tokens: 1500,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Groq Error:', error.message);
      return `📝 Summary for ${topic}:\n• Reviewed the provided notes and created a concise exam-ready revision summary.\n• Focus on main ideas, examples, and important terminology.`;
    }
  }

  generateMockMCQs(topic, count) {
    return buildDefaultMcQs(topic, count);
  }
}

module.exports = new GroqService();