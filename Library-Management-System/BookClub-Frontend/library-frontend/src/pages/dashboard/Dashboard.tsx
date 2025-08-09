import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dashboardAPI } from '../../services/dashboardAPI';
import type { DashboardStats, LendingItem } from '../../services/dashboardAPI';

// Icons
import { 
  BookOpenIcon, 
  UsersIcon, 
  ClockIcon, 
  ExclamationCircleIcon,
  PlusCircleIcon,
  MagnifyingGlassIcon as SearchIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLendings, setRecentLendings] = useState<LendingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch both stats and recent lendings in parallel
        const [statsResponse, lendingsResponse] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getRecentLendings(5)
        ]);
        
        setStats(statsResponse.data);
        setRecentLendings(lendingsResponse.data.lendings);
      } catch (err: any) {
        // Handle error message, ensuring it's a string
        let errorMessage = 'Failed to load dashboard data. Please try again later.';
        if (err.response?.data?.message) {
          errorMessage = typeof err.response.data.message === 'object'
            ? JSON.stringify(err.response.data.message)
            : String(err.response.data.message);
        }
        setError(errorMessage);
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          👋 Welcome back, {user?.name || 'Librarian'}
        </h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Books */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 mr-4">
              <BookOpenIcon className="h-8 w-8 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Books</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.totalBooks || 0}</p>
            </div>
          </div>
        </div>

        {/* Total Readers */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 mr-4">
              <UsersIcon className="h-8 w-8 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Readers</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.totalReaders || 0}</p>
            </div>
          </div>
        </div>

        {/* Active Lendings */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 mr-4">
              <ClockIcon className="h-8 w-8 text-purple-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Active Lendings</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.activeLendings || 0}</p>
            </div>
          </div>
        </div>

        {/* Overdue Books */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100 mr-4">
              <ExclamationCircleIcon className="h-8 w-8 text-red-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Books</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.overdueBooks || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Lendings */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Lendings</h2>
        
        {recentLendings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reader</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lend Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentLendings.map((lending: LendingItem) => (
                  <tr key={lending._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lending.bookTitle}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lending.readerName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(lending.lendDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(lending.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${lending.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                        ${lending.status === 'returned' ? 'bg-gray-100 text-gray-800' : ''}
                        ${lending.status === 'overdue' ? 'bg-red-100 text-red-800' : ''}
                      `}>
                        {lending.status.charAt(0).toUpperCase() + lending.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 italic">No recent lendings found.</p>
        )}
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/books/new" className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <div className="p-2 rounded-full bg-blue-100 mr-3">
              <PlusCircleIcon className="h-6 w-6 text-blue-500" />
            </div>
            <span className="font-medium text-blue-700">Add New Book</span>
          </Link>
          
          <Link to="/readers/new" className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <div className="p-2 rounded-full bg-green-100 mr-3">
              <PlusCircleIcon className="h-6 w-6 text-green-500" />
            </div>
            <span className="font-medium text-green-700">Add New Reader</span>
          </Link>
          
          <Link to="/lendings" className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            <div className="p-2 rounded-full bg-purple-100 mr-3">
              <SearchIcon className="h-6 w-6 text-purple-500" />
            </div>
            <span className="font-medium text-purple-700">View All Lendings</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;