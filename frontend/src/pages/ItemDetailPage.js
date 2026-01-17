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
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [showBarterForm, setShowBarterForm] = useState(false);
  const [barterItem, setBarterItem] = useState({
    title: '',
    description: '',
    condition: 'good',
    category: ''
  });
  const [barterImages, setBarterImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, [itemId]);

  const fetchItemDetails = async () => {
    try {
      const response = await axios.get(`${API}/items/${itemId}`);
      setItem(response.data);
      setCurrentImage(0);
    } catch (error) {
      console.error('Failed to fetch item:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBarterImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (barterImages.length + files.length > 10) {
      alert('Maximum 10 images allowed');
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBarterImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeBarterImage = (index) => {
    setBarterImages((prev) => prev.filter((_, i) => i !== index));
  };

  const sendBarterRequest = async () => {
    if (!barterItem.title || !barterItem.description) {
      alert('Please fill in all required fields');
      return;
    }

    if (barterImages.length < 6) {
      alert('Please upload at least 6 images of your item');
      return;
    }

    setSubmitting(true);

    try {
      // First create the item user is offering
      const itemResponse = await axios.post(`${API}/items`, {
        ...barterItem,
        images: barterImages
      });

      const offeredItemId = itemResponse.data.id;

      // Then create barter request
      await axios.post(`${API}/barters`, {
        offered_item_id: offeredItemId,
        requested_item_id: itemId
      });

      alert('Barter request sent successfully!');
      navigate('/barters');
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to send barter request');
    } finally {
      setSubmitting(false);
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

        {!showBarterForm ? (
          // Item Details View
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                <h1 className="text-4xl font-bold mb-6" data-testid="item-title">{item.title}</h1>
                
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

                <div className="mb-8">
                  <h3 className="font-bold text-lg mb-3">Description</h3>
                  <p className="text-gray-700 leading-relaxed" data-testid="item-description">{item.description}</p>
                </div>

                {/* Barter Button */}
                <button
                  onClick={() => setShowBarterForm(true)}
                  data-testid="barter-button"
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition"
                >
                  🔄 Barter This Item
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Barter Form View
          <div className="max-w-4xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-2xl p-8">
              <div className="mb-6">
                <button
                  onClick={() => setShowBarterForm(false)}
                  className="text-gray-600 hover:text-black mb-4"
                >
                  ← Back to Item
                </button>
                <h2 className="text-3xl font-bold">What Are You Offering?</h2>
                <p className="text-gray-600 mt-2">Upload your item to barter for <strong>{item.title}</strong></p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Item Title *
                  </label>
                  <input
                    type="text"
                    data-testid="barter-title-input"
                    value={barterItem.title}
                    onChange={(e) => setBarterItem({ ...barterItem, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Samsung Galaxy S21"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    data-testid="barter-description-input"
                    value={barterItem.description}
                    onChange={(e) => setBarterItem({ ...barterItem, description: e.target.value })}
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="Describe what you're offering..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Condition *
                    </label>
                    <select
                      data-testid="barter-condition-select"
                      value={barterItem.condition}
                      onChange={(e) => setBarterItem({ ...barterItem, condition: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="new">New</option>
                      <option value="like_new">Like New</option>
                      <option value="good">Good</option>
                      <option value="fair">Fair</option>
                      <option value="poor">Poor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Category (Optional)
                    </label>
                    <input
                      type="text"
                      data-testid="barter-category-input"
                      value={barterItem.category}
                      onChange={(e) => setBarterItem({ ...barterItem, category: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., Electronics"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Photos * (Minimum 6, Maximum 10)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition">
                    <input
                      type="file"
                      data-testid="barter-image-upload"
                      multiple
                      accept="image/*"
                      onChange={handleBarterImageUpload}
                      className="hidden"
                      id="barter-image-upload"
                    />
                    <label htmlFor="barter-image-upload" className="cursor-pointer">
                      <div className="text-4xl mb-2">📷</div>
                      <p className="text-gray-600 font-medium">Click to upload images</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {barterImages.length} / 10 uploaded (Min: 6)
                      </p>
                    </label>
                  </div>
                </div>

                {barterImages.length > 0 && (
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                    {barterImages.map((img, index) => (
                      <div key={index} className="relative group aspect-square">
                        <img
                          src={img}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => removeBarterImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition font-bold"
                          data-testid={`remove-barter-image-${index}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl text-sm">
                  <strong>🤖 AI Powered:</strong> Our AI will estimate your item's value to ensure fair exchange
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={sendBarterRequest}
                    disabled={submitting}
                    data-testid="send-barter-request-button"
                    className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {submitting ? 'Sending Request...' : 'Send Barter Request'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBarterForm(false)}
                    className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-medium"
                    data-testid="cancel-barter-button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ItemDetailPage;