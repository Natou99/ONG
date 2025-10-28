import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Search from './pages/Search';
import Discussions from './pages/Discussions';
import NGOs from './pages/NGOs';
import Tools from './pages/Tools';
import Statistics from './pages/Statistics';
import Localization from './pages/Localization';
import Forms from './pages/Forms';
import VIP from './pages/VIP';
import Admin from './pages/Admin';
import Profile from './pages/Profile';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} />;
      case 'auth':
        return <Auth onNavigate={setCurrentPage} />;
      case 'search':
        return <Search />;
      case 'discussions':
        return <Discussions />;
      case 'ngos':
        return <NGOs />;
      case 'tools':
        return <Tools />;
      case 'statistics':
        return <Statistics />;
      case 'localization':
        return <Localization />;
      case 'forms':
        return <Forms />;
      case 'vip':
        return <VIP />;
      case 'admin':
        return <Admin />;
      case 'profile':
        return <Profile />;
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
          {renderPage()}
        </Layout>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
