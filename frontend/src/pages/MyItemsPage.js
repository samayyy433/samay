import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function MyItemsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyItems();
  }, []);

  const fetchMyItems = async () => {
    try {
      const response = await axios.get(`${API}/items/my`);
      setItems(response.data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      await axios.delete(`${API}/items/${itemId}`);
      setItems(items.filter((item) => item.id !== itemId));
    } catch (error) {
      alert('Failed to delete item');
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-orange-primary">My Items</h1>
            <p className="text-text-secondary mt-2">Manage your listings</p>
          </div>
          <button
            onClick={() => navigate('/create-item')}
            data-testid="add-item-button"
            className="bg-orange-primary text-white px-6 py-3 rounded-full font-semibold hover:bg-orange-hover transition shadow-lg"
          >
            + Add Item
          </button>
        </div>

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
            <div className="text-6xl mb-4">📦</div>
            <p className="text-text-secondary text-xl mb-6">You haven't listed any items yet.</p>
            <button
              onClick={() => navigate('/create-item')}
              className="bg-orange-primary text-white px-8 py-3 rounded-full font-semibold hover:bg-orange-hover transition shadow-lg"
            >
              List Your First Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="my-items-grid">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-dark-card border-2 border-dark-border rounded-2xl overflow-hidden group hover:border-orange-primary transition"
                data-testid={`my-item-${item.id}`}
              >
                <div className="aspect-square overflow-hidden bg-dark-bg">
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2 text-text-primary">{item.title}</h3>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs bg-dark-bg border border-dark-border text-text-secondary px-3 py-1 rounded-lg capitalize">
                      {item.condition.replace('_', ' ')}
                    </span>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium border-2 ${
                      item.status === 'available' 
                        ? 'bg-orange-primary/20 text-orange-light border-orange-primary' 
                        : 'bg-dark-bg text-text-muted border-dark-border'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate(`/item/${item.id}`)}
                      className="flex-1 bg-orange-primary text-white py-2.5 rounded-full hover:bg-orange-hover transition text-sm font-semibold shadow-md"
                      data-testid={`view-button-${item.id}`}
                    >
                      View
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="px-4 bg-red-500/20 text-red-400 border-2 border-red-500 py-2.5 rounded-full hover:bg-red-500/30 transition text-sm font-semibold"
                      data-testid={`delete-button-${item.id}`}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyItemsPage;