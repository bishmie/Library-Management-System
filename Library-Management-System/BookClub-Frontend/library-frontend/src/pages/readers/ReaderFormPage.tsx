import { useParams, Link } from 'react-router-dom';
import ReaderForm from '../../components/readers/ReaderForm';

const ReaderFormPage = () => {
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link 
          to="/readers" 
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Readers
        </Link>
      </div>
      
      <ReaderForm id={id} />
    </div>
  );
};

export default ReaderFormPage;