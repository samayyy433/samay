import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function HomePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = [
    { 
      name: 'Electronics', 
      value: 'electronics',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop'
    },
    { 
      name: 'Books', 
      value: 'books',
      image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop'
    },
    { 
      name: 'Furniture', 
      value: 'furniture',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop'
    },
    { 
      name: 'Fashion', 
      value: 'fashion',
      image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=400&fit=crop'
    },
    { 
      name: 'Vehicles', 
      value: 'vehicles',
      image: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=400&h=400&fit=crop'
    }
  ];

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory) params.append('category', selectedCategory);

      const response = await axios.get(`${API}/items?${params}`);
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

  const handleCategoryClick = (category) => {
    setSelectedCategory(category === selectedCategory ? '' : category);
    setTimeout(fetchItems, 100);
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Top Navigation */}
      <nav className="bg-dark-bg border-b-2 border-dark-border text-text-primary shadow-lg">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="text-2xl font-bold text-orange-primary">DeaLiT</div>
            <div className="flex items-center space-x-6">
              <button onClick={() => navigate('/')} className="hover:text-orange-primary transition font-medium" data-testid="nav-home">
                Home
              </button>
              <button onClick={() => navigate('/my-items')} className="hover:text-orange-primary transition font-medium" data-testid="nav-my-listings">
                My Listings
              </button>
              <button onClick={() => navigate('/barters')} className="hover:text-orange-primary transition font-medium" data-testid="nav-messages">
                Messages
              </button>
              <button onClick={() => navigate('/barters')} className="hover:text-orange-primary transition font-medium" data-testid="nav-my-swaps">
                My Swaps
              </button>
              <button onClick={() => navigate('/support')} className="hover:text-orange-primary transition font-medium" data-testid="nav-support">
                Support
              </button>
              <button onClick={() => navigate('/profile')} className="hover:text-orange-primary transition font-medium" data-testid="nav-profile">
                Profile
              </button>
              <button onClick={onLogout} className="ml-4 bg-orange-primary hover:bg-orange-hover text-white px-4 py-2 rounded-full font-medium transition" data-testid="logout-button">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="max-w-2xl mx-auto">
            <div className="flex space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Search items like phone, books, furniture..."
                  data-testid="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="w-full px-6 py-3 bg-dark-card border-2 border-dark-border text-text-primary rounded-full focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
                />
              </div>
              <button
                onClick={handleSearch}
                data-testid="search-button"
                className="bg-orange-primary text-white px-8 py-3 rounded-full font-semibold hover:bg-orange-hover transition shadow-lg"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Tagline */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-orange-primary mb-6">
            Someone's waste is someone else's treasure
          </h1>
          <button
            onClick={() => navigate('/create-item')}
            data-testid="list-item-button"
            className="bg-orange-primary text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-orange-hover transition shadow-lg"
          >
            + List Your Item
          </button>
        </div>

        {/* Browse Categories */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center text-orange-light mb-8">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => handleCategoryClick(cat.value)}
                className={`bg-dark-card border-2 rounded-2xl overflow-hidden hover:shadow-xl transition ${
                  selectedCategory === cat.value ? 'border-orange-primary ring-2 ring-orange-primary' : 'border-dark-border'
                }`}
                data-testid={`category-${cat.value}`}
              >
                <div className="aspect-square overflow-hidden">
                  <img 
                    src={cat.image} 
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="font-bold text-lg text-orange-light">{cat.name}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Items Near You */}
        <div>
          <h2 className="text-3xl font-bold text-center text-orange-light mb-8">Items Near You</h2>
          
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-flex space-x-2">
                <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-dark-card border-2 border-dark-border rounded-2xl">
              <p className="text-text-secondary text-lg">No items found. Try adjusting your search or category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="items-grid">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-dark-card border-2 border-dark-border rounded-2xl overflow-hidden hover:shadow-xl hover:border-orange-primary transition"
                  data-testid={`item-card-${item.id}`}
                >
                  <div className="aspect-square overflow-hidden bg-dark-bg cursor-pointer" onClick={() => navigate(`/item/${item.id}`)}>
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-1 line-clamp-1 text-text-primary">{item.title}</h3>
                    <p className="text-sm text-text-secondary mb-1">
                      {item.user_city || 'India'} - <span className="capitalize">{item.condition.replace('_', ' ')}</span>
                    </p>
                    <button
                      onClick={() => navigate(`/item/${item.id}`)}
                      data-testid={`propose-swap-${item.id}`}
                      className="w-full mt-3 bg-orange-primary text-white py-2.5 rounded-full font-bold hover:bg-orange-hover transition shadow-md"
                    >
                      Propose Swap
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* How It Works */}
        <div className="mt-20 py-16 border-t-2 border-dark-border">
          <h2 className="text-4xl font-bold text-center text-orange-light mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-24 h-24 bg-orange-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-bold shadow-lg">
                1
              </div>
              <h3 className="text-2xl font-bold text-orange-light mb-3">List Your Item</h3>
              <p className="text-text-secondary">Add your item to the app.</p>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 bg-orange-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-bold shadow-lg">
                2
              </div>
              <h3 className="text-2xl font-bold text-orange-light mb-3">Propose a Swap</h3>
              <p className="text-text-secondary">Find and offer an exchange.</p>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 bg-orange-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 text-4xl font-bold shadow-lg">
                3
              </div>
              <h3 className="text-2xl font-bold text-orange-light mb-3">Exchange & Enjoy</h3>
              <p className="text-text-secondary">Meet up and swap your items.</p>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="mt-12 pt-8 border-t border-dark-border text-center">
          <div className="flex justify-center space-x-8 text-text-secondary text-sm">
            <button className="hover:text-orange-primary">About</button>
            <button className="hover:text-orange-primary">Safety Tips</button>
            <button onClick={() => navigate('/support')} className="hover:text-orange-primary">Contact Us</button>
            <button className="hover:text-orange-primary">Privacy Policy</button>
            <button className="hover:text-orange-primary">Terms & Conditions</button>
          </div>
          <p className="text-text-muted text-sm mt-4">© 2026 DeaLiT. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
