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

