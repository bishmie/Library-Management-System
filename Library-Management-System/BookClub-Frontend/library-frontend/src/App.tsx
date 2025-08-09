import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Profile from './pages/auth/Profile';
import Dashboard from './pages/dashboard/Dashboard';
import BooksPage from './pages/books/BooksPage';
import BookDetailPage from './pages/books/BookDetailPage';
import BookFormPage from './pages/books/BookFormPage';
import ReadersPage from './pages/readers/ReadersPage';
import ReaderDetailPage from './pages/readers/ReaderDetailPage';
import ReaderFormPage from './pages/readers/ReaderFormPage';
import LendingsPage from './pages/lendings/LendingsPage';
import LendingFormPage from './pages/lendings/LendingFormPage';
import LendingDetailPage from './pages/lendings/LendingDetailPage';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-gray-100">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              {/* Protected routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/profile" element={<Profile />} />
                
                {/* Book routes */}
                <Route path="/books" element={<BooksPage />} />
                <Route path="/books/:id" element={<BookDetailPage />} />
                <Route path="/books/new" element={<BookFormPage />} />
                <Route path="/books/edit/:id" element={<BookFormPage />} />
                
                {/* Reader routes */}
                <Route path="/readers" element={<ReadersPage />} />
                <Route path="/readers/:id" element={<ReaderDetailPage />} />
                <Route path="/readers/new" element={<ReaderFormPage />} />
                <Route path="/readers/edit/:id" element={<ReaderFormPage />} />
                
                {/* Lending routes */}
                <Route path="/lendings" element={<LendingsPage />} />
                <Route path="/lendings/:id" element={<LendingDetailPage />} />
                <Route path="/lendings/new" element={<LendingFormPage />} />
                
                {/* Dashboard route */}
                <Route path="/dashboard" element={<Dashboard />} />
                
                {/* Home route */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Route>
              
              {/* Redirect to login by default */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </main>
          
          <footer className="py-6 text-center text-gray-600 text-sm mt-auto border-t border-gray-200 bg-white">
            <p className="max-w-md mx-auto">© {new Date().getFullYear()} BookClub Library Management System</p>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
