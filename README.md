# AI News Archive Search Assistant

A React + Vite GenAI/RAG prototype for a Telugu news/media publication. Users can ask natural-language questions, retrieve relevant archived news articles from local data, and generate a Gemini-powered answer grounded in the retrieved article context.

## Features

- Polished Perplexity-style GenAI search interface
- Natural-language search input with example prompts
- Local archive retrieval with 25 sample Telugu-region news articles
- Semantic-style retrieval using keyword, title, tag, category, and location matching
- Top 3 to 5 ranked article results with relevance scores
- Gemini AI integration using retrieved archive context
- Source citation chips linked to article details
- Search analytics for article count, relevant matches, and response time
- Simulated answer confidence score
- Recent searches, dark mode, keyword-highlighted tags, and article details modal
- Newsroom dashboard stats for archive size, categories, Gemini status, and retrieval mode
- Professional loading state while retrieval and Gemini generation run
- Category filters derived from article data
- Responsive design for desktop and mobile
- No backend required

## Tech Stack

- React.js
- Vite
- JavaScript
- CSS
- Local JavaScript data file
- Gemini API through `@google/generative-ai`
- Vite environment variables

## RAG Workflow

This prototype demonstrates a Retrieval-Augmented Generation workflow:

1. User Query: The user asks a question such as "Find articles about Telangana elections".
2. Retrieve Relevant Articles: The app scores local articles using keyword and tag matching.
3. Context Injection: The top retrieved articles are formatted as grounded context.
4. Gemini Generation: The context and user query are sent to Gemini when `VITE_GEMINI_API_KEY` is configured.
5. Grounded Answer: The app displays the generated answer, confidence score, source citations, and article cards.

If no Gemini key is configured, the app still works with a local demo fallback answer so the prototype can be reviewed without external setup.

## Gemini Setup

Create a `.env` file in the project root:

```bash
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-2.5-flash
```

Restart the dev server after adding the key.

Note: this is a frontend-only internship prototype. In production, Gemini requests should be routed through a backend so API keys are not exposed in browser code.

## How to Run Locally

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal, usually:

```bash
http://localhost:5173
```

## Build for Production

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Deployment

This is a static Vite app and can be deployed to Vercel, Netlify, GitHub Pages, or any static hosting provider.

For Vercel or Netlify:

- Build command: `npm run build`
- Publish directory: `dist`

## Future Improvements

- Replace keyword scoring with vector embeddings and semantic search
- Add real sentence-transformer embeddings
- Add a vector database for scalable archive retrieval
- Add a backend search API and database-backed article archive
- Support Telugu-language queries and transliteration
- Add Telugu NLP support for stemming, entity extraction, and mixed Telugu-English search
- Connect to a real CMS or newsroom archive
- Add an admin upload system for new articles
- Add user authentication for newsroom staff
- Add date range, location, and tag filters
- Show citations and source snippets in the generated answer
