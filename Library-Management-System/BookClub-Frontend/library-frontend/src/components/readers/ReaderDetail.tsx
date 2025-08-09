import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { readersAPI } from '../../services/readersAPI';
import type { Reader } from '../../types/Reader';
import { showConfirmDialog, showErrorAlert, showToast } from '../../utils/sweetAlert';

interface ReaderDetailProps {
  id: string;
}

const ReaderDetail = ({ id }: ReaderDetailProps) => {
  const [reader, setReader] = useState<Reader | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchReader = async () => {
    try {
      setLoading(true);
      const response = await readersAPI.getById(id);
      setReader(response.data.reader);
      setError(null);
    } catch (err: any) {
      // Handle error message, ensuring it's a string
      let errorMessage = 'Failed to fetch reader details';
      if (err.response?.data?.message) {
        errorMessage = typeof err.response.data.message === 'object'
          ? JSON.stringify(err.response.data.message)
          : String(err.response.data.message);
      }
      setError(errorMessage);
      console.error('Error fetching reader:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchReader();
    }
  }, [id]);

  const handleDeleteReader = async () => {
    if (!reader) return;
    
    const result = await showConfirmDialog(
      'Delete Reader',
      `Are you sure you want to delete ${reader.name}?`,
      'Yes, delete',
      'Cancel'
    );
    
    if (!result.isConfirmed) {
      return;
    }
    
    try {
      await readersAPI.delete(reader._id);
      showToast('Reader deleted successfully', 'success');
      navigate('/readers');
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

  if (!reader) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-4 my-4">
        <p>Reader not found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{reader.name}</h1>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                reader.membershipStatus === 'active' ? 'bg-green-100 text-green-800' : 
                reader.membershipStatus === 'inactive' ? 'bg-gray-100 text-gray-800' : 
                'bg-red-100 text-red-800'
              }`}>
                {reader.membershipStatus.charAt(0).toUpperCase() + reader.membershipStatus.slice(1)}
              </span>
              <span className="text-sm text-gray-500">
                Member since {new Date(reader.membershipDate).toLocaleDateString()}
              </span>
            </div>
          </div>
          <div className="flex space-x-2">
            <Link 
              to={`/readers/edit/${reader._id}`}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
            >
              Edit
            </Link>
            <button 
              onClick={handleDeleteReader}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Contact Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-gray-800">{reader.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="text-gray-800">{reader.phone || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="text-gray-800">{reader.address || 'Not provided'}</p>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Membership Details</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Membership Status</p>
                <p className="text-gray-800">{reader.membershipStatus.charAt(0).toUpperCase() + reader.membershipStatus.slice(1)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Membership Date</p>
                <p className="text-gray-800">{new Date(reader.membershipDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Borrowed Books</p>
                <p className="text-gray-800">{reader.borrowedBooks?.length || 0} books currently borrowed</p>
              </div>
            </div>
          </div>
        </div>

        {/* Borrowed Books Section - This would be expanded in a real application */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Borrowed Books</h2>
          {reader.borrowedBooks && reader.borrowedBooks.length > 0 ? (
            <div className="bg-gray-50 p-4 rounded-md">
              <p>Book borrowing history would be displayed here</p>
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded-md text-gray-500">
              <p>No books currently borrowed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReaderDetail;