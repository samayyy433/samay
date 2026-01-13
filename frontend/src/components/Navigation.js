import { useNavigate } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => navigate('/')}
              className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600"
              data-testid="logo-button"
            >
              DeaLiT
            </button>
            <div className="hidden md:flex space-x-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition"
                data-testid="nav-browse"
              >
                Browse
              </button>
              <button
                onClick={() => navigate('/my-items')}
                className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition"
                data-testid="nav-my-items"
              >
                My Items
              </button>
              <button
                onClick={() => navigate('/barters')}
                className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition"
                data-testid="nav-barters"
              >
                Barters
              </button>
              <button
                onClick={() => navigate('/support')}
                className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium transition"
                data-testid="nav-support"
              >
                Support
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/create-item')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition"
              data-testid="create-item-button"
            >
              + List Item
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="text-gray-700 hover:text-purple-600"
              data-testid="profile-button"
            >
              👤 {user.name}
            </button>
            <button
              onClick={onLogout}
              className="text-red-600 hover:text-red-700 text-sm"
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