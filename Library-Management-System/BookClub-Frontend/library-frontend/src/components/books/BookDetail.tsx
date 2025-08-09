import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { booksAPI } from '../../services/booksAPI';
import type { Book } from '../../types/Book';
import { showConfirmDialog, showErrorAlert, showToast } from '../../utils/sweetAlert';

interface BookDetailProps {
  id: string;
}

const BookDetail = ({ id }: BookDetailProps) => {
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBook();
  }, [id]);
  
  const fetchBook = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const response = await booksAPI.getById(id);
      setBook(response.data.book);
      setError(null);
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to fetch book details';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Error fetching book:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!id || !book) return;
    
    const result = await showConfirmDialog(
      'Delete Book',
      `Are you sure you want to delete "${book.title}"?`,
      'Yes, delete',
      'Cancel'
    );
    
    if (result.isConfirmed) {
      try {
        await booksAPI.delete(id);
        showToast('Book deleted successfully', 'success');
        navigate('/books');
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
    }
  };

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
        <Link to="/books" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
          Back to Books
        </Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Book not found</p>
        <Link to="/books" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
          Back to Books
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link 
          to="/books" 
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Books
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/3 bg-gray-100">
            {book.image ? (
              <img 
                src={book.image} 
                alt={book.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[300px] flex items-center justify-center">
                <svg className="w-24 h-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
            )}
          </div>
          
          <div className="md:w-2/3 p-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{book.title}</h1>
                <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
              </div>
              <div className="flex space-x-2">
                <Link 
                  to={`/books/edit/${book._id}`}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Edit
                </Link>
                <button 
                  onClick={handleDeleteBook}
                  className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500">ISBN</h3>
                <p className="text-gray-800">{book.isbn}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Genre</h3>
                <p className="text-gray-800">{book.genre}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Published Year</h3>
                <p className="text-gray-800">{book.publishedYear}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Available Copies</h3>
                <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${book.availableCopies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {book.availableCopies > 0 ? `${book.availableCopies} Available` : 'Out of Stock'}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Link 
                to={`/lendings/create?bookId=${book._id}`}
                className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors ${book.availableCopies === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={(e) => book.availableCopies === 0 && e.preventDefault()}
              >
                {book.availableCopies > 0 ? 'Lend This Book' : 'Currently Unavailable'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;