"use client";

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSearch } from '../../contexts/SearchContext';
import Link from 'next/link';

// A generic card for displaying search results
const ResultCard = ({ title, description, link, imageUrl, type }: any) => (
  <Link href={link}>
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-purple-500/20 hover:scale-105 transition-all duration-300">
      <img src={imageUrl || '/images/placeholder.png'} alt={title} className="w-full h-40 object-cover"/>
      <div className="p-4">
        <p className="text-xs text-purple-400 font-semibold">{type}</p>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="text-sm text-gray-400 mt-1 truncate">{description}</p>
      </div>
    </div>
  </Link>
);

export default function SearchResultsPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || "";
  const { searchResults, loading, performSearch } = useSearch();

  useEffect(() => {
    if (query) {
      performSearch(query);
    }
  }, [query]);

  const { products, courses } = searchResults;
  const hasResults = products.length > 0 || courses.length > 0;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">
        Search Results for: <span className="text-purple-400">"{query}"</span>
      </h1>

      {loading ? (
        <p className="text-center text-gray-300">Searching...</p>
      ) : hasResults ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <ResultCard 
              key={p._id} 
              title={p.name} 
              description={p.description} 
              link={`/product/${p.slug}`} // Assuming product pages use slugs
              imageUrl={p.images?.[0] ? `http://localhost:5000/public/${p.images[0]}` : '/images/placeholder.png'}
              type="Product"
            />
          ))}
          {courses.map(c => (
            <ResultCard 
              key={c._id} 
              title={c.title} 
              description={c.description} 
              link={`/course/${c._id}`} // Assuming course pages use IDs
              imageUrl={c.thumbnail ? `http://localhost:5000/public/${c.thumbnail}` : '/images/placeholder.png'}
              type="Course"
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-400 mt-10">No results found for "{query}".</p>
      )}
    </div>
  );
}