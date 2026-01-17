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
        user_name: 'DeaLiT Support',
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

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-blue-600">Support Chat</h1>
            <p className="text-gray-600 mt-2">Get help from our AI assistant</p>
          </div>
          {!isEscalated && messages.length > 0 && (
            <button
              onClick={escalateToCustomerCare}
              data-testid="escalate-button"
              className="bg-orange-500 text-white px-5 py-3 rounded-full hover:bg-orange-600 transition font-semibold"
            >
              Escalate to Human
            </button>
          )}
        </div>

        {isEscalated && (
          <div className="bg-orange-50 border-2 border-orange-200 text-orange-700 p-4 rounded-xl mb-6" data-testid="escalated-notice">
            <strong>Escalated to Customer Care</strong> - We'll reach out to you soon!
          </div>
        )}

        <div className="bg-white border-2 border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          {/* Header */}
          <div className="bg-blue-600 text-white p-6">
            <h2 className="text-2xl font-bold">🤖 DeaLiT Support Bot</h2>
            <p className="text-blue-100 text-sm mt-1">Ask me anything about using DeaLiT!</p>
          </div>

          {/* Messages */}
          <div className="h-[500px] overflow-y-auto p-6 bg-gray-50" data-testid="support-messages-container">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                <div className="text-6xl mb-4">👋</div>
                <p className="text-xl mb-4 font-semibold">Hi! I'm here to help!</p>
                <div className="text-left max-w-md mx-auto bg-white border-2 border-gray-200 rounded-2xl p-6">
                  <p className="font-semibold mb-3">I can help you with:</p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>✓ How to list items</li>
                    <li>✓ Making barter requests</li>
                    <li>✓ Using the chat feature</li>
                    <li>✓ Aadhaar verification</li>
                    <li>✓ Understanding AI value estimates</li>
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
                    className={`max-w-lg px-4 py-3 rounded-2xl ${
                      msg.is_from_user
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border-2 border-gray-200 text-gray-800'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1 opacity-75">{msg.user_name}</p>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start mb-4">
                <div className="bg-white border-2 border-gray-200 px-4 py-3 rounded-2xl">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 bg-white border-t-2 border-gray-200">
            <div className="flex space-x-3">
              <input
                type="text"
                data-testid="support-message-input"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading}
                data-testid="support-send-button"
                className="bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 transition font-semibold disabled:opacity-50"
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