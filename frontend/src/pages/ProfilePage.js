import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ProfilePage({ user, onLogout, setUser }) {
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city || '');
  const [aadhaarImage, setAadhaarImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const updateProfile = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.put(`${API}/auth/profile`, null, {
        params: { name, city }
      });
      setUser(response.data);
      setMessage('Profile updated successfully!');
    } catch (error) {
      setMessage('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAadhaarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAadhaarImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAadhaar = async () => {
    if (!aadhaarImage) {
      alert('Please select an Aadhaar image');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await axios.post(`${API}/auth/upload-aadhaar`, {
        aadhaar_image: aadhaarImage
      });
      setMessage('Aadhaar uploaded successfully! Awaiting admin verification.');
      setAadhaarImage(null);
    } catch (error) {
      setMessage('Failed to upload Aadhaar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">My Profile</h1>

        {message && (
          <div className={`mb-4 p-4 rounded-lg ${message.includes('success') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`} data-testid="message">
            {message}
          </div>
        )}

        {/* Profile Info */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                data-testid="name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City (Optional)
              </label>
              <input
                type="text"
                data-testid="city-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="text"
                value={user.phone}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
              />
            </div>
            <button
              onClick={updateProfile}
              disabled={loading}
              data-testid="update-profile-button"
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </div>

        {/* Aadhaar Verification */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Aadhaar Verification</h2>
          <div className="mb-4">
            <div className={`inline-block px-3 py-1 rounded-full text-sm ${
              user.aadhaar_verified
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`} data-testid="verification-status">
              {user.aadhaar_verified ? '✓ Verified' : 'Not Verified'}
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-4">
            Upload your Aadhaar card for verification before completing deals. Admin will verify manually.
          </p>
          <div className="space-y-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleAadhaarUpload}
              data-testid="aadhaar-upload"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            {aadhaarImage && (
              <div>
                <img
                  src={aadhaarImage}
                  alt="Aadhaar preview"
                  className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-300"
                />
              </div>
            )}
            <button
              onClick={uploadAadhaar}
              disabled={loading || !aadhaarImage}
              data-testid="upload-aadhaar-button"
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Uploading...' : 'Upload Aadhaar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;