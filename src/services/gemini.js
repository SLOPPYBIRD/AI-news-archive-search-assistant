import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash'

function buildPrompt(query, articles) {
  const context = articles
    .map(
      (article, index) => `${index + 1}. ${article.title}
Date: ${article.date}
Category: ${article.category}
Location: ${article.location}
Summary: ${article.summary}
Content: ${article.content}`,
    )
    .join('\n\n')

  return `You are a GenAI news archive assistant for a Telugu news publication.
Answer the user's question using only the retrieved article context.
Write a concise professional answer in 3 to 5 sentences.
Do not invent facts outside the context.

User question: ${query}

Retrieved articles:
${context}`
}

export function hasGeminiKey() {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'replace_with_your_gemini_api_key')
}

export async function generateGeminiAnswer(query, articles) {
  if (!hasGeminiKey()) {
    throw new Error('Missing VITE_GEMINI_API_KEY')
  }

  const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 260,
    },
  })

  const result = await model.generateContent(buildPrompt(query, articles))
  const text = result.response.text().trim()

  if (!text) {
    throw new Error('Gemini returned an empty answer')
  }

  return text
}
