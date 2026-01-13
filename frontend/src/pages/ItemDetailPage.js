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
        <div className="flex items-center justify-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="text-purple-600 hover:text-purple-700 mb-4"
          data-testid="back-button"
        >
          ← Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Images */}
          <div>
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-4">
              <img
                src={item.images[currentImage]}
                alt={item.title}
                className="w-full h-96 object-contain"
                data-testid="main-image"
              />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {item.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  onClick={() => setCurrentImage(index)}
                  className={`w-full h-16 object-cover rounded cursor-pointer border-2 ${
                    currentImage === index ? 'border-purple-600' : 'border-gray-200'
                  }`}
                  data-testid={`thumbnail-${index}`}
                />
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold mb-4 text-gray-800" data-testid="item-title">{item.title}</h1>
            <div className="mb-4">
              <span className="text-2xl text-purple-600 font-bold" data-testid="item-value">
                ₹{item.estimated_value_min} - ₹{item.estimated_value_max}
              </span>
            </div>
            <div className="space-y-3 mb-6">
              <div className="flex items-center">
                <span className="text-gray-600 w-24">Condition:</span>
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                  {item.condition}
                </span>
              </div>
              {item.category && (
                <div className="flex items-center">
                  <span className="text-gray-600 w-24">Category:</span>
                  <span className="text-gray-800">{item.category}</span>
                </div>
              )}
              <div className="flex items-center">
                <span className="text-gray-600 w-24">Owner:</span>
                <span className="text-gray-800">{item.user_name}</span>
              </div>
              <div className="flex items-center">
                <span className="text-gray-600 w-24">Location:</span>
                <span className="text-gray-800">{item.user_city || 'Not specified'}</span>
              </div>
            </div>
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">Description</h3>
              <p className="text-gray-600" data-testid="item-description">{item.description}</p>
            </div>

            {/* Barter Request */}
            {myItems.length > 0 && (
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-800 mb-3">Request Barter</h3>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-purple-500"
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
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition"
                >
                  Send Barter Request
                </button>
              </div>
            )}
            {myItems.length === 0 && (
              <div className="border-t pt-6">
                <p className="text-gray-600 mb-4">You need to list an item first to request a barter.</p>
                <button
                  onClick={() => navigate('/create-item')}
                  className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition"
                >
                  List Your Item
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Similar Items Suggestions */}
        {suggestions.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Your Items in Similar Value Range</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="suggestions-grid">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden"
                  data-testid={`suggestion-${suggestion.id}`}
                >
                  <img
                    src={suggestion.images[0]}
                    alt={suggestion.title}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-3">
                    <h4 className="font-semibold text-sm mb-2">{suggestion.title}</h4>
                    <p className="text-purple-600 text-sm font-semibold">
                      ₹{suggestion.estimated_value_min} - ₹{suggestion.estimated_value_max}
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