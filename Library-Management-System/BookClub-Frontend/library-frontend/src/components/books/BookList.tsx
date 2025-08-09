import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI } from '../../services/booksAPI';
import type { Book } from '../../types/Book';
import { showConfirmDialog, showErrorAlert, showToast } from '../../utils/sweetAlert';

interface BookListProps {
  searchTerm?: string;
}

const BookList = ({ searchTerm = '' }: BookListProps) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBooks();
  }, []);
  
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await booksAPI.getAll();
      setBooks(response.data.books || []);
      setError(null);
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to fetch books';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Error fetching books:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (id: string) => {
    const result = await showConfirmDialog(
      'Delete Book',
      'Are you sure you want to delete this book?',
      'Yes, delete it',
      'Cancel'
    );
    
    if (!result.isConfirmed) {
      return;
    }
    
    try {
      await booksAPI.delete(id);
      // Remove the deleted book from the state
      setBooks(prevBooks => prevBooks.filter(book => book._id !== id));
      showToast('Book deleted successfully', 'success');
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to delete book';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      showErrorAlert('Error', errorMessage);
      console.error('Error deleting book:', err);
    }
  };
  
  // Filter books based on search term
  const filteredBooks = books.filter(book => {
    if (!searchTerm) return true;
    
    const searchTermLower = searchTerm.toLowerCase();
    return (
      book.title.toLowerCase().includes(searchTermLower) ||
      book.author.toLowerCase().includes(searchTermLower) ||
      book.isbn.toLowerCase().includes(searchTermLower) ||
      book.genre.toLowerCase().includes(searchTermLower)
    );
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 my-4">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      {filteredBooks.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 text-gray-800 rounded-md p-8 text-center">
          {searchTerm ? (
            <>
              <p className="text-lg font-medium mb-4">No books found matching "{searchTerm}"</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Clear Search
              </button>
            </>
          ) : (
            <>
              <p className="text-lg font-medium mb-4">No books found in the library</p>
              <Link 
                to="/books/new" 
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Add Your First Book
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <div key={book._id} className="bg-white rounded-lg shadow-md overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-lg">
              <div className="h-48 bg-gray-200 overflow-hidden">
                {book.image ? (
                  <img 
                    src={book.image} 
                    alt={book.title} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                )}
              </div>
              
              <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-1 truncate">{book.title}</h2>
                <p className="text-gray-600 mb-2">{book.author}</p>
                <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                  <span>{book.genre}</span>
                  <span>{book.publishedYear}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                  </span>
                  <div className="flex space-x-2">
                    <Link 
                      to={`/books/${book._id}`}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </Link>
                    <Link 
                      to={`/books/edit/${book._id}`}
                      className="text-yellow-600 hover:text-yellow-800 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Link>
                    <button 
                      onClick={() => handleDeleteBook(book._id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookList;