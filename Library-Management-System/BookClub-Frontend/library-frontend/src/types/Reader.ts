// Reader interface for library management system
export interface Reader {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  membershipDate: string;
  membershipStatus: 'active' | 'inactive' | 'suspended';
  borrowedBooks?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ReaderResponse {
  success: boolean;
  data: {
    reader: Reader;
  };
  message?: string;
}

export interface ReadersResponse {
  success: boolean;
  data: {
    readers: Reader[];
    total?: number;
  };
  message?: string;
}