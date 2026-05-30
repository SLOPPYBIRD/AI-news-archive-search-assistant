function tagMatchesQuery(tag, queryTerms) {
  const normalizedTag = tag.toLowerCase()

  return queryTerms.some(
    (term) => normalizedTag.includes(term) || term.includes(normalizedTag),
  )
}

function ResultCard({ article, queryTerms, onOpenArticle }) {
  return (
    <article className="result-card">
      <div className="card-topline">
        <span>🏷 {article.category}</span>
        <strong>⭐ {article.relevanceScore}</strong>
      </div>
      <button
        className="article-title-button"
        type="button"
        onClick={() => onOpenArticle(article)}
      >
        {article.title}
      </button>
      <div className="article-meta">
        <span>📅 {article.date}</span>
        <span>📍 {article.location}</span>
      </div>
      <p>{article.summary}</p>
      <div className="tag-row">
        {article.tags.map((tag) => (
          <span
            className={tagMatchesQuery(tag, queryTerms) ? 'tag-highlight' : ''}
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>
      <button
        className="details-button"
        type="button"
        onClick={() => onOpenArticle(article)}
      >
        View Details
      </button>
    </article>
  )
}

export default ResultCard
