import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { lendingsAPI } from '../../services/lendingsAPI';
import { booksAPI } from '../../services/booksAPI';
import { readersAPI } from '../../services/readersAPI';
import type { Book } from '../../types/Book';
import type { Reader } from '../../types/Reader';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

const LendingFormPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const preselectedBookId = queryParams.get('bookId');
  const preselectedReaderId = queryParams.get('readerId');

  const [books, setBooks] = useState<Book[]>([]);
  const [readers, setReaders] = useState<Reader[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    bookId: preselectedBookId || '',
    readerId: preselectedReaderId || '',
    dueDate: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [booksResponse, readersResponse] = await Promise.all([
          booksAPI.getAll(),
          readersAPI.getAll()
        ]);

        // Filter out books with 0 available copies
        const availableBooks = booksResponse.data.books.filter(book => book.availableCopies > 0);
        setBooks(availableBooks);
        
        // Filter out readers with inactive membership status
        const activeReaders = readersResponse.data.readers.filter(
          reader => reader.membershipStatus === 'active'
        );
        setReaders(activeReaders);

        // Set default due date to 14 days from now
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + 7);
        setFormData(prev => ({
          ...prev,
          dueDate: defaultDueDate.toISOString().split('T')[0]
        }));
      } catch (err: any) {
        // Handle error message, ensuring it's a string
        let errorMessage = 'Failed to load data. Please try again later.';
        if (err.response?.data?.message) {
          errorMessage = typeof err.response.data.message === 'object'
            ? JSON.stringify(err.response.data.message)
            : String(err.response.data.message);
        }
        setError(errorMessage);
        console.error('Data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [preselectedBookId, preselectedReaderId]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.bookId || !formData.readerId || !formData.dueDate) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      
      await lendingsAPI.create({
        bookId: formData.bookId,
        readerId: formData.readerId,
        dueDate: new Date(formData.dueDate).toISOString()
      });
      
      navigate('/lendings');
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to create lending. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Lending creation error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Create New Lending</h1>
        
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="bookId" className="block text-sm font-medium text-gray-700 mb-1">
              Book
            </label>
            <select
              id="bookId"
              name="bookId"
              value={formData.bookId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select a book</option>
              {books.map(book => (
                <option key={book._id} value={book._id}>
                  {book.title} by {book.author} ({book.availableCopies} available)
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label htmlFor="readerId" className="block text-sm font-medium text-gray-700 mb-1">
              Reader
            </label>
            <select
              id="readerId"
              name="readerId"
              value={formData.readerId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select a reader</option>
              {readers.map(reader => (
                <option key={reader._id} value={reader._id}>
                  {reader.name} ({reader.email})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
              Due Date
            </label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/lendings')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Lending'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LendingFormPage;