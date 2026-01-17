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
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold">My Items</h1>
            <p className="text-gray-600 mt-2">Manage your listings</p>
          </div>
          <button
            onClick={() => navigate('/create-item')}
            data-testid="add-item-button"
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
          >
            + Add Item
          </button>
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
            <div className="text-6xl mb-4">📦</div>
            <p className="text-gray-500 text-xl mb-6">You haven't listed any items yet.</p>
            <button
              onClick={() => navigate('/create-item')}
              className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              List Your First Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="my-items-grid">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-2xl overflow-hidden group"
                data-testid={`my-item-${item.id}`}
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
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-blue-600 font-bold text-sm">
                      ₹{item.estimated_value_min} - ₹{item.estimated_value_max}
                    </span>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-lg capitalize">
                      {item.condition.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mb-3">
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      item.status === 'available' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate(`/item/${item.id}`)}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition text-sm font-medium"
                      data-testid={`view-button-${item.id}`}
                    >
                      View
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="px-4 bg-red-50 text-red-600 border border-red-200 py-2 rounded-xl hover:bg-red-100 transition text-sm font-medium"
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