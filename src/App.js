import React, { useState, useEffect } from 'react';
import { Search, Book, User, Calendar, Filter, Heart, BookOpen, ExternalLink, Star } from 'lucide-react';

const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('title');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [yearRange, setYearRange] = useState({ min: '', max: '' });
  const [showFilters, setShowFilters] = useState(false);

  const genres = ['Fiction', 'Non-fiction', 'Science', 'History', 'Biography', 'Poetry', 'Philosophy', 'Art', 'Technology', 'Education'];

  const searchBooks = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      let url = `https://openlibrary.org/search.json?`;
      
      switch (searchType) {
        case 'title':
          url += `title=${encodeURIComponent(searchQuery)}`;
          break;
        case 'author':
          url += `author=${encodeURIComponent(searchQuery)}`;
          break;
        case 'subject':
          url += `subject=${encodeURIComponent(searchQuery)}`;
          break;
        case 'isbn':
          url += `isbn=${encodeURIComponent(searchQuery)}`;
          break;
        default:
          url += `q=${encodeURIComponent(searchQuery)}`;
      }
      
      url += '&limit=20';
      
      const response = await fetch(url);
      const data = await response.json();
      
      let filteredBooks = data.docs || [];
      
      // Apply year filter
      if (yearRange.min || yearRange.max) {
        filteredBooks = filteredBooks.filter(book => {
          const year = book.first_publish_year;
          if (!year) return false;
          if (yearRange.min && year < parseInt(yearRange.min)) return false;
          if (yearRange.max && year > parseInt(yearRange.max)) return false;
          return true;
        });
      }
      
      // Apply genre filter (simplified - checking subjects)
      if (selectedGenres.length > 0) {
        filteredBooks = filteredBooks.filter(book => {
          const subjects = book.subject || [];
          return selectedGenres.some(genre => 
            subjects.some(subject => 
              subject.toLowerCase().includes(genre.toLowerCase())
            )
          );
        });
      }
      
      setBooks(filteredBooks);
    } catch (error) {
      console.error('Error searching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchBooks();
    }
  };

  const toggleFavorite = (book) => {
    setFavorites(prev => {
      const exists = prev.find(fav => fav.key === book.key);
      if (exists) {
        return prev.filter(fav => fav.key !== book.key);
      } else {
        return [...prev, book];
      }
    });
  };

  const isFavorite = (book) => {
    return favorites.some(fav => fav.key === book.key);
  };

  const getCoverUrl = (book) => {
    if (book.cover_i) {
      return `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
    }
    return null;
  };

  const toggleGenre = (genre) => {
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const clearFilters = () => {
    setSelectedGenres([]);
    setYearRange({ min: '', max: '' });
  };

  const getRandomSuggestions = () => {
    const suggestions = [
      'Machine Learning', 'Climate Change', 'Psychology', 'Shakespeare',
      'Data Science', 'Philosophy', 'World War II', 'Artificial Intelligence',
      'Economics', 'Biology', 'Literature', 'Mathematics'
    ];
    return suggestions.sort(() => 0.5 - Math.random()).slice(0, 4);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <BookOpen className="text-indigo-600" size={40} />
            BookFinder
          </h1>
          <p className="text-gray-600 text-lg">Discover your next great read, Alex!</p>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="What would you like to read about?"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <select
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 text-lg"
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
              <option value="subject">Subject</option>
              <option value="isbn">ISBN</option>
              <option value="general">General</option>
            </select>
            <button
              onClick={searchBooks}
              disabled={loading}
              className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
            >
              <Filter size={18} />
              Advanced Filters
            </button>
            {favorites.length > 0 && (
              <div className="flex items-center gap-2 text-red-500">
                <Heart size={18} />
                {favorites.length} favorites
              </div>
            )}
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Genre Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Genres</label>
                  <div className="flex flex-wrap gap-2">
                    {genres.map(genre => (
                      <button
                        key={genre}
                        onClick={() => toggleGenre(genre)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedGenres.includes(genre)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Year Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Publication Year</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="From"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded"
                      value={yearRange.min}
                      onChange={(e) => setYearRange(prev => ({ ...prev, min: e.target.value }))}
                    />
                    <input
                      type="number"
                      placeholder="To"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded"
                      value={yearRange.max}
                      onChange={(e) => setYearRange(prev => ({ ...prev, max: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={clearFilters}
                className="mt-3 text-sm text-gray-600 hover:text-gray-800"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Quick Suggestions */}
        {books.length === 0 && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Popular Topics for Students</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {getRandomSuggestions().map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setSearchQuery(suggestion);
                    setSearchType('subject');
                  }}
                  className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg hover:from-indigo-600 hover:to-purple-600 transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {books.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">
              Found {books.length} books
            </h3>
            <div className="grid gap-6">
              {books.map((book, index) => (
                <div key={`${book.key}-${index}`} className="flex gap-4 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  {/* Book Cover */}
                  <div className="flex-shrink-0">
                    {getCoverUrl(book) ? (
                      <img
                        src={getCoverUrl(book)}
                        alt={book.title}
                        className="w-20 h-28 object-cover rounded"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-20 h-28 bg-gray-200 rounded flex items-center justify-center">
                        <Book className="text-gray-400" size={24} />
                      </div>
                    )}
                  </div>

                  {/* Book Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h4 className="text-lg font-semibold text-gray-800 mb-1 truncate pr-2">
                        {book.title}
                      </h4>
                      <button
                        onClick={() => toggleFavorite(book)}
                        className={`flex-shrink-0 p-1 rounded ${
                          isFavorite(book) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                        }`}
                      >
                        <Heart size={20} fill={isFavorite(book) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    
                    {book.author_name && (
                      <p className="text-gray-600 mb-2 flex items-center gap-1">
                        <User size={16} />
                        {book.author_name.join(', ')}
                      </p>
                    )}
                    
                    {book.first_publish_year && (
                      <p className="text-gray-500 text-sm mb-2 flex items-center gap-1">
                        <Calendar size={16} />
                        First published: {book.first_publish_year}
                      </p>
                    )}

                    {book.subject && book.subject.length > 0 && (
                      <div className="mb-2">
                        <div className="flex flex-wrap gap-1">
                          {book.subject.slice(0, 3).map((subject, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                              {subject}
                            </span>
                          ))}
                          {book.subject.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                              +{book.subject.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{book.edition_count} edition{book.edition_count !== 1 ? 's' : ''}</span>
                      {book.has_fulltext && (
                        <span className="flex items-center gap-1 text-green-600">
                          <BookOpen size={14} />
                          Full text available
                        </span>
                      )}
                      <a
                        href={`https://openlibrary.org${book.key}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800"
                      >
                        <ExternalLink size={14} />
                        View Details
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Searching for books...</p>
          </div>
        )}

        {/* No Results */}
        {!loading && books.length === 0 && searchQuery && (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg">
            <Book className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No books found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search terms or filters</p>
            <button
              onClick={clearFilters}
              className="text-indigo-600 hover:text-indigo-800"
            >
              Clear filters and try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;