import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import MyItemsPage from './pages/MyItemsPage';
import CreateItemPage from './pages/CreateItemPage';
import ItemDetailPage from './pages/ItemDetailPage';
import BarterDashboard from './pages/BarterDashboard';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import SupportChatPage from './pages/SupportChatPage';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await axios.get(`${API}/auth/me`);
        setUser(response.data);
      } catch (error) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/landing" element={!user ? <LandingPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!user ? <LoginPage onLogin={login} /> : <Navigate to="/" />} />
        <Route path="/" element={user ? <HomePage user={user} onLogout={logout} /> : <Navigate to="/landing" />} />
        <Route path="/my-items" element={user ? <MyItemsPage user={user} onLogout={logout} /> : <Navigate to="/login" />} />
        <Route path="/create-item" element={user ? <CreateItemPage user={user} onLogout={logout} /> : <Navigate to="/login" />} />
        <Route path="/item/:itemId" element={user ? <ItemDetailPage user={user} onLogout={logout} /> : <Navigate to="/login" />} />
        <Route path="/barters" element={user ? <BarterDashboard user={user} onLogout={logout} /> : <Navigate to="/login" />} />
        <Route path="/chat/:barterId" element={user ? <ChatPage user={user} onLogout={logout} /> : <Navigate to="/login" />} />
        <Route path="/profile" element={user ? <ProfilePage user={user} onLogout={logout} setUser={setUser} /> : <Navigate to="/login" />} />
        <Route path="/support" element={user ? <SupportChatPage user={user} onLogout={logout} /> : <Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;