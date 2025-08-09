import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { lendingsAPI } from '../../services/lendingsAPI';
import type { LendingItem } from '../../types/lending';
import { ClockIcon, CheckCircleIcon, ExclamationCircleIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { showErrorAlert, showSuccessAlert, showToast } from '../../utils/sweetAlert';

const LendingsPage = () => {
  const [lendings, setLendings] = useState<LendingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationSuccess, setNotificationSuccess] = useState<string | null>(null);
  const [sendingNotificationFor, setSendingNotificationFor] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'overdue' | 'returned'>('all');

  useEffect(() => {
    const fetchLendings = async () => {
      try {
        setLoading(true);
        let response;

        switch (filter) {
          case 'active':
            response = await lendingsAPI.getActive();
            break;
          case 'overdue':
            response = await lendingsAPI.getOverdue();
            break;
          case 'returned':
            response = await lendingsAPI.getReturned();
            break;
          default:
            response = await lendingsAPI.getAll();
            break;
        }

        setLendings(response.data.lendings);
      } catch (err: any) {
        // Handle error message, ensuring it's a string
        let errorMessage = 'Failed to load lendings. Please try again later.';
        if (err.response?.data?.message) {
          errorMessage = typeof err.response.data.message === 'object'
            ? JSON.stringify(err.response.data.message)
            : String(err.response.data.message);
        }
        setError(errorMessage);
        console.error('Lendings fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLendings();
  }, [filter]);

  const handleReturnBook = async (id: string) => {
    try {
      await lendingsAPI.returnBook(id);
      // Refresh the list after returning a book
      let response;
      
      switch (filter) {
        case 'active':
          response = await lendingsAPI.getActive();
          break;
        case 'overdue':
          response = await lendingsAPI.getOverdue();
          break;
        case 'returned':
          response = await lendingsAPI.getReturned();
          break;
        default:
          response = await lendingsAPI.getAll();
          break;
      }
      
      setLendings(response.data.lendings);
      showToast('Book returned successfully', 'success');
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to return book. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      showErrorAlert('Return Failed', errorMessage);
      console.error('Return book error:', err);
    }
  };

  const handleSendNotification = async (readerId: string) => {
    try {
      setError(null);
      setNotificationSuccess(null);
      setSendingNotificationFor(readerId);
      
      const response = await lendingsAPI.sendOverdueNotification(readerId);
      
      if (response.success) {
        setNotificationSuccess(`Notification email sent successfully to reader!`);
        showSuccessAlert('Notification Sent', 'Overdue notification email has been sent successfully to the reader.');
      } else {
        setError(response.message || 'Failed to send notification email.');
        showErrorAlert('Notification Failed', response.message || 'Failed to send notification email.');
      }
    } catch (err: any) {
      let errorMessage = 'Failed to send notification email. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      showErrorAlert('Notification Error', errorMessage);
      console.error('Send notification error:', err);
    } finally {
      setSendingNotificationFor(null);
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Book Lendings</h1>
        <Link 
          to="/lendings/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
        >
          Create New Lending
        </Link>
      </div>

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

      {notificationSuccess && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-5 w-5 text-green-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{notificationSuccess}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`py-2 px-4 font-medium text-sm ${filter === 'all' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          All Lendings
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`py-2 px-4 font-medium text-sm ${filter === 'active' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Active
        </button>
        <button
          onClick={() => setFilter('overdue')}
          className={`py-2 px-4 font-medium text-sm ${filter === 'overdue' ? 'border-b-2 border-red-500 text-red-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Overdue
        </button>
        <button
          onClick={() => setFilter('returned')}
          className={`py-2 px-4 font-medium text-sm ${filter === 'returned' ? 'border-b-2 border-green-500 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Returned
        </button>
      </div>

      {lendings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-500">No lendings found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reader</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lend Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {lendings.map((lending) => {
                  // Check if the lending is overdue (due date has passed and still active)
                  const isOverdue = new Date(lending.dueDate) < new Date() && lending.status === 'active';
                  const statusClass = 
                    lending.status === 'returned' ? 'bg-green-100 text-green-800' :
                    isOverdue ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800';
                  const statusText = 
                    lending.status === 'returned' ? 'Returned' :
                    isOverdue ? 'Overdue' : 'Active';
                  
                  return (
                    <tr key={lending._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{lending.bookTitle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{lending.readerName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{new Date(lending.lendDate).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{new Date(lending.dueDate).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>
                          {statusText}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {lending.status !== 'returned' && (
                          <button
                            onClick={() => handleReturnBook(lending._id)}
                            className="text-green-600 hover:text-green-900 mr-3"
                          >
                            Return Book
                          </button>
                        )}
                        {isOverdue && (
                          <button
                            onClick={() => handleSendNotification(lending.readerId)}
                            disabled={sendingNotificationFor === lending.readerId}
                            className="text-orange-600 hover:text-orange-900 mr-3 flex items-center"
                          >
                            <EnvelopeIcon className="h-4 w-4 mr-1" />
                            {sendingNotificationFor === lending.readerId ? 'Sending...' : 'Notify'}
                          </button>
                        )}
                        <Link to={`/lendings/${lending._id}`} className="text-blue-600 hover:text-blue-900">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LendingsPage;