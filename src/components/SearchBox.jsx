const examplePrompts = [
  'Find articles about Telangana elections',
  'Show news about government schemes',
  'What articles mention AI or technology?',
]

function SearchBox({ query, onQueryChange, onSearch }) {
  function handleSubmit(event) {
    event.preventDefault()
    onSearch(query)
  }

  return (
    <div className="search-box">
      <form onSubmit={handleSubmit}>
        <label htmlFor="archive-search">News archive question</label>
        <div className="search-control">
          <input
            id="archive-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Ask about elections, education, schemes, technology, health..."
          />
          <button type="submit">Search Archive</button>
        </div>
      </form>

      <div className="examples" aria-label="Example search prompts">
        {examplePrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              onQueryChange(prompt)
              onSearch(prompt)
            }}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}

export default SearchBox
