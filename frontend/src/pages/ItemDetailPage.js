import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ItemDetailPage({ user, onLogout }) {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [myItems, setMyItems] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    fetchItemDetails();
    fetchMyItems();
  }, [itemId]);

  const fetchItemDetails = async () => {
    try {
      const response = await axios.get(`${API}/items/${itemId}`);
      setItem(response.data);
      setCurrentImage(0);
      fetchSuggestions();
    } catch (error) {
      console.error('Failed to fetch item:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyItems = async () => {
    try {
      const response = await axios.get(`${API}/items/my`);
      setMyItems(response.data.filter((i) => i.status === 'available'));
    } catch (error) {
      console.error('Failed to fetch my items:', error);
    }
  };

  const fetchSuggestions = async () => {
    try {
      const response = await axios.get(`${API}/items/${itemId}/suggestions`);
      setSuggestions(response.data);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
  };

  const sendBarterRequest = async () => {
    if (!selectedItemId) {
      alert('Please select an item to offer');
      return;
    }

    try {
      await axios.post(`${API}/barters`, {
        offered_item_id: selectedItemId,
        requested_item_id: itemId
      });
      alert('Barter request sent successfully!');
      navigate('/barters');
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to send barter request');
    }
  };

  if (loading || !item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation user={user} onLogout={onLogout} />
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex space-x-2">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-600 hover:text-black mb-6"
          data-testid="back-button"
        >
          ← Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Images */}
          <div>
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-4">
              <div className="aspect-square">
                <img
                  src={item.images[currentImage]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  data-testid="main-image"
                />
              </div>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {item.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImage(index)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                    currentImage === index ? 'border-blue-600' : 'border-gray-200'
                  }`}
                  data-testid={`thumbnail-${index}`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <h1 className="text-4xl font-bold mb-4" data-testid="item-title">{item.title}</h1>
              <div className="mb-6">
                <span className="text-3xl text-blue-600 font-bold" data-testid="item-value">
                  ₹{item.estimated_value_min} - ₹{item.estimated_value_max}
                </span>
              </div>
              
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Condition:</span>
                  <span className="bg-gray-100 px-4 py-2 rounded-lg font-medium capitalize">
                    {item.condition.replace('_', ' ')}
                  </span>
                </div>
                {item.category && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 font-medium">Category:</span>
                    <span className="font-medium">{item.category}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Owner:</span>
                  <span className="font-medium">{item.user_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Location:</span>
                  <span className="font-medium">{item.user_city || 'India'}</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-bold text-lg mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed" data-testid="item-description">{item.description}</p>
              </div>

              {/* Barter Request */}
              {myItems.length > 0 ? (
                <div className="pt-6 border-t border-gray-200">
                  <h3 className="font-bold text-lg mb-4">Request Barter</h3>
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
                    data-testid="select-my-item"
                  >
                    <option value="">Select your item to offer</option>
                    {myItems.map((myItem) => (
                      <option key={myItem.id} value={myItem.id}>
                        {myItem.title} (₹{myItem.estimated_value_min}-{myItem.estimated_value_max})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={sendBarterRequest}
                    data-testid="send-barter-request-button"
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                  >
                    Send Barter Request
                  </button>
                </div>
              ) : (
                <div className="pt-6 border-t border-gray-200">
                  <p className="text-gray-600 mb-4">List an item first to request a barter.</p>
                  <button
                    onClick={() => navigate('/create-item')}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                  >
                    List Your Item
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold mb-6">Your Items in Similar Range</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4" data-testid="suggestions-grid">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:shadow-lg transition"
                  data-testid={`suggestion-${suggestion.id}`}
                >
                  <div className="aspect-square">
                    <img
                      src={suggestion.images[0]}
                      alt={suggestion.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <h4 className="font-semibold text-sm mb-1 line-clamp-1">{suggestion.title}</h4>
                    <p className="text-blue-600 text-sm font-bold">
                      ₹{suggestion.estimated_value_min} - {suggestion.estimated_value_max}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ItemDetailPage;