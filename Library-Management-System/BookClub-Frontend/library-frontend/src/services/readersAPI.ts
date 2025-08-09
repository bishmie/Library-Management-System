import axiosInstance from "./axios";
import type { Reader, ReaderResponse, ReadersResponse } from "../types/Reader";

// validate incoming reader data
const validateReaderData = (data: Partial<Reader>, isUpdate = false): string[] => {
  const errors: string[] = [];
  if (!isUpdate) {
    if (!data.name?.trim()) errors.push("Name is required");
    if (!data.email?.trim()) errors.push("Email is required");
    if (!data.membershipDate) errors.push("Membership date is required");
    if (!data.membershipStatus) errors.push("Membership status is required");
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("Invalid email format");
  }
  if (data.membershipStatus && !["active", "inactive", "suspended"].includes(data.membershipStatus)) {
    errors.push("Invalid membership status");
  }
  if (data.phone && !/^\+?[0-9\s-()]{8,20}$/.test(data.phone.trim())) {
    errors.push("Invalid phone number format");
  }
  
  console.log('Validation errors:', errors);
  console.log('Validated data:', data);
  
  return errors;
};


//  validation
const prepareReaderData = (data: Partial<Reader>, isUpdate = false) => {
  // Ensure borrowedBooks is an array if present, or remove it if empty
  if (data.borrowedBooks) {
    if (!Array.isArray(data.borrowedBooks)) {
      data.borrowedBooks = [];
    }
  }
  
  const errors = validateReaderData(data, isUpdate);
  if (errors.length > 0) {
    const error = new Error("Validation failed");
    (error as any).errors = errors; // attach error details
    throw error;
  }
  
  console.log('Prepared data', data);
  return data;
};

export const readersAPI = {
  getAll: async (): Promise<ReadersResponse> => {
    const res = await axiosInstance.get("/readers");
    return res.data;
  },

  getById: async (id: string): Promise<ReaderResponse> => {
    const res = await axiosInstance.get(`/readers/${id}`);
    return res.data;
  },

  create: async (readerData: Omit<Reader, "_id">): Promise<ReaderResponse> => {
    try {
      // Make a copy of the data to avoid modifying the original
      const dataCopy = { ...readerData };
      
      // Ensure required fields are present and properly formatted
      if (!dataCopy.borrowedBooks || !Array.isArray(dataCopy.borrowedBooks)) {
        dataCopy.borrowedBooks = [];
      }
      
      // Format the date properly
      if (dataCopy.membershipDate) {
        // Ensure it's in YYYY-MM-DD format
        if (dataCopy.membershipDate.includes('T')) {
          dataCopy.membershipDate = dataCopy.membershipDate.split('T')[0];
        }
      } else {
        dataCopy.membershipDate = new Date().toISOString().split('T')[0];
      }
      
      // Ensure membership status is valid
      if (!dataCopy.membershipStatus || !['active', 'inactive', 'suspended'].includes(dataCopy.membershipStatus)) {
        dataCopy.membershipStatus = 'active';
      }
      
      // Now prepare the data
      const prepared = prepareReaderData(dataCopy, false);
      console.log('Final data being sent to API:', JSON.stringify(prepared, null, 2));
      
      const res = await axiosInstance.post("/readers", prepared);
      return res.data;
    } catch (error: any) {
      console.error('Error creating reader:', error);
      if (error.response) {
        console.error('Server response:', error.response.status, error.response.data);
      }
      throw error;
    }
  },

  update: async (id: string, readerData: Partial<Reader>): Promise<ReaderResponse> => {
    if (!id) throw new Error("Reader ID is required for update");
    const prepared = prepareReaderData(readerData, true);
    const res = await axiosInstance.put(`/readers/${id}`, prepared);
    return res.data;
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await axiosInstance.delete(`/readers/${id}`);
    return res.data;
  },
};
