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

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-blue-600">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account information</p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl border-2 ${message.includes('success') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`} data-testid="message">
            {message}
          </div>
        )}

        {/* Profile Info */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-blue-600 mb-6">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                data-testid="name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City (Optional)
              </label>
              <input
                type="text"
                data-testid="city-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="text"
                value={user.phone}
                disabled
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500"
              />
            </div>
            <button
              onClick={updateProfile}
              disabled={loading}
              data-testid="update-profile-button"
              className="w-full bg-blue-600 text-white py-3 rounded-full font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </div>

        {/* Aadhaar Verification */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-blue-600 mb-6">Aadhaar Verification</h2>
          <div className="mb-4">
            <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border-2 ${
              user.aadhaar_verified
                ? 'bg-green-100 text-green-700 border-green-200'
                : 'bg-yellow-100 text-yellow-700 border-yellow-200'
            }`} data-testid="verification-status">
              {user.aadhaar_verified ? '✓ Verified' : 'Not Verified'}
            </span>
          </div>
          <p className="text-gray-600 mb-6">
            Upload your Aadhaar card for verification before completing deals. Admin will verify manually.
          </p>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition">
              <input
                type="file"
                accept="image/*"
                onChange={handleAadhaarUpload}
                data-testid="aadhaar-upload"
                className="hidden"
                id="aadhaar-upload"
              />
              <label htmlFor="aadhaar-upload" className="cursor-pointer">
                <div className="text-4xl mb-2">🎫</div>
                <p className="text-gray-600 font-medium">Click to upload Aadhaar</p>
              </label>
            </div>
            {aadhaarImage && (
              <div className="border-2 border-gray-200 rounded-xl p-4">
                <img
                  src={aadhaarImage}
                  alt="Aadhaar preview"
                  className="w-full max-w-md mx-auto rounded-lg"
                />
              </div>
            )}
            <button
              onClick={uploadAadhaar}
              disabled={loading || !aadhaarImage}
              data-testid="upload-aadhaar-button"
              className="w-full bg-blue-600 text-white py-3 rounded-full font-semibold hover:bg-blue-700 transition disabled:opacity-50"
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