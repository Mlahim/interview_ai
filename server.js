import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

// Retry helper with exponential backoff for rate limits
async function callWithRetry(fn, maxRetries = 3, baseDelay = 10000) {
    for (let i = 0; i <= maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (error.status === 429 && i < maxRetries) {
                // Try to read the suggested delay from Gemini's error
                let delay = baseDelay * Math.pow(2, i);
                if (error.errorDetails) {
                    const retryInfo = error.errorDetails.find(d => d.retryDelay);
                    if (retryInfo) {
                        const suggested = parseInt(retryInfo.retryDelay);
                        if (!isNaN(suggested)) delay = Math.max(delay, suggested * 1000);
                    }
                }
                console.log(`Rate limited. Retrying in ${delay / 1000}s... (attempt ${i + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
}

// Generate interview questions
app.post('/api/generate', async (req, res) => {
    try {
        const { position, role, format, quantity, difficulty } = req.body;

        const prompt = format === 'mcq'
            ? `You are an expert interview coach. Generate exactly ${quantity} multiple-choice interview questions for a "${position}" position applying for the role of "${role}". Difficulty level: ${difficulty}.

Each question must have exactly 4 options (A, B, C, D) with only one correct answer.

IMPORTANT: Return ONLY a valid JSON array, no markdown, no code fences, no extra text. Each element must follow this exact structure:
[
  {
    "id": 1,
    "question": "What is ...?",
    "options": {
      "A": "Option A text",
      "B": "Option B text",
      "C": "Option C text",
      "D": "Option D text"
    },
    "correctAnswer": "A"
  }
]

Make the questions relevant to real-world ${position} interviews. Vary the topics across different areas of expertise for the role.`
            : `You are an expert interview coach. Generate exactly ${quantity} descriptive/open-ended interview questions for a "${position}" position applying for the role of "${role}". Difficulty level: ${difficulty}.

IMPORTANT: Return ONLY a valid JSON array, no markdown, no code fences, no extra text. Each element must follow this exact structure:
[
  {
    "id": 1,
    "question": "Describe your experience with ..."
  }
]

Make the questions thought-provoking and relevant to real-world ${position} interviews. Vary the topics across different areas of expertise for the role.`;

        const result = await callWithRetry(() => model.generateContent(prompt));
        const response = result.response;
        const text = response.text().trim();

        // Parse the JSON from the response
        let questions;
        try {
            // Try to extract JSON if wrapped in code fences
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                questions = JSON.parse(jsonMatch[0]);
            } else {
                questions = JSON.parse(text);
            }
        } catch (parseError) {
            console.error('Parse error:', parseError);
            console.error('Raw text:', text);
            return res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
        }

        res.json({ questions });
    } catch (error) {
        console.error('Generation error:', error);
        const msg = error.status === 429
            ? 'API rate limit reached. Please wait about 30 seconds and try again.'
            : 'Failed to generate questions. Please try again.';
        res.status(500).json({ error: msg });
    }
});

// Evaluate answers
app.post('/api/evaluate', async (req, res) => {
    try {
        const { questions, answers, format } = req.body;

        let prompt;
        if (format === 'mcq') {
            const qaData = questions.map((q, i) => ({
                id: q.id,
                question: q.question,
                options: q.options,
                correctAnswer: q.correctAnswer,
                userAnswer: answers[q.id] || 'Not answered'
            }));

            prompt = `You are an expert interview evaluator. Evaluate the following MCQ answers.

Here is the data:
${JSON.stringify(qaData, null, 2)}

For each question, determine if the user's answer matches the correct answer. If wrong, provide a brief, helpful explanation of why the correct answer is right (2-3 sentences max).

IMPORTANT: Return ONLY a valid JSON array, no markdown, no code fences, no extra text. Each element must follow this exact structure:
[
  {
    "id": 1,
    "isCorrect": true,
    "userAnswer": "A",
    "correctAnswer": "A",
    "explanation": "Explanation if wrong, or empty string if correct"
  }
]`;
        } else {
            const qaData = questions.map((q, i) => ({
                id: q.id,
                question: q.question,
                userAnswer: answers[q.id] || 'Not answered'
            }));

            prompt = `You are an expert interview evaluator. Evaluate the following descriptive interview answers.

Here is the data:
${JSON.stringify(qaData, null, 2)}

For each answer, rate it on a scale of 1-10 and provide brief feedback (2-3 sentences). Consider completeness, accuracy, and communication clarity.

IMPORTANT: Return ONLY a valid JSON array, no markdown, no code fences, no extra text. Each element must follow this exact structure:
[
  {
    "id": 1,
    "score": 8,
    "maxScore": 10,
    "feedback": "Your answer was comprehensive..."
  }
]`;
        }

        const result = await callWithRetry(() => model.generateContent(prompt));
        const response = result.response;
        const text = response.text().trim();

        let evaluation;
        try {
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                evaluation = JSON.parse(jsonMatch[0]);
            } else {
                evaluation = JSON.parse(text);
            }
        } catch (parseError) {
            console.error('Parse error:', parseError);
            console.error('Raw text:', text);
            return res.status(500).json({ error: 'Failed to parse evaluation. Please try again.' });
        }

        res.json({ evaluation, format });
    } catch (error) {
        console.error('Evaluation error:', error);
        const msg = error.status === 429
            ? 'API rate limit reached. Please wait about 30 seconds and try again.'
            : 'Failed to evaluate answers. Please try again.';
        res.status(500).json({ error: msg });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
