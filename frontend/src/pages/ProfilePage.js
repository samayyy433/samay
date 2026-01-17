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
    <div className="min-h-screen bg-dark-bg">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-orange-primary">My Profile</h1>
          <p className="text-text-secondary mt-2">Manage your account information</p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl border-2 ${message.includes('success') ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-red-500/20 text-red-400 border-red-500'}`} data-testid="message">
            {message}
          </div>
        )}

        {/* Profile Info */}
        <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-orange-light mb-6">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">
                Name
              </label>
              <input
                type="text"
                data-testid="name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">
                City (Optional)
              </label>
              <input
                type="text"
                data-testid="city-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">
                Phone
              </label>
              <input
                type="text"
                value={user.phone}
                disabled
                className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-muted rounded-xl"
              />
            </div>
            <button
              onClick={updateProfile}
              disabled={loading}
              data-testid="update-profile-button"
              className="w-full bg-orange-primary text-white py-3 rounded-full font-semibold hover:bg-orange-hover transition disabled:opacity-50 shadow-lg"
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </div>

        {/* Aadhaar Verification */}
        <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-orange-light mb-6">Aadhaar Verification</h2>
          <div className="mb-4">
            <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border-2 ${
              user.aadhaar_verified
                ? 'bg-green-500/20 text-green-400 border-green-500'
                : 'bg-yellow-500/20 text-yellow-400 border-yellow-500'
            }`} data-testid="verification-status">
              {user.aadhaar_verified ? '✓ Verified' : 'Not Verified'}
            </span>
          </div>
          <p className="text-text-secondary mb-6">
            Upload your Aadhaar card for verification before completing deals. Admin will verify manually.
          </p>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-dark-border rounded-xl p-8 text-center hover:border-orange-primary transition">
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
                <p className="text-text-secondary font-medium">Click to upload Aadhaar</p>
              </label>
            </div>
            {aadhaarImage && (
              <div className="border-2 border-dark-border rounded-xl p-4 bg-dark-bg">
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
              className="w-full bg-orange-primary text-white py-3 rounded-full font-semibold hover:bg-orange-hover transition disabled:opacity-50 shadow-lg"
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