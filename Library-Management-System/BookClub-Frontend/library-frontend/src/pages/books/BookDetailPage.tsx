import { useParams } from 'react-router-dom';
import BookDetail from '../../components/books/BookDetail';

const BookDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  
  if (!id) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4">
          <p>Error: Book ID is missing</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <BookDetail id={id} />
    </div>
  );
};

export default BookDetailPage;