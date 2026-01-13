# DeaLiT - Barter System Platform

**"Someone's Waste Is Someone Else's Treasure"**

DeaLiT is a modern barter system platform where users can exchange items with AI-powered value estimation and smart matching.

## 🎯 Features

### 1. **Phone OTP Authentication**
- Secure login/signup using phone number and OTP
- Mock OTP system for MVP (displays OTP on screen)
- No password required - seamless authentication

### 2. **Smart Item Listing**
- Upload items with minimum 6 high-quality images (base64 storage)
- AI-powered value estimation in INR using OpenAI GPT-5.2
- Automatic price range calculation based on:
  - Item title and description
  - Condition (new, like new, good, fair, poor)
  - Category
  - AI analysis

### 3. **Intelligent Barter System**
- Browse items with advanced filters:
  - Value range (₹)
  - Condition
  - Location (city)
  - Search by keywords
- Smart suggestions: AI matches your items with similar-value items
- Send barter requests offering your item for another user's item
- Accept/Reject requests
- Track status: pending, accepted, rejected, completed, cancelled

### 4. **Built-in Chat System**
- Real-time messaging between users with accepted barters
- Chat history stored in database
- Auto-refresh every 3 seconds
- User-friendly chat interface

### 5. **Aadhaar Verification**
- Users upload Aadhaar card before deal completion
- Manual verification by admin (you)
- Ensures genuine users and trust in the platform

### 6. **AI Support Chatbot**
- 24/7 AI-powered support using OpenAI GPT-5.2
- Answers questions about:
  - How to list items
  - Making barter requests
  - Using chat features
  - Aadhaar verification
  - General platform queries
- Escalate to customer care (you) when needed

### 7. **User Dashboard**
- My Items: View and manage your listings
- Barter Requests: Sent and received requests
- Profile Management: Update name, city, and Aadhaar
- Support Chat: Get help anytime

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **MongoDB** - NoSQL database with Motor async driver
- **OpenAI GPT-5.2** - AI value estimation and chatbot
- **emergentintegrations** - Unified LLM integration library
- **JWT** - Secure authentication
- **bcrypt** - Password hashing (for future extensions)

### Frontend
- **React 19** - Latest React with hooks
- **React Router** - Navigation
- **Tailwind CSS** - Modern, responsive UI
- **Axios** - HTTP client
- **shadcn/ui** - Beautiful UI components

## 📁 Project Structure

```
/app/
├── backend/
│   ├── server.py           # Main FastAPI application
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React app with routing
│   │   ├── pages/         # All page components
│   │   │   ├── LoginPage.js
│   │   │   ├── HomePage.js
│   │   │   ├── CreateItemPage.js
│   │   │   ├── MyItemsPage.js
│   │   │   ├── ItemDetailPage.js
│   │   │   ├── BarterDashboard.js
│   │   │   ├── ChatPage.js
│   │   │   ├── ProfilePage.js
│   │   │   └── SupportChatPage.js
│   │   └── components/
│   │       └── Navigation.js
│   ├── package.json       # Node dependencies
│   └── .env              # Frontend config
└── README.md             # This file
```

## 🚀 Getting Started

### Prerequisites
- The app is already set up and running!
- Backend: `http://localhost:8001`
- Frontend: `http://localhost:3000`

### Environment Variables

**Backend (.env)**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
EMERGENT_LLM_KEY=sk-emergent-8199b4a08Ae8978B9C
JWT_SECRET=dealit-secret-key-change-in-production
```

**Frontend (.env)**
```
REACT_APP_BACKEND_URL=https://app-forge-830.preview.emergentagent.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

## 🎮 How to Use

### For Users:

1. **Sign Up/Login**
   - Enter your 10-digit phone number
   - Receive OTP (displayed on screen for testing)
   - Enter OTP to login/register

2. **List Your Item**
   - Click "+ List Item"
   - Fill in title, description, condition, category
   - Upload minimum 6 images
   - AI automatically estimates value in INR
   - Submit listing

3. **Browse & Barter**
   - Browse available items
   - Use filters to find items in your value range
   - View item details and AI-suggested matches
   - Select your item to offer and send barter request

4. **Accept/Reject Requests**
   - Go to "Barters" dashboard
   - View received requests
   - Accept or reject based on offer

5. **Chat & Complete**
   - Once accepted, chat unlocks
   - Discuss exchange details
   - Upload Aadhaar in Profile for verification
   - Mark deal as completed

6. **Get Support**
   - Click "Support" in navigation
   - Chat with AI bot for help
   - Escalate to customer care if needed

### For Admin (You):

1. **View Escalated Support Chats**
   - Check database collection: `support_chats`
   - Filter: `is_escalated: true`
   - Reach out to users via their phone number

2. **Verify Aadhaar**
   - Check database collection: `users`
   - View `aadhaar_image` (base64)
   - Manually verify and update `aadhaar_verified: true`

## 📊 Database Collections

### users
- User profiles, phone numbers, Aadhaar verification status

### items
- Item listings with images, AI value estimates, status

### barter_requests
- Barter requests with offered/requested items, status

### chat_messages
- Messages between users for accepted barters

### support_chats
- Support conversations with AI bot and escalations

### otps
- Temporary OTP storage (expires in 10 minutes)

## 🔒 Security Features

- JWT authentication with 30-day expiration
- Phone OTP verification
- Aadhaar verification before deal completion
- CORS protection
- Password hashing (bcrypt) for future extensions
- Base64 image storage (no external dependencies)

## 🎨 Design Features

- Modern gradient UI (purple to pink)
- Fully responsive design
- User-friendly navigation
- Real-time chat updates
- Loading states and error handling
- Smooth transitions and hover effects

## 🤖 AI Features

### Value Estimation
- Analyzes item details using GPT-5.2
- Returns min/max price range in INR
- Provides reasoning for estimate
- Fallback to condition-based pricing if AI fails

### Support Chatbot
- Trained on DeaLiT features and workflows
- Answers user questions instantly
- Friendly and concise responses
- Escalation to human support available

### Smart Matching
- Suggests items within ±20% of value range
- Only shows user's own items as suggestions
- Helps users find fair barter opportunities

## 📝 API Endpoints

### Authentication
- `POST /api/auth/request-otp` - Send OTP to phone
- `POST /api/auth/verify-otp` - Verify OTP and login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/upload-aadhaar` - Upload Aadhaar

### Items
- `POST /api/items` - Create item listing
- `GET /api/items` - Get all items (with filters)
- `GET /api/items/my` - Get user's items
- `GET /api/items/{id}` - Get item details
- `GET /api/items/{id}/suggestions` - Get similar items
- `DELETE /api/items/{id}` - Delete item

### Barters
- `POST /api/barters` - Create barter request
- `GET /api/barters/sent` - Get sent requests
- `GET /api/barters/received` - Get received requests
- `PUT /api/barters/{id}/status` - Update status
- `GET /api/barters/{id}` - Get barter details

### Chat
- `POST /api/chat/send` - Send message
- `GET /api/chat/{barter_id}` - Get chat messages

### Support
- `POST /api/support/chat` - Chat with AI bot
- `POST /api/support/escalate` - Escalate to customer care
- `GET /api/support/history` - Get support chat history

## 🔄 Service Management

```bash
# Restart all services
sudo supervisorctl restart all

# Restart backend only
sudo supervisorctl restart backend

# Restart frontend only
sudo supervisorctl restart frontend

# Check service status
sudo supervisorctl status
```

## 📦 Dependencies

### Backend
- fastapi, uvicorn - Web framework
- motor - Async MongoDB driver
- emergentintegrations - LLM integration
- pyjwt, bcrypt - Authentication
- python-dotenv - Environment variables

### Frontend
- react, react-router-dom - Framework and routing
- axios - HTTP client
- tailwindcss - Styling
- @radix-ui/* - UI components

## 🚀 Future Enhancements

1. **Real SMS Integration**
   - Integrate Twilio/MSG91 for actual OTP delivery
   - Remove mock OTP display

2. **Automated Aadhaar Verification**
   - OCR for automatic data extraction
   - Integration with Aadhaar verification API

3. **Push Notifications**
   - Notify users of new barter requests
   - Chat message notifications

4. **Advanced Filters**
   - Distance-based sorting
   - Category filters
   - Date posted

5. **User Ratings & Reviews**
   - Rate users after successful barter
   - Build trust scores

6. **Image Upload Optimization**
   - Move to cloud storage (S3, Cloudinary)
   - Image compression
   - Multiple sizes for performance

7. **Real-time Chat**
   - WebSocket integration for instant messaging
   - Typing indicators
   - Read receipts

8. **Admin Dashboard**
   - View all users, items, barters
   - Approve/reject Aadhaar verifications
   - Handle escalated support tickets
   - Analytics and insights

## 📞 Support

For any issues or questions, users can:
1. Use the in-app support chatbot
2. Escalate to customer care
3. You will receive escalated chats in the database

## 🎉 MVP Completed!

DeaLiT is now fully functional with all requested features:
- ✅ Phone OTP Login
- ✅ Item Listing (6+ images)
- ✅ AI Value Estimation
- ✅ Smart Barter System
- ✅ Built-in Chat
- ✅ Aadhaar Verification
- ✅ AI Support Chatbot
- ✅ Customer Care Escalation
- ✅ User-Friendly UI

**Ready to launch!** 🚀

---

**Built with ❤️ for connecting people through barter**
