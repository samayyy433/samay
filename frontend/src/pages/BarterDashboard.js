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
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
      accepted: 'bg-orange-primary/20 text-orange-light border-orange-primary',
      rejected: 'bg-red-500/20 text-red-400 border-red-500',
      completed: 'bg-green-500/20 text-green-400 border-green-500',
      cancelled: 'bg-dark-bg text-text-muted border-dark-border'
    };
    return colors[status] || 'bg-dark-bg text-text-muted border-dark-border';
  };

  const RequestCard = ({ request, isSent }) => (
    <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-6 mb-4 hover:shadow-lg hover:border-orange-primary/50 transition" data-testid={`barter-card-${request.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <span className={`inline-block text-xs px-3 py-1 rounded-full font-semibold border-2 ${getStatusColor(request.status)} mb-3`}>
            {request.status.toUpperCase()}
          </span>
          <p className="text-text-secondary">
            {isSent ? (
              <>
                You offered <strong className="text-orange-light">{request.offered_item_title}</strong> for{' '}
                <strong className="text-orange-light">{request.requested_item_title}</strong> from{' '}
                <strong className="text-text-primary">{request.owner_name}</strong>
              </>
            ) : (
              <>
                <strong className="text-text-primary">{request.requester_name}</strong> offered{' '}
                <strong className="text-orange-light">{request.offered_item_title}</strong> for your{' '}
                <strong className="text-orange-light">{request.requested_item_title}</strong>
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
              className="flex-1 bg-orange-primary text-white py-3 rounded-full hover:bg-orange-hover transition font-semibold shadow-md"
            >
              Accept
            </button>
            <button
              onClick={() => updateStatus(request.id, 'rejected')}
              data-testid={`reject-button-${request.id}`}
              className="flex-1 bg-red-500/20 text-red-400 border-2 border-red-500 py-3 rounded-full hover:bg-red-500/30 transition font-semibold"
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
              className="flex-1 bg-orange-primary text-white py-3 rounded-full hover:bg-orange-hover transition font-semibold shadow-md"
            >
              💬 Open Chat
            </button>
            <button
              onClick={() => updateStatus(request.id, 'completed')}
              data-testid={`complete-button-${request.id}`}
              className="flex-1 bg-green-500/20 text-green-400 border-2 border-green-500 py-3 rounded-full hover:bg-green-500/30 transition font-semibold"
            >
              Complete
            </button>
          </>
        )}
        {request.status === 'pending' && isSent && (
          <button
            onClick={() => updateStatus(request.id, 'cancelled')}
            className="flex-1 bg-dark-bg text-text-secondary border-2 border-dark-border py-3 rounded-full hover:bg-dark-border transition font-semibold"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark-bg">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-orange-primary">My Swaps & Messages</h1>
          <p className="text-text-secondary mt-2">Manage your barter requests</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-6 bg-dark-card border-2 border-dark-border rounded-full p-2">
          <button
            onClick={() => setActiveTab('received')}
            data-testid="received-tab"
            className={`flex-1 px-6 py-3 rounded-full font-semibold transition ${
              activeTab === 'received'
                ? 'bg-orange-primary text-white shadow-lg'
                : 'text-text-secondary hover:text-text-primary hover:bg-dark-bg'
            }`}
          >
            Received ({receivedRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            data-testid="sent-tab"
            className={`flex-1 px-6 py-3 rounded-full font-semibold transition ${
              activeTab === 'sent'
                ? 'bg-orange-primary text-white shadow-lg'
                : 'text-text-secondary hover:text-text-primary hover:bg-dark-bg'
            }`}
          >
            Sent ({sentRequests.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex space-x-2">
              <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-3 h-3 bg-orange-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        ) : activeTab === 'received' ? (
          receivedRequests.length === 0 ? (
            <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">📥</div>
              <p className="text-text-secondary text-lg">No barter requests received yet.</p>
            </div>
          ) : (
            <div data-testid="received-requests">
              {receivedRequests.map((request) => (
                <RequestCard key={request.id} request={request} isSent={false} />
              ))}
            </div>
          )
        ) : sentRequests.length === 0 ? (
          <div className="bg-dark-card border-2 border-dark-border rounded-2xl p-12 text-center">
            <div className="text-6xl mb-4">📤</div>
            <p className="text-text-secondary text-lg">No barter requests sent yet.</p>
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