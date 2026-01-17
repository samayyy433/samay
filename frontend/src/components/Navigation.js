import { useNavigate } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <button 
            onClick={() => navigate('/')}
            className="text-2xl font-bold hover:text-blue-100 transition"
            data-testid="logo-button"
          >
            DeaLiT
          </button>
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => navigate('/')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-home"
            >
              <span>🏠</span>
              <span className="font-medium">Home</span>
            </button>
            <button 
              onClick={() => navigate('/my-items')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-my-listings"
            >
              <span>📋</span>
              <span className="font-medium">My Listings</span>
            </button>
            <button 
              onClick={() => navigate('/barters')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-messages"
            >
              <span>💬</span>
              <span className="font-medium">Messages</span>
            </button>
            <button 
              onClick={() => navigate('/barters')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-my-swaps"
            >
              <span>🔄</span>
              <span className="font-medium">My Swaps</span>
            </button>
            <button 
              onClick={() => navigate('/support')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-support"
            >
              <span>🤖</span>
              <span className="font-medium">Support</span>
            </button>
            <button 
              onClick={() => navigate('/profile')} 
              className="flex items-center space-x-2 hover:text-blue-100 transition" 
              data-testid="nav-profile"
            >
              <span>👤</span>
              <span className="font-medium">Profile</span>
            </button>
            <button
              onClick={onLogout}
              className="ml-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full font-medium transition"
              data-testid="logout-button"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;