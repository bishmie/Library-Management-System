import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { readersAPI } from '../../services/readersAPI';
import type { Reader } from '../../types/Reader';
import { showConfirmDialog, showErrorAlert, showToast } from '../../utils/sweetAlert';
interface ReaderListProps {
  searchTerm?: string;
}

const ReaderList = ({ searchTerm = '' }: ReaderListProps) => {
  const [readers, setReaders] = useState<Reader[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReaders();
  }, []);
  
  const fetchReaders = async () => {
    try {
      setLoading(true);
      const response = await readersAPI.getAll();
      setReaders(response.data.readers || []);
      setError(null);
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to fetch readers';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Error fetching readers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReader = async (id: string) => {
    const result = await showConfirmDialog(
      'Delete Reader',
      'Are you sure you want to delete this reader?',
      'Yes, delete it',
      'Cancel'
    );
    
    if (!result.isConfirmed) {
      return;
    }
    
    try {
      await readersAPI.delete(id);
      // Remove the deleted reader from the state
      setReaders(prevReaders => prevReaders.filter(reader => reader._id !== id));
      showToast('Reader deleted successfully', 'success');
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to delete reader';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      showErrorAlert('Error', errorMessage);
      console.error('Error deleting reader:', err);
    }
  };
  
  // Filter readers based on search term
  const filteredReaders = readers.filter(reader => {
    if (!searchTerm) return true;
    
    const searchTermLower = searchTerm.toLowerCase();
    return (
      reader.name.toLowerCase().includes(searchTermLower) ||
      reader.email.toLowerCase().includes(searchTermLower) ||
      (reader.phone && reader.phone.toLowerCase().includes(searchTermLower)) ||
      (reader.address && reader.address.toLowerCase().includes(searchTermLower))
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
      {filteredReaders.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 text-gray-800 rounded-md p-8 text-center">
          {searchTerm ? (
            <div>
              <p className="text-lg font-medium mb-4">No readers found matching "{searchTerm}"</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div>
              <p className="text-lg font-medium mb-4">No readers found in the system</p>
              <Link 
                to="/readers/new" 
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Add Your First Reader
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden shadow-md">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="py-3 px-4 text-left font-medium">Name</th>
                <th className="py-3 px-4 text-left font-medium">Email</th>
                <th className="py-3 px-4 text-left font-medium">Phone</th>
                <th className="py-3 px-4 text-left font-medium">Membership Status</th>
                <th className="py-3 px-4 text-left font-medium">Membership Date</th>
                <th className="py-3 px-4 text-center font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredReaders.map((reader) => (
                <tr key={reader._id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">{reader.name}</td>
                  <td className="py-3 px-4">{reader.email}</td>
                  <td className="py-3 px-4">{reader.phone || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      reader.membershipStatus === 'active' ? 'bg-green-100 text-green-800' : 
                      reader.membershipStatus === 'inactive' ? 'bg-gray-100 text-gray-800' : 
                      'bg-red-100 text-red-800'
                    }`}>
                      {reader.membershipStatus ? reader.membershipStatus.charAt(0).toUpperCase() + reader.membershipStatus.slice(1) : 'Unknown'}
                    </span>
                  </td>
                  <td className="py-3 px-4">{new Date(reader.membershipDate).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center space-x-3">
                      <Link 
                        to={`/readers/${reader._id}`}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                        title="View"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </Link>
                      <Link 
                        to={`/readers/edit/${reader._id}`}
                        className="text-yellow-600 hover:text-yellow-800 transition-colors"
                        title="Edit"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </Link>
                      <button 
                        onClick={() => handleDeleteReader(reader._id)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                        title="Delete"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ReaderList;