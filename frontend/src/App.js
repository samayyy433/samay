import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import LoginPage from './pages/LoginPage';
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

// Axios interceptor for auth token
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-pink-500 to-orange-500">
        <div className="text-white text-2xl font-bold">Loading DeaLiT...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={!user ? <LoginPage onLogin={login} /> : <Navigate to="/" />}
        />
        <Route
          path="/"
          element={user ? <HomePage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/my-items"
          element={user ? <MyItemsPage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/create-item"
          element={user ? <CreateItemPage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/item/:itemId"
          element={user ? <ItemDetailPage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/barters"
          element={user ? <BarterDashboard user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/chat/:barterId"
          element={user ? <ChatPage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route
          path="/profile"
          element={user ? <ProfilePage user={user} onLogout={logout} setUser={setUser} /> : <Navigate to="/login" />}
        />
        <Route
          path="/support"
          element={user ? <SupportChatPage user={user} onLogout={logout} /> : <Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;