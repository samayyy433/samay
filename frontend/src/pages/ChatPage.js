import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function ChatPage({ user, onLogout }) {
  const { barterId } = useParams();
  const navigate = useNavigate();
  const [barter, setBarter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchBarterDetails();
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [barterId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchBarterDetails = async () => {
    try {
      const response = await axios.get(`${API}/barters/${barterId}`);
      setBarter(response.data);
    } catch (error) {
      console.error('Failed to fetch barter details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API}/chat/${barterId}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await axios.post(`${API}/chat/send`, {
        barter_request_id: barterId,
        message: newMessage
      });
      setNewMessage('');
      fetchMessages();
    } catch (error) {
      alert('Failed to send message');
    }
  };

  if (loading || !barter) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation user={user} onLogout={onLogout} />
        <div className="flex items-center justify-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </div>
    );
  }

  const otherUser = barter.requester_id === user.id ? barter.owner_name : barter.requester_name;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/barters')}
          className="text-purple-600 hover:text-purple-700 mb-4"
          data-testid="back-button"
        >
          ← Back to Barters
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
            <h2 className="text-xl font-semibold" data-testid="chat-header">Chat with {otherUser}</h2>
            <p className="text-sm opacity-90">
              Barter: {barter.offered_item_title} ⇄ {barter.requested_item_title}
            </p>
          </div>

          {/* Messages */}
          <div className="h-96 overflow-y-auto p-4 bg-gray-50" data-testid="messages-container">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                  data-testid={`message-${msg.id}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.sender_id === user.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <p className="text-sm font-semibold mb-1">{msg.sender_name}</p>
                    <p>{msg.message}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 bg-white border-t">
            <div className="flex space-x-2">
              <input
                type="text"
                data-testid="message-input"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                data-testid="send-button"
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                Send
              </button>
            </div>
          </form>
        </div>

        {/* Aadhaar Verification Notice */}
        <div className="mt-6 bg-blue-50 border border-blue-200 text-blue-700 p-4 rounded-lg">
          <strong>Before completing the deal:</strong> Both parties need to upload their Aadhaar card for verification. 
          Go to <button onClick={() => navigate('/profile')} className="underline font-semibold">Profile</button> to upload.
        </div>
      </div>
    </div>
  );
}

export default ChatPage;