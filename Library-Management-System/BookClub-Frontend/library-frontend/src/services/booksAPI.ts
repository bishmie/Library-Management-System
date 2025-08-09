import axiosInstance from './axios';
import type { Book, BookResponse, BooksResponse } from '../types/Book';

export const booksAPI = {
  getAll: async (): Promise<BooksResponse> => {
    const response = await axiosInstance.get('/books');
    return response.data;
  },
  
  getById: async (id: string): Promise<BookResponse> => {
    const response = await axiosInstance.get(`/books/${id}`);
    return response.data;
  },
  
  create: async (bookData: Omit<Book, '_id'>): Promise<BookResponse> => {
    const response = await axiosInstance.post('/books', bookData);
    return response.data;
  },
  
  update: async (id: string, bookData: Partial<Book>): Promise<BookResponse> => {
    const response = await axiosInstance.put(`/books/${id}`, bookData);
    return response.data;
  },
  
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const response = await axiosInstance.delete(`/books/${id}`);
    return response.data;
  }
};