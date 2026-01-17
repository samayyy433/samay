import { useNavigate } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-gradient-to-r from-silver-400 to-silver-500 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <button 
            onClick={() => navigate('/')}
            className="text-2xl font-bold hover:text-silver-100 transition"
            data-testid="logo-button"
          >
            DeaLiT
          </button>
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => navigate('/')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-home"
            >
              Home
            </button>
            <button 
              onClick={() => navigate('/my-items')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-my-listings"
            >
              My Listings
            </button>
            <button 
              onClick={() => navigate('/barters')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-messages"
            >
              Messages
            </button>
            <button 
              onClick={() => navigate('/barters')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-my-swaps"
            >
              My Swaps
            </button>
            <button 
              onClick={() => navigate('/support')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-support"
            >
              Support
            </button>
            <button 
              onClick={() => navigate('/profile')} 
              className="hover:text-silver-100 transition font-medium" 
              data-testid="nav-profile"
            >
              Profile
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