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
      pending: 'bg-yellow-100 text-yellow-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-gray-100 text-gray-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const RequestCard = ({ request, isSent }) => (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4" data-testid={`barter-card-${request.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusColor(request.status)}`}>
              {request.status}
            </span>
          </div>
          <p className="text-gray-600 text-sm">
            {isSent ? (
              <>
                You offered <strong>{request.offered_item_title}</strong> for{' '}
                <strong>{request.requested_item_title}</strong> from{' '}
                <strong>{request.owner_name}</strong>
              </>
            ) : (
              <>
                <strong>{request.requester_name}</strong> offered{' '}
                <strong>{request.offered_item_title}</strong> for your{' '}
                <strong>{request.requested_item_title}</strong>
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
              className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition"
            >
              Accept
            </button>
            <button
              onClick={() => updateStatus(request.id, 'rejected')}
              data-testid={`reject-button-${request.id}`}
              className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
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
              className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition"
            >
              Open Chat
            </button>
            <button
              onClick={() => updateStatus(request.id, 'completed')}
              data-testid={`complete-button-${request.id}`}
              className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
            >
              Mark Complete
            </button>
          </>
        )}
        {request.status === 'pending' && isSent && (
          <button
            onClick={() => updateStatus(request.id, 'cancelled')}
            className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition"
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

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Barter Dashboard</h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('received')}
            data-testid="received-tab"
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'received'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Received ({receivedRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            data-testid="sent-tab"
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'sent'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Sent ({sentRequests.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : activeTab === 'received' ? (
          receivedRequests.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-500">No barter requests received yet.</p>
            </div>
          ) : (
            <div data-testid="received-requests">
              {receivedRequests.map((request) => (
                <RequestCard key={request.id} request={request} isSent={false} />
              ))}
            </div>
          )
        ) : sentRequests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">No barter requests sent yet.</p>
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