import { useNavigate } from 'react-router-dom';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-black flex items-center justify-center text-white font-bold text-sm">
              DL
            </div>
            <span className="text-xl font-bold">DeaLiT</span>
          </div>
          <div className="flex items-center space-x-8">
            <button className="text-gray-700 hover:text-black font-medium" data-testid="nav-home">
              Home
            </button>
            <button className="text-gray-700 hover:text-black font-medium" data-testid="nav-verified">
              Verified Listings
            </button>
            <button
              onClick={() => navigate('/login')}
              data-testid="get-started-button"
              className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-blue-700 transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Headline */}
          <div>
            <h1 className="text-7xl font-black leading-tight mb-8" style={{letterSpacing: '-0.02em'}}>
              WASTE TO<br />
              TREASURE.<br />
              EXCHANGE<br />
              REIMAGINED.
            </h1>
          </div>

          {/* Right: Description & CTA */}
          <div>
            <p className="text-xl text-gray-700 leading-relaxed mb-8">
              Join the DeaLiT community today. List what you don't need, find what you do. Our verified barter app turns everyday items into treasure through secure, peer-to-peer exchanges.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/login')}
                data-testid="start-listing-button"
                className="bg-blue-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-700 transition"
              >
                Start Listing
              </button>
              <button
                onClick={() => {
                  document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }}
                data-testid="how-it-works-button"
                className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-50 transition"
              >
                How it Works
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* How it Works Section */}
      <div id="how-it-works" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-2xl font-bold mb-4">List Your Item</h3>
              <p className="text-gray-600 leading-relaxed">
                Upload 6+ photos of items you want to exchange. Our AI estimates the value in INR automatically.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-2xl font-bold mb-4">Find & Request</h3>
              <p className="text-gray-600 leading-relaxed">
                Browse items, search what you need, and send barter requests for fair exchanges.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-2xl font-bold mb-4">Chat & Exchange</h3>
              <p className="text-gray-600 leading-relaxed">
                Once accepted, chat to finalize details. Complete Aadhaar verification and make the exchange!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-5xl font-bold text-center mb-16">Why DeaLiT?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition">
              <h3 className="text-2xl font-bold mb-3">🤖 AI-Powered Valuation</h3>
              <p className="text-gray-600 leading-relaxed">
                Smart AI estimates your item's value in INR and suggests fair matches automatically.
              </p>
            </div>
            <div className="border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition">
              <h3 className="text-2xl font-bold mb-3">✅ Verified Users</h3>
              <p className="text-gray-600 leading-relaxed">
                Aadhaar verification ensures genuine users and safe, trustworthy exchanges.
              </p>
            </div>
            <div className="border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition">
              <h3 className="text-2xl font-bold mb-3">💬 Built-in Chat</h3>
              <p className="text-gray-600 leading-relaxed">
                Real-time messaging to discuss and finalize exchange details securely.
              </p>
            </div>
            <div className="border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition">
              <h3 className="text-2xl font-bold mb-3">🎯 Smart Matching</h3>
              <p className="text-gray-600 leading-relaxed">
                Find items in similar value ranges for fair and balanced barter deals.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600">
          <p className="text-sm italic mb-2">"Someone's Waste Is Someone Else's Treasure"</p>
          <p className="text-sm">© 2026 DeaLiT. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;