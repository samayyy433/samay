import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function HomePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (conditionFilter) params.append('condition', conditionFilter);

      const response = await axios.get(`${API}/items?${params}`);
      // Shuffle items for random display
      const shuffled = response.data.sort(() => Math.random() - 0.5);
      setItems(shuffled);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchItems();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-6">Find Your Treasure</h1>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            {/* Search Bar */}
            <div className="mb-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  placeholder="Search for items you want to exchange..."
                  data-testid="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
                <button
                  onClick={handleSearch}
                  data-testid="search-button"
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Condition Filter Only */}
            <div>
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                className="w-full md:w-64 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                data-testid="condition-filter"
              >
                <option value="">All Conditions</option>
                <option value="new">New</option>
                <option value="like_new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Items Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Available Items</h2>
            <p className="text-gray-600">
              {loading ? 'Loading...' : `${items.length} items`}
            </p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-flex space-x-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl">
              <p className="text-gray-500 text-lg">No items found. Try adjusting your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="items-grid">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/item/${item.id}`)}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:shadow-lg transition group"
                  data-testid={`item-card-${item.id}`}
                >
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span className="bg-gray-100 px-2 py-1 rounded-lg text-xs capitalize">
                        {item.condition.replace('_', ' ')}
                      </span>
                      <span>📍 {item.user_city || 'India'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* About Us Section */}
        <div className="mt-20 py-16 border-t border-gray-200">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">About DeaLiT</h2>
            <p className="text-xl text-gray-600 italic">"Someone's Waste Is Someone Else's Treasure"</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
            <div>
              <h3 className="text-2xl font-bold mb-4">What is DeaLiT?</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                DeaLiT is a revolutionary barter platform that transforms the way people exchange goods. Instead of money, users trade items directly with each other, making it easy to find what you need while giving away what you don't.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Our AI-powered system ensures fair exchanges by estimating item values, and our verification process guarantees safe, trustworthy transactions between users.
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-4">Why Choose DeaLiT?</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span><strong>No Money Needed:</strong> Pure barter system - exchange items directly</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span><strong>AI Value Matching:</strong> Smart technology suggests fair exchanges</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span><strong>Verified Users:</strong> Aadhaar verification for safe transactions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span><strong>Built-in Chat:</strong> Communicate directly with other users</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 font-bold mr-3">✓</span>
                  <span><strong>Eco-Friendly:</strong> Reduce waste by giving items a second life</span>
                </li>
              </ul>
            </div>
          </div>

          {/* How It Works */}
          <div>
            <h3 className="text-3xl font-bold text-center mb-10">How Bartering Works on DeaLiT</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  1
                </div>
                <h4 className="font-bold text-lg mb-2">List Your Item</h4>
                <p className="text-gray-600 text-sm">
                  Upload 6+ photos of items you want to exchange. Add title, description, and condition.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  2
                </div>
                <h4 className="font-bold text-lg mb-2">Browse & Find</h4>
                <p className="text-gray-600 text-sm">
                  Search for items you want. Click on any item to see details and photos.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  3
                </div>
                <h4 className="font-bold text-lg mb-2">Request Barter</h4>
                <p className="text-gray-600 text-sm">
                  Click "Barter" button and upload what you're offering in exchange. Owner reviews your offer.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  4
                </div>
                <h4 className="font-bold text-lg mb-2">Chat & Exchange</h4>
                <p className="text-gray-600 text-sm">
                  Once accepted, chat to finalize details. Complete Aadhaar verification and make the exchange!
                </p>
              </div>
            </div>
          </div>

          {/* Safety & Trust */}
          <div className="mt-16 bg-blue-50 border border-blue-200 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-center mb-6">Safety & Trust</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-4xl mb-3">🔒</div>
                <h4 className="font-bold mb-2">Secure Platform</h4>
                <p className="text-gray-700 text-sm">Your data is protected with industry-standard encryption</p>
              </div>
              <div>
                <div className="text-4xl mb-3">✅</div>
                <h4 className="font-bold mb-2">Verified Users</h4>
                <p className="text-gray-700 text-sm">Aadhaar verification ensures genuine user identity</p>
              </div>
              <div>
                <div className="text-4xl mb-3">💬</div>
                <h4 className="font-bold mb-2">24/7 Support</h4>
                <p className="text-gray-700 text-sm">AI-powered support bot available anytime you need help</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;