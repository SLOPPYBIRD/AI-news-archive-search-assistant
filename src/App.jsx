import { useEffect, useMemo, useState } from 'react'
import './App.css'
import AnswerBox from './components/AnswerBox'
import CategoryFilter from './components/CategoryFilter'
import ResultCard from './components/ResultCard'
import SearchBox from './components/SearchBox'
import { newsArticles } from './data/newsArticles'
import { generateGeminiAnswer, hasGeminiKey } from './services/gemini'

const noResultSuggestions = [
  'Telangana elections',
  'Government schemes',
  'AI and technology',
  'Education news',
  'Health updates',
]

const STOP_WORDS = new Set([
  'a',
  'about',
  'an',
  'and',
  'are',
  'article',
  'articles',
  'find',
  'for',
  'in',
  'mention',
  'news',
  'of',
  'or',
  'show',
  'the',
  'to',
  'what',
  'with',
])

function getQueryTerms(query) {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term))
}

function scoreArticle(article, terms) {
  if (terms.length === 0) {
    return 0
  }

  const title = article.title.toLowerCase()
  const summary = article.summary.toLowerCase()
  const content = article.content.toLowerCase()
  const category = article.category.toLowerCase()
  const location = article.location.toLowerCase()
  const tags = article.tags.map((tag) => tag.toLowerCase())

  return terms.reduce((score, term) => {
    let nextScore = score

    if (title.includes(term)) nextScore += 4
    if (tags.some((tag) => tag.includes(term) || term.includes(tag))) nextScore += 5
    if (summary.includes(term)) nextScore += 3
    if (content.includes(term)) nextScore += 2
    if (category.includes(term)) nextScore += 2
    if (location.includes(term)) nextScore += 2

    return nextScore
  }, 0)
}

function searchArticles(query, category) {
  const terms = getQueryTerms(query)

  return newsArticles
    .filter((article) => category === 'All' || article.category === category)
    .map((article) => ({
      ...article,
      relevanceScore: scoreArticle(article, terms),
    }))
    .filter((article) => article.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 5)
}

function buildFallbackAnswer(query, results) {
  if (results.length === 0) {
    return 'I could not find strong archive matches for this question. Try using broader keywords such as elections, schemes, agriculture, AI, education, health, or Hyderabad.'
  }

  const themes = results
    .slice(0, 3)
    .map((article) => article.summary)
    .join(' ')

  return `Based on ${results.length} retrieved archive articles, the coverage most relevant to "${query}" points to these themes: ${themes}`
}

function SearchAnalytics({ analytics }) {
  return (
    <aside className="analytics-panel">
      <h2>Search Analytics</h2>
      <div>
        <span>Articles searched</span>
        <strong>{analytics.articlesSearched}</strong>
      </div>
      <div>
        <span>Relevant matches</span>
        <strong>{analytics.relevantMatches}</strong>
      </div>
      <div>
        <span>Response generated in</span>
        <strong>{analytics.responseTime}s</strong>
      </div>
    </aside>
  )
}

function DashboardStats({ categoriesCount, isGeminiConnected, totalArticles }) {
  return (
    <section className="dashboard-stats" aria-label="Newsroom dashboard stats">
      <div>
        <span>Archive Size</span>
        <strong>{totalArticles}</strong>
      </div>
      <div>
        <span>Categories</span>
        <strong>{categoriesCount}</strong>
      </div>
      <div>
        <span>Gemini Status</span>
        <strong>{isGeminiConnected ? 'Connected' : 'Not Connected'}</strong>
      </div>
      <div>
        <span>Retrieval Mode</span>
        <strong>RAG</strong>
      </div>
    </section>
  )
}

function RecentSearches({ searches, onSelectSearch }) {
  return (
    <aside className="recent-panel">
      <h2>Recent Searches</h2>
      {searches.length === 0 ? (
        <p>No searches yet.</p>
      ) : (
        <div className="recent-list">
          {searches.map((search) => (
            <button
              key={search}
              type="button"
              onClick={() => onSelectSearch(search)}
            >
              {search}
            </button>
          ))}
        </div>
      )}
    </aside>
  )
}

function ArticleModal({ article, onClose }) {
  if (!article) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <article
        aria-modal="true"
        className="article-modal"
        role="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose}>
          Close
        </button>
        <span>{article.category}</span>
        <h2>{article.title}</h2>
        <div className="article-meta">
          <span>{article.date}</span>
          <span>{article.location}</span>
        </div>
        <p className="modal-summary">{article.summary}</p>
        <p>{article.content}</p>
        <div className="tag-row">
          {article.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </article>
    </div>
  )
}

function NoResultsState({ onSelectSuggestion }) {
  return (
    <div className="empty-state no-results-state">
      <strong>No relevant archive articles were found for this query.</strong>
      <p>Try one of these newsroom-friendly searches:</p>
      <div className="suggestion-list">
        {noResultSuggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelectSuggestion(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}

function App() {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [answer, setAnswer] = useState('')
  const [answerStatus, setAnswerStatus] = useState('idle')
  const [answerSource, setAnswerSource] = useState('Gemini')
  const [responseTime, setResponseTime] = useState('0.00')
  const [recentSearches, setRecentSearches] = useState([])
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [isDarkMode, setIsDarkMode] = useState(false)

  const categories = useMemo(
    () => ['All', ...new Set(newsArticles.map((article) => article.category))],
    [],
  )

  const results = useMemo(() => {
    if (!submittedQuery.trim()) {
      return []
    }

    return searchArticles(submittedQuery, selectedCategory)
  }, [submittedQuery, selectedCategory])

  const queryTerms = useMemo(() => getQueryTerms(submittedQuery), [submittedQuery])
  const hasSearched = submittedQuery.trim().length > 0

  const analytics = {
    articlesSearched:
      hasSearched && selectedCategory !== 'All'
        ? newsArticles.filter((article) => article.category === selectedCategory).length
        : newsArticles.length,
    relevantMatches: results.length,
    responseTime,
  }

  const confidence = results[0]
    ? Math.min(95, Math.max(55, results[0].relevanceScore * 12))
    : 0

  useEffect(() => {
    if (!hasSearched) {
      return
    }

    let isActive = true
    const startedAt = performance.now()

    async function generateAnswer() {
      setAnswerStatus('loading')
      setAnswer('')

      if (results.length === 0) {
        await Promise.resolve()

        if (!isActive) return

        setAnswer(buildFallbackAnswer(submittedQuery, results))
        setAnswerSource('Retrieval fallback')
        setResponseTime('0.01')
        setAnswerStatus('ready')
        return
      }

      try {
        const geminiAnswer = await generateGeminiAnswer(submittedQuery, results)

        if (!isActive) return

        setAnswer(geminiAnswer)
        setAnswerSource('Gemini')
      } catch {
        if (!isActive) return

        setAnswer(buildFallbackAnswer(submittedQuery, results))
        setAnswerSource(hasGeminiKey() ? 'Gemini fallback' : 'Demo fallback')
      } finally {
        if (isActive) {
          const seconds = (performance.now() - startedAt) / 1000
          setResponseTime(seconds.toFixed(2))
          setAnswerStatus('ready')
        }
      }
    }

    generateAnswer()

    return () => {
      isActive = false
    }
  }, [hasSearched, results, submittedQuery])

  function handleSearch(nextQuery) {
    const cleanQuery = nextQuery.trim()

    if (!cleanQuery) {
      return
    }

    setSubmittedQuery(cleanQuery)
    setRecentSearches((currentSearches) => [
      cleanQuery,
      ...currentSearches.filter((search) => search !== cleanQuery),
    ].slice(0, 5))
  }

  function handleRecentSearch(search) {
    setQuery(search)
    handleSearch(search)
  }

  return (
    <main className={isDarkMode ? 'app-shell dark-mode' : 'app-shell'}>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">GenAI newsroom search product</span>
          <h1>AI News Archive Assistant</h1>
          <p>
            Search, retrieve, and summarize archived news articles using
            Retrieval-Augmented Generation (RAG).
          </p>
          <div className="hero-badges" aria-label="Product capabilities">
            <span>Gemini AI</span>
            <span>RAG Powered</span>
            <span>Semantic Search</span>
            <span>Archive Retrieval</span>
          </div>
        </div>
        <div className="hero-panel" aria-label="RAG workflow preview">
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setIsDarkMode((currentMode) => !currentMode)}
          >
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
          <div className="signal-row">
            <span>User Query</span>
            <strong>{submittedQuery || 'Telangana elections'}</strong>
          </div>
          <div className="signal-row">
            <span>Retrieve Top Articles</span>
            <strong>{hasSearched ? `${results.length} ranked matches` : 'Vector-style ranking'}</strong>
          </div>
          <div className="signal-row">
            <span>Gemini</span>
            <strong>{hasGeminiKey() ? 'Live answer generation' : 'API key ready'}</strong>
          </div>
        </div>
      </section>

      <DashboardStats
        categoriesCount={categories.length - 1}
        isGeminiConnected={hasGeminiKey()}
        totalArticles={newsArticles.length}
      />

      <section className="workspace">
        <div className="search-panel">
          <div className="section-heading">
            <span>Search Section</span>
            <h2>Ask a natural-language question</h2>
          </div>
          <SearchBox
            query={query}
            onQueryChange={setQuery}
            onSearch={handleSearch}
          />
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        <AnswerBox
          answer={answer}
          answerSource={answerSource}
          confidence={confidence}
          hasGeminiKey={hasGeminiKey()}
          hasSearched={hasSearched}
          onOpenArticle={setSelectedArticle}
          query={submittedQuery}
          results={results}
          status={answerStatus}
        />
      </section>

      <section className="insights-grid">
        <SearchAnalytics analytics={analytics} />
        <RecentSearches
          searches={recentSearches}
          onSelectSearch={handleRecentSearch}
        />
      </section>

      <section className="results-section">
        <div className="section-heading">
          <span>Retrieved Articles</span>
          <h2>Most relevant archive matches</h2>
        </div>

        {!hasSearched && (
          <div className="empty-state">
            Search the archive to see ranked article cards and relevance scores.
          </div>
        )}

        {hasSearched && results.length === 0 && (
          <NoResultsState onSelectSuggestion={handleRecentSearch} />
        )}

        <div className="results-grid">
          {results.map((article) => (
            <ResultCard
              key={article.id}
              article={article}
              queryTerms={queryTerms}
              onOpenArticle={setSelectedArticle}
            />
          ))}
        </div>
      </section>

      <section className="workflow-section">
        <div className="section-heading">
          <span>How It Works</span>
          <h2>RAG workflow with Gemini</h2>
        </div>
        <div className="workflow-grid">
          <article>
            <strong>1. User Query</strong>
            <p>The reader asks a natural question about past coverage.</p>
          </article>
          <article>
            <strong>2. Retrieve Relevant Archive Articles</strong>
            <p>Local article text, tags, categories, and locations are ranked.</p>
          </article>
          <article>
            <strong>3. Use Retrieved Context</strong>
            <p>The highest scoring articles become grounded model context.</p>
          </article>
          <article>
            <strong>4. Generate Context-Aware Gemini Answer</strong>
            <p>Gemini writes an answer using only the retrieved archive content.</p>
          </article>
        </div>
      </section>

      <section className="about-section">
        <div className="section-heading">
          <span>About This Prototype</span>
          <h2>Built for grounded news archive retrieval</h2>
        </div>
        <p>
          This prototype demonstrates Retrieval-Augmented Generation (RAG) for
          news archive search. It retrieves relevant articles from a local
          archive, injects the retrieved context into Gemini, and generates a
          grounded answer using only the available archive content.
        </p>
        <div className="prototype-flow">
          <span>Query</span>
          <span>Retrieval</span>
          <span>Context Injection</span>
          <span>Gemini</span>
          <span>Answer</span>
        </div>
      </section>

      <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
    </main>
  )
}

export default App
