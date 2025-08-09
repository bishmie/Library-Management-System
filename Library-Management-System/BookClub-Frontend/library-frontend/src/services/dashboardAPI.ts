import axiosInstance from './axios';

export interface DashboardStats {
  totalBooks: number;
  totalReaders: number;
  activeLendings: number;
  overdueBooks: number;
  recentLendings?: LendingItem[];
}

export interface LendingItem {
  _id: string;
  bookId: string;
  bookTitle: string;
  readerId: string;
  readerName: string;
  lendDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export const dashboardAPI = {
  getStats: async (): Promise<{ success: boolean; data: DashboardStats }> => {
    const response = await axiosInstance.get('/dashboard/stats');
    return response.data;
  },
  
  getRecentLendings: async (limit: number = 5): Promise<{ success: boolean; data: { lendings: LendingItem[] } }> => {
    const response = await axiosInstance.get(`/dashboard/recent-lendings?limit=${limit}`);
    return response.data;
  }
};