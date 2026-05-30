function getEmptyAnswer() {
  return 'Ask a question to retrieve relevant Telugu news archive articles and generate a concise Gemini-powered answer from their summaries.'
}

function AnswerBox({
  answer,
  answerSource,
  confidence,
  hasGeminiKey,
  hasSearched,
  onOpenArticle,
  query,
  results,
  status,
}) {
  const displayAnswer = hasSearched ? answer : getEmptyAnswer()

  return (
    <section className="answer-box" aria-live="polite">
      <div className="answer-header">
        <div className="section-heading">
          <span>AI Answer</span>
          <h2>Gemini Generated Summary</h2>
        </div>
        <span className="ai-badge">AI Generated</span>
      </div>

      <div className="rag-flow" aria-label="RAG answer workflow">
        <span>User Query</span>
        <span>Retrieve Top Articles</span>
        <span>Gemini</span>
        <span>Generated Answer</span>
      </div>

      {hasSearched && <div className="query-chip">Query: {query}</div>}

      {status === 'loading' ? (
        <div className="loading-state">
          <span className="spinner" aria-hidden="true"></span>
          <div>
            <strong>Retrieving relevant articles...</strong>
            <p>Generating Gemini response<span className="loading-dots">...</span></p>
          </div>
        </div>
      ) : (
        <p>{displayAnswer}</p>
      )}

      {hasSearched && results.length > 0 && status !== 'loading' && (
        <div className="confidence-meter">
          <div>
            <span>Answer Confidence</span>
            <strong>{confidence}%</strong>
          </div>
          <progress max="100" value={confidence}>
            {confidence}%
          </progress>
        </div>
      )}

      {hasSearched && results.length > 0 && (
        <div className="sources-used">
          <strong>Sources Used</strong>
          <div className="citation-list">
            {results.slice(0, 3).map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article)}
              >
                [{results.indexOf(article) + 1}] {article.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {hasSearched && results.length > 0 && (
        <div className="answer-meta">
          {answerSource === 'Gemini'
            ? 'Generated using retrieved archive context.'
            : `${answerSource}: Gemini was unavailable, so a grounded local fallback answer is shown.`}
          {!hasGeminiKey && ' The retrieval and source grounding still run locally.'}
        </div>
      )}
    </section>
  )
}

export default AnswerBox
