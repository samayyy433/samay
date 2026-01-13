import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from '../components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function SupportChatPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/support/history`);
      setMessages(response.data);
      if (response.data.length > 0) {
        setIsEscalated(response.data[0].is_escalated);
      }
    } catch (error) {
      console.error('Failed to fetch support history:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userMsg = {
      id: Date.now().toString(),
      user_id: user.id,
      user_name: user.name,
      message: newMessage,
      is_from_user: true,
      timestamp: new Date().toISOString()
    };
    setMessages([...messages, userMsg]);
    setNewMessage('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/support/chat`, {
        message: newMessage
      });

      const botMsg = {
        id: Date.now().toString() + '_bot',
        user_id: user.id,
        user_name: 'DeaLiT Support Bot',
        message: response.data.message,
        is_from_user: false,
        timestamp: new Date().toISOString()
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  const escalateToCustomerCare = async () => {
    if (!window.confirm('Escalate this conversation to customer care?')) return;

    try {
      await axios.post(`${API}/support/escalate`, {
        chat_id: messages[0]?.id || 'default'
      });
      setIsEscalated(true);
      alert('Your conversation has been escalated to customer care. They will reach out to you soon.');
    } catch (error) {
      alert('Failed to escalate');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation user={user} onLogout={onLogout} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Support Chat</h1>
          {!isEscalated && messages.length > 0 && (
            <button
              onClick={escalateToCustomerCare}
              data-testid="escalate-button"
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition text-sm"
            >
              Escalate to Customer Care
            </button>
          )}
        </div>

        {isEscalated && (
          <div className="bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-lg mb-6" data-testid="escalated-notice">
            <strong>This conversation has been escalated.</strong> Customer care will reach out to you soon.
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4">
            <h2 className="text-xl font-semibold">DeaLiT Support</h2>
            <p className="text-sm opacity-90">Ask me anything about using DeaLiT!</p>
          </div>

          {/* Messages */}
          <div className="h-96 overflow-y-auto p-4 bg-gray-50" data-testid="support-messages-container">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p className="mb-4">Hi! I'm the DeaLiT support bot. How can I help you today?</p>
                <div className="text-sm text-gray-400">
                  <p>You can ask me about:</p>
                  <ul className="mt-2 space-y-1">
                    <li>• How to list items</li>
                    <li>• Making barter requests</li>
                    <li>• Using the chat feature</li>
                    <li>• Aadhaar verification</li>
                    <li>• And more!</li>
                  </ul>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`mb-4 flex ${msg.is_from_user ? 'justify-end' : 'justify-start'}`}
                  data-testid={`support-message-${msg.id}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.is_from_user
                        ? 'bg-purple-600 text-white'
                        : 'bg-white text-gray-800 border border-gray-200'
                    }`}
                  >
                    <p className="text-sm font-semibold mb-1">{msg.user_name}</p>
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start mb-4">
                <div className="bg-white text-gray-800 border border-gray-200 px-4 py-2 rounded-lg">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 bg-white border-t">
            <div className="flex space-x-2">
              <input
                type="text"
                data-testid="support-message-input"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                data-testid="support-send-button"
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SupportChatPage;