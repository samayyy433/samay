import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function BarterDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('received');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const [sent, received] = await Promise.all([
        axios.get(`${API}/barters/sent`),
        axios.get(`${API}/barters/received`)
      ]);
      setSentRequests(sent.data);
      setReceivedRequests(received.data);
    } catch (error) {
      console.error('Failed to fetch barter requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (barterId, status) => {
    try {
      await axios.put(`${API}/barters/${barterId}/status`, { status });
      fetchRequests();
      alert(`Barter request ${status}!`);
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      accepted: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
      completed: 'bg-blue-100 text-blue-700 border-blue-200',
      cancelled: 'bg-gray-100 text-gray-700 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const RequestCard = ({ request, isSent }) => (
    <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 mb-4 hover:shadow-md transition" data-testid={`barter-card-${request.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <span className={`inline-block text-xs px-3 py-1 rounded-full font-semibold border-2 ${getStatusColor(request.status)} mb-3`}>
            {request.status.toUpperCase()}
          </span>
          <p className="text-gray-700">
            {isSent ? (
              <>
                You offered <strong className="text-blue-600">{request.offered_item_title}</strong> for{' '}
                <strong className="text-blue-600">{request.requested_item_title}</strong> from{' '}
                <strong className="text-black">{request.owner_name}</strong>
              </>
            ) : (
              <>
                <strong className="text-black">{request.requester_name}</strong> offered{' '}
                <strong className="text-blue-600">{request.offered_item_title}</strong> for your{' '}
                <strong className="text-blue-600">{request.requested_item_title}</strong>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex space-x-2">
        {!isSent && request.status === 'pending' && (
          <>
            <button
              onClick={() => updateStatus(request.id, 'accepted')}
              data-testid={`accept-button-${request.id}`}
              className="flex-1 bg-green-600 text-white py-3 rounded-full hover:bg-green-700 transition font-semibold"
            >
              Accept
            </button>
            <button
              onClick={() => updateStatus(request.id, 'rejected')}
              data-testid={`reject-button-${request.id}`}
              className="flex-1 bg-red-50 text-red-600 border-2 border-red-200 py-3 rounded-full hover:bg-red-100 transition font-semibold"
            >
              Reject
            </button>
          </>
        )}
        {request.status === 'accepted' && (
          <>
            <button
              onClick={() => navigate(`/chat/${request.id}`)}
              data-testid={`chat-button-${request.id}`}
              className="flex-1 bg-blue-600 text-white py-3 rounded-full hover:bg-blue-700 transition font-semibold"
            >
              💬 Open Chat
            </button>
            <button
              onClick={() => updateStatus(request.id, 'completed')}
              data-testid={`complete-button-${request.id}`}
              className="flex-1 bg-green-600 text-white py-3 rounded-full hover:bg-green-700 transition font-semibold"
            >
              Complete
            </button>
          </>
        )}
        {request.status === 'pending' && isSent && (
          <button
            onClick={() => updateStatus(request.id, 'cancelled')}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-full hover:bg-gray-200 transition font-semibold"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-blue-600">My Swaps & Messages</h1>
          <p className="text-gray-600 mt-2">Manage your barter requests</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-6 bg-white border-2 border-gray-200 rounded-full p-2">
          <button
            onClick={() => setActiveTab('received')}
            data-testid="received-tab"
            className={`flex-1 px-6 py-3 rounded-full font-semibold transition ${
              activeTab === 'received'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Received ({receivedRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            data-testid="sent-tab"
            className={`flex-1 px-6 py-3 rounded-full font-semibold transition ${
              activeTab === 'sent'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Sent ({sentRequests.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex space-x-2">
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : activeTab === 'received' ? (
          receivedRequests.length === 0 ? (
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">📥</div>
              <p className="text-gray-500 text-lg">No barter requests received yet.</p>
            </div>
          ) : (
            <div data-testid="received-requests">
              {receivedRequests.map((request) => (
                <RequestCard key={request.id} request={request} isSent={false} />
              ))}
            </div>
          )
        ) : sentRequests.length === 0 ? (
          <div className="bg-white border-2 border-gray-200 rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">📤</div>
            <p className="text-gray-500 text-lg">No barter requests sent yet.</p>
          </div>
        ) : (
          <div data-testid="sent-requests">
            {sentRequests.map((request) => (
              <RequestCard key={request.id} request={request} isSent={true} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BarterDashboard;