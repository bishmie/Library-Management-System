import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { readersAPI } from '../../services/readersAPI';
import type { Reader } from '../../types/Reader';
import { showErrorAlert, showSuccessAlert, showToast } from '../../utils/sweetAlert';

interface ReaderFormProps {
  id?: string; // Optional for edit mode
}

const ReaderForm = ({ id }: ReaderFormProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Reader>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    membershipDate: new Date().toISOString().split('T')[0], // Default to today
    membershipStatus: 'active',
    borrowedBooks: [], // Initialize with empty array
  });

  // Fetch reader data if in edit mode
  useEffect(() => {
    if (id) {
      const fetchReader = async () => {
        try {
          setLoading(true);
          const response = await readersAPI.getById(id);
          const reader = response.data.reader;
          
          // Format the date for the input field
          const formattedDate = reader.membershipDate ? 
            new Date(reader.membershipDate).toISOString().split('T')[0] : 
            new Date().toISOString().split('T')[0];
          
          setFormData({
            ...reader,
            membershipDate: formattedDate,
          });
        } catch (err: any) {
          setError(err.response?.data?.message || 'Failed to fetch reader details');
          console.error('Error fetching reader:', err);
        } finally {
          setLoading(false);
        }
      };
      
      fetchReader();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    // Basic validation
    if (!formData.name || !formData.email || !formData.membershipDate || !formData.membershipStatus) {
      setError('Please fill in all required fields');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    // Phone validation
    if (formData.phone && !/^\+?[0-9\s-()]{8,20}$/.test(formData.phone)) {
      setError('Please enter a valid phone number');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setError(null);

    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Prepare data - ensure all required fields are present and properly formatted
      const readerData = {
        ...formData,
        name: formData.name?.trim(),
        email: formData.email?.trim(),
        phone: formData.phone?.trim() || undefined,
        address: formData.address?.trim() || undefined,
        // Ensure membershipDate is in ISO format (YYYY-MM-DD)
        membershipDate: formData.membershipDate || new Date().toISOString().split('T')[0],
        membershipStatus: formData.membershipStatus || 'active'
      };
      
      console.log('Reader data before submission:', readerData);
      
      // Remove any undefined or null values
      Object.keys(readerData).forEach(key => {
        if ((readerData as Record<string, unknown>)[key] === undefined || (readerData as Record<string, unknown>)[key] === null) {
          delete (readerData as { [key: string]: any })[key];
        }
      });
      
      // Ensure borrowedBooks is an array
      if (!readerData.borrowedBooks) {
        readerData.borrowedBooks = [];
      } else if (!Array.isArray(readerData.borrowedBooks)) {
        readerData.borrowedBooks = [];
      }
      
      if (id) {
        // Update existing reader
        await readersAPI.update(id, readerData);
        showSuccessAlert('Reader Updated', `${readerData.name}'s information has been updated successfully.`);
      } else {
        // Create new reader
        await readersAPI.create(readerData as Omit<Reader, '_id'>);
        showSuccessAlert('Reader Created', `${readerData.name} has been added to the system.`);
      }
      
      navigate('/readers');
    } catch (err: any) {
      // Enhanced error handling
      console.error('Error in form submission:', err);
      
      if (err.response) {
        // Server responded with an error status
        console.error('Server error response:', err.response.data);
        
        // Check if there's a specific error message from the server
        if (err.response.data?.message) {
          // Make sure we're setting a string, not an object
          const errorMessage = typeof err.response.data.message === 'object' 
            ? JSON.stringify(err.response.data.message) 
            : String(err.response.data.message);
          setError(errorMessage);
          showErrorAlert('Error', errorMessage);
        } else if (err.response.data?.error) {
          // Make sure we're setting a string, not an object
          const errorMessage = typeof err.response.data.error === 'object' 
            ? JSON.stringify(err.response.data.error) 
            : String(err.response.data.error);
          setError(errorMessage);
          showErrorAlert('Error', errorMessage);
        } else if (err.response.status === 500) {
          const errorMessage = 'Server error: The server encountered an unexpected condition. Please try again later or contact support.';
          setError(errorMessage);
          showErrorAlert('Server Error', errorMessage);
        } else {
          const errorMessage = `Server error: ${err.response.status}`;
          setError(errorMessage);
          showErrorAlert('Server Error', errorMessage);
        }
        
        // Log additional details if available
        if (err.response.data?.errors) {
          console.error('Validation errors:', err.response.data.errors);
        }
      } else if (err.request) {
        // Request was made but no response received
        const errorMessage = 'No response from server. Please check your connection and try again.';
        setError(errorMessage);
        showErrorAlert('Connection Error', errorMessage);
        console.error('No response received:', err.request);
      } else if (err.errors && Array.isArray(err.errors)) {
        // Client-side validation errors
        const errorMessage = `Validation failed: ${err.errors.join(', ')}`;
        setError(errorMessage);
        showErrorAlert('Validation Error', errorMessage);
        console.error('Validation errors:', err.errors);
      } else {
        // Error in setting up the request or other error
        const errorMessage = `Error: ${err.message || 'Unknown error occurred'}`;
        setError(errorMessage);
        showErrorAlert('Error', errorMessage);
        console.error('Error details:', err.message || err);
      }
      
      // Log the complete error object for debugging
      console.error('Complete error object:', err);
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
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          {id ? 'Edit Reader' : 'Add New Reader'}
        </h1>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 mb-6">
            <p>{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label htmlFor="membershipDate" className="block text-sm font-medium text-gray-700 mb-1">
                Membership Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="membershipDate"
                name="membershipDate"
                value={formData.membershipDate || ''}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label htmlFor="membershipStatus" className="block text-sm font-medium text-gray-700 mb-1">
                Membership Status <span className="text-red-500">*</span>
              </label>
              <select
                id="membershipStatus"
                name="membershipStatus"
                value={formData.membershipStatus || 'active'}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
          
          <div className="mb-6">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/readers')}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : id ? 'Update Reader' : 'Add Reader'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReaderForm;