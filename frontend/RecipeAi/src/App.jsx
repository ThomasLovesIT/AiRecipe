import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import { Loader2 } from 'lucide-react';

// Pages
import LoginPage from './pages/LoginPage';
import GeneratorPage from './pages/GeneratorPage';

// Temporary placeholders for unbuilt pages to prevent crashing
const CookbookPage = () => <div className="p-8 text-center dark:text-white">Cookbook Page Coming Soon</div>;
const ProfilePage = () => <div className="p-8 text-center dark:text-white">Profile Page Coming Soon</div>;
const RecipeDetailPage = () => <div className="p-8 text-center dark:text-white">Recipe Detail Coming Soon</div>;

// Auth Guard Component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      {/* Global Notifications */}
      <Toaster 
        position="top-center" 
        toastOptions={{
          style: {
            background: '#3f3f46', // zinc-700
            color: '#fff',
            borderRadius: '12px',
          },
        }} 
      />
      
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <GeneratorPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/cookbook" 
          element={
            <ProtectedRoute>
              <CookbookPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/recipes/:id" 
          element={
            <ProtectedRoute>
              <RecipeDetailPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}