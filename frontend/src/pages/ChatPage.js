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
    const interval = setInterval(fetchMessages, 3000);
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

  const otherUser = barter.requester_id === user.id ? barter.owner_name : barter.requester_name;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate('/barters')}
          className="text-blue-600 hover:text-blue-700 mb-6 font-medium"
          data-testid="back-button"
        >
          ← Back to My Swaps
        </button>

        <div className="bg-white border-2 border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          {/* Header */}
          <div className="bg-blue-600 text-white p-6">
            <h2 className="text-2xl font-bold" data-testid="chat-header">Chat with {otherUser}</h2>
            <p className="text-blue-100 text-sm mt-1">
              {barter.offered_item_title} ⇄ {barter.requested_item_title}
            </p>
          </div>

          {/* Messages */}
          <div className="h-[500px] overflow-y-auto p-6 bg-gray-50" data-testid="messages-container">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-20">
                <div className="text-5xl mb-3">💬</div>
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                  data-testid={`message-${msg.id}`}
                >
                  <div
                    className={`max-w-sm px-4 py-3 rounded-2xl ${
                      msg.sender_id === user.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border-2 border-gray-200 text-gray-800'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1 opacity-75">{msg.sender_name}</p>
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
          <form onSubmit={sendMessage} className="p-4 bg-white border-t-2 border-gray-200">
            <div className="flex space-x-3">
              <input
                type="text"
                data-testid="message-input"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <button
                type="submit"
                data-testid="send-button"
                className="bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 transition font-semibold"
              >
                Send
              </button>
            </div>
          </form>
        </div>

        {/* Aadhaar Notice */}
        <div className="mt-6 bg-blue-50 border-2 border-blue-200 text-blue-700 p-6 rounded-2xl">
          <strong className="block mb-2">🔒 Before completing the deal:</strong>
          <p>Both parties need to upload their Aadhaar card for verification. Go to{' '}
            <button onClick={() => navigate('/profile')} className="underline font-semibold hover:text-blue-800">
              Profile
            </button> to upload.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;