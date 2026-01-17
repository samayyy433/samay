import { useNavigate } from 'react-router-dom';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2"
              data-testid="logo-button"
            >
              <div className="w-8 h-8 bg-black flex items-center justify-center text-white font-bold text-xs">
                DL
              </div>
              <span className="text-xl font-bold">DeaLiT</span>
            </button>
            <div className="hidden md:flex space-x-1">
              <button
                onClick={() => navigate('/')}
                className="text-gray-700 hover:text-black px-4 py-2 rounded-lg font-medium transition hover:bg-gray-50"
                data-testid="nav-browse"
              >
                Browse
              </button>
              <button
                onClick={() => navigate('/my-items')}
                className="text-gray-700 hover:text-black px-4 py-2 rounded-lg font-medium transition hover:bg-gray-50"
                data-testid="nav-my-items"
              >
                My Items
              </button>
              <button
                onClick={() => navigate('/barters')}
                className="text-gray-700 hover:text-black px-4 py-2 rounded-lg font-medium transition hover:bg-gray-50"
                data-testid="nav-barters"
              >
                Barters
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/support')}
              className="text-gray-700 hover:text-black px-4 py-2 rounded-lg font-medium transition hover:bg-gray-50 hidden md:block"
              data-testid="nav-support"
            >
              Support
            </button>
            <button
              onClick={() => navigate('/create-item')}
              className="bg-blue-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-blue-700 transition"
              data-testid="create-item-button"
            >
              + List Item
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center space-x-2 text-gray-700 hover:text-black px-3 py-2 rounded-lg transition hover:bg-gray-50"
              data-testid="profile-button"
            >
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center font-semibold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
            </button>
            <button
              onClick={onLogout}
              className="text-gray-600 hover:text-red-600 text-sm px-3 py-2 rounded-lg transition"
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