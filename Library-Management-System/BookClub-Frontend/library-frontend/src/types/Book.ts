export interface Book {
  // Book interface for library management system
  _id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: string;
  image: string;
  availableCopies: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookResponse {
  success: boolean;
  data: {
    book: Book;
  };
  message?: string;
}

export interface BooksResponse {
  success: boolean;
  data: {
    books: Book[];
    total?: number;
  };
  message?: string;
}