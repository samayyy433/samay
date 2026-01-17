import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [authMethod, setAuthMethod] = useState('phone'); // 'phone' or 'email'
  
  // Phone OTP states
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpStep, setOtpStep] = useState('phone');
  const [mockOtp, setMockOtp] = useState('');
  
  // Email/Password states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestOtp = async () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/auth/request-otp?phone=${phone}`);
      setMockOtp(response.data.otp);
      setOtpStep('otp');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      setError('Please enter OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/auth/verify-otp`, { phone, otp });
      onLogin(response.data.token, response.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (isSignup && !name) {
      setError('Please enter your name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Note: This endpoint needs to be implemented in backend
      const endpoint = isSignup ? '/auth/signup' : '/auth/login';
      const data = isSignup ? { email, password, name } : { email, password };
      
      const response = await axios.post(`${API}${endpoint}`, data);
      onLogin(response.data.token, response.data.user);
    } catch (err) {
      setError(err.response?.data?.detail || `Failed to ${isSignup ? 'sign up' : 'login'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-orange-primary mb-2">
            DeaLiT
          </h1>
          <p className="text-text-secondary text-sm md:text-base">
            Someone's waste is someone else's treasure
          </p>
        </div>

        <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-6 md:p-8 shadow-xl">
          <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-6 text-center">
            {isSignup && authMethod === 'email' ? 'Create Account' : 'Welcome Back'}
          </h2>

          {/* Auth Method Toggle */}
          <div className="flex space-x-2 mb-6 bg-dark-bg border-2 border-dark-border rounded-full p-1">
            <button
              onClick={() => {
                setAuthMethod('phone');
                setError('');
              }}
              className={`flex-1 px-4 py-2.5 rounded-full font-semibold transition text-sm md:text-base ${
                authMethod === 'phone'
                  ? 'bg-orange-primary text-white shadow-md'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              data-testid="phone-auth-tab"
            >
              Phone OTP
            </button>
            <button
              onClick={() => {
                setAuthMethod('email');
                setError('');
                setOtpStep('phone');
              }}
              className={`flex-1 px-4 py-2.5 rounded-full font-semibold transition text-sm md:text-base ${
                authMethod === 'email'
                  ? 'bg-orange-primary text-white shadow-md'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
              data-testid="email-auth-tab"
            >
              Email / Password
            </button>
          </div>

          {/* Phone OTP Form */}
          {authMethod === 'phone' && (
            <>
              {otpStep === 'phone' ? (
                <div data-testid="phone-step">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        data-testid="phone-input"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        maxLength="10"
                        placeholder="Enter 10-digit mobile number"
                        className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
                      />
                    </div>

                    {error && (
                      <div className="bg-red-500/20 border-2 border-red-500 text-red-400 px-4 py-3 rounded-xl text-sm" data-testid="error-message">
                        {error}
                      </div>
                    )}

                    <button
                      onClick={requestOtp}
                      disabled={loading}
                      data-testid="request-otp-button"
                      className="w-full bg-orange-primary text-white py-3 rounded-xl font-semibold hover:bg-orange-hover transition disabled:opacity-50 shadow-lg"
                    >
                      {loading ? 'Sending...' : 'Send OTP'}
                    </button>
                  </div>
                </div>
              ) : (
                <div data-testid="otp-step">
                  {mockOtp && (
                    <div className="bg-yellow-500/20 border-2 border-yellow-500 text-yellow-400 px-4 py-3 rounded-xl mb-4 text-sm" data-testid="mock-otp-display">
                      <strong>Test OTP:</strong> {mockOtp}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-2">
                        6-Digit OTP
                      </label>
                      <input
                        type="text"
                        data-testid="otp-input"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        maxLength="6"
                        placeholder="Enter OTP"
                        className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none text-center text-2xl tracking-widest"
                      />
                    </div>

                    {error && (
                      <div className="bg-red-500/20 border-2 border-red-500 text-red-400 px-4 py-3 rounded-xl text-sm" data-testid="error-message">
                        {error}
                      </div>
                    )}

                    <button
                      onClick={verifyOtp}
                      disabled={loading}
                      data-testid="verify-otp-button"
                      className="w-full bg-orange-primary text-white py-3 rounded-xl font-semibold hover:bg-orange-hover transition disabled:opacity-50 shadow-lg"
                    >
                      {loading ? 'Verifying...' : 'Verify & Login'}
                    </button>

                    <button
                      onClick={() => {
                        setOtpStep('phone');
                        setOtp('');
                        setError('');
                      }}
                      className="w-full text-orange-primary py-2 text-sm hover:text-orange-light transition"
                      data-testid="back-button"
                    >
                      ← Change Phone Number
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Email/Password Form */}
          {authMethod === 'email' && (
            <form onSubmit={handleEmailAuth}>
              <div className="space-y-4">
                {isSignup && (
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      data-testid="name-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
                      required={isSignup}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    data-testid="email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    data-testid="password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 bg-dark-bg border-2 border-dark-border text-text-primary rounded-xl focus:ring-2 focus:ring-orange-primary focus:border-orange-primary outline-none"
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-500/20 border-2 border-red-500 text-red-400 px-4 py-3 rounded-xl text-sm" data-testid="error-message">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  data-testid="email-submit-button"
                  className="w-full bg-orange-primary text-white py-3 rounded-xl font-semibold hover:bg-orange-hover transition disabled:opacity-50 shadow-lg"
                >
                  {loading ? 'Processing...' : isSignup ? 'Create Account' : 'Login'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError('');
                  }}
                  className="w-full text-orange-primary py-2 text-sm hover:text-orange-light transition"
                  data-testid="toggle-signup-button"
                >
                  {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Note */}
        <p className="text-center text-text-muted text-xs md:text-sm mt-6">
          By continuing, you agree to DeaLiT's Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
