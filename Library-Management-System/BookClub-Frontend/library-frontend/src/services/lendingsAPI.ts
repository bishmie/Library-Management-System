import axiosInstance from './axios';
export interface LendingItem {
  _id: string;
  readerId: string;
  bookId: string;
  bookTitle: string;
  readerName: string;
  lendDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export interface LendingResponse {
  success: boolean;
  data: {
    lending: LendingItem;
  };
  message?: string;
}

export interface LendingsResponse {
  success: boolean;
  data: {
    lendings: LendingItem[];
    total?: number;
  };
  message?: string;
}

export const lendingsAPI = {
  getAll: async (): Promise<LendingsResponse> => {
    const response = await axiosInstance.get('/lendings');
    return response.data;
  },
  
  getActive: async (): Promise<LendingsResponse> => {
    const response = await axiosInstance.get('/lendings?status=active');
    return response.data;
  },
  
  getOverdue: async (): Promise<LendingsResponse> => {
    const response = await axiosInstance.get('/lendings?status=overdue');
    return response.data;
  },
  
  getReturned: async (): Promise<LendingsResponse> => {
    const response = await axiosInstance.get('/lendings?status=returned');
    return response.data;
  },
  
  // Note: getRecent method to dashboardAPI.ts as getRecentLendings
  
  getByReader: async (readerId: string): Promise<LendingsResponse> => {
    const response = await axiosInstance.get(`/lendings/reader/${readerId}`);
    return response.data;
  },
  
  getByBook: async (bookId: string): Promise<LendingsResponse> => {
    const response = await axiosInstance.get(`/lendings/book/${bookId}`);
    return response.data;
  },
  
  getById: async (id: string): Promise<LendingResponse> => {
    const response = await axiosInstance.get(`/lendings/${id}`);
    return response.data;
  },
  
  create: async (lendingData: {
    readerId: string;
    bookId: string;
    dueDate: string;
  }): Promise<LendingResponse> => {
    const response = await axiosInstance.post('/lendings', lendingData);
    return response.data;
  },
  
  returnBook: async (id: string): Promise<LendingResponse> => {
    const response = await axiosInstance.put(`/lendings/${id}/return`);
    return response.data;
  },
  
  sendOverdueNotification: async (readerId: string): Promise<{ success: boolean; message: string }> => {
    console.log(readerId);
    const response = await axiosInstance.post('/notifications/overdue', { readerId });
    console.log(readerId);
    return response.data;
  }
};
