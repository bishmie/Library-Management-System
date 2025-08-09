import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { lendingsAPI } from '../../services/lendingsAPI';
import type { LendingItem } from '../../types/lending';
import { ExclamationCircleIcon, ClockIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const LendingDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [lending, setLending] = useState<LendingItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [returning, setReturning] = useState<boolean>(false);

  useEffect(() => {
    const fetchLending = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await lendingsAPI.getById(id);
        setLending(response.data.lending);
      } catch (err: any) {
        // Handle error message, ensuring it's a string
        let errorMessage = 'Failed to load lending details. Please try again later.';
        if (err.response?.data?.message) {
          errorMessage = typeof err.response.data.message === 'object'
            ? JSON.stringify(err.response.data.message)
            : String(err.response.data.message);
        }
        setError(errorMessage);
        console.error('Lending fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLending();
  }, [id]);

  const handleReturnBook = async () => {
    if (!id) return;
    
    try {
      setReturning(true);
      const response = await lendingsAPI.returnBook(id);
      setLending(response.data.lending);
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to return book. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Return book error:', err);
    } finally {
      setReturning(false);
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
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/lendings')}
            className="text-blue-600 hover:text-blue-800"
          >
            &larr; Back to Lendings
          </button>
        </div>
      </div>
    );
  }

  if (!lending) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 my-4">
          <p className="text-yellow-700">Lending not found.</p>
        </div>
        <div className="mt-4">
          <button
            onClick={() => navigate('/lendings')}
            className="text-blue-600 hover:text-blue-800"
          >
            &larr; Back to Lendings
          </button>
        </div>
      </div>
    );
  }

  // Check if the lending is overdue (due date has passed and still active)
  const isOverdue = new Date(lending.dueDate) < new Date() && lending.status === 'active';
  const statusClass = 
    lending.status === 'returned' ? 'bg-green-100 text-green-800' :
    isOverdue ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800';
  const statusText = 
    lending.status === 'returned' ? 'Returned' :
    isOverdue ? 'Overdue' : 'Active';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/lendings')}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to Lendings
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-start">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Lending Details</h1>
            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${statusClass}`}>
              {statusText}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Book Information</h2>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-gray-600 mb-1"><span className="font-medium">Title:</span> {lending.bookTitle}</p>
                <p className="text-gray-600"><span className="font-medium">Book ID:</span> {lending.bookId}</p>
                <div className="mt-4">
                  <Link to={`/books/${lending.bookId}`} className="text-blue-600 hover:text-blue-800">
                    View Book Details
                  </Link>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Reader Information</h2>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-gray-600 mb-1"><span className="font-medium">Name:</span> {lending.readerName}</p>
                <p className="text-gray-600"><span className="font-medium">Reader ID:</span> {lending.readerId}</p>
                <div className="mt-4">
                  <Link to={`/readers/${lending.readerId}`} className="text-blue-600 hover:text-blue-800">
                    View Reader Details
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Lending Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-md">
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="text-gray-600 font-medium">Lend Date</span>
                </div>
                <p className="text-gray-800 mt-1">{new Date(lending.lendDate).toLocaleDateString()}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-md">
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="text-gray-600 font-medium">Due Date</span>
                </div>
                <p className="text-gray-800 mt-1">{new Date(lending.dueDate).toLocaleDateString()}</p>
              </div>

              {lending.returnDate && (
                <div className="bg-gray-50 p-4 rounded-md">
                  <div className="flex items-center">
                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-gray-600 font-medium">Return Date</span>
                  </div>
                  <p className="text-gray-800 mt-1">{new Date(lending.returnDate).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>

          {lending.status !== 'returned' && (
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleReturnBook}
                disabled={returning}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
              >
                {returning ? 'Processing...' : 'Return Book'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LendingDetailPage;