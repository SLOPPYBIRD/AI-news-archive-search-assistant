function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="category-filter" aria-label="Filter articles by category">
      {categories.map((category) => (
        <button
          className={selectedCategory === category ? 'active' : ''}
          key={category}
          type="button"
          onClick={() => onSelectCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  )
}

export default CategoryFilter
