import { useState } from 'react';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Sports'];
const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function FilterBar({ filters, onChange }) {
  const handleCategory = (cat) => onChange({ ...filters, category: cat === 'All' ? '' : cat });
  const handleSort = (e) => onChange({ ...filters, sort: e.target.value });
  const handleMin = (e) => onChange({ ...filters, minPrice: e.target.value });
  const handleMax = (e) => onChange({ ...filters, maxPrice: e.target.value });

  return (
    <div className="space-y-4">
      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const isActive = (cat === 'All' && !filters.category) || filters.category === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategory(cat)}
              id={`filter-${cat.replace(/\s+/g,'-').toLowerCase()}`}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
                isActive
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-200 dark:shadow-primary-900/30'
                  : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary-400 hover:text-primary-600'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Price range + sort */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">Price:</span>
          <input
            type="number" id="min-price" placeholder="Min" min="0"
            value={filters.minPrice || ''}
            onChange={handleMin}
            className="w-24 input py-1.5 text-sm"
          />
          <span className="text-gray-400">–</span>
          <input
            type="number" id="max-price" placeholder="Max" min="0"
            value={filters.maxPrice || ''}
            onChange={handleMax}
            className="w-24 input py-1.5 text-sm"
          />
        </div>

        <select
          id="sort-select"
          value={filters.sort || 'newest'}
          onChange={handleSort}
          className="input py-1.5 text-sm w-auto"
        >
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
    </div>
  );
}
