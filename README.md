# DevConnect - Developer Social Network

A full-stack social networking platform built specifically for developers to connect, share, and collaborate.

![DevConnect](https://img.shields.io/badge/DevConnect-Social%20Network-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18+-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-6+-green)

## 🚀 Features

### Core Features
- 🔐 **User Authentication** - Secure JWT-based authentication with refresh tokens
- 👤 **User Profiles** - Customizable profiles with avatar, bio, and skills
- 📝 **Create Posts** - Share text and images with the community
- ❤️ **Like & Comment** - Engage with posts through likes and comments
- 👥 **Follow System** - Follow other developers and build your network
- 🏠 **Personalized Feed** - See posts from users you follow
- 🔍 **Explore Page** - Discover trending posts by engagement
- 🔔 **Real-time Notifications** - Get instant updates via Socket.IO
- 💾 **Save Posts** - Bookmark posts to read later
- 🔎 **Search Users** - Find developers by name, username, or skills
- 📱 **Responsive Design** - Works seamlessly on all devices

### Technical Features
- ⚡ **Infinite Scroll** - Smooth pagination for better UX
- 🎨 **Modern UI** - Built with Tailwind CSS
- 🔄 **State Management** - Redux Toolkit for predictable state
- 🌐 **RESTful API** - Clean and well-structured API endpoints
- 🔒 **Security** - Rate limiting, helmet, CORS, input validation
- 📊 **Image Upload** - Cloudinary integration for image storage
- 🚀 **Performance** - Optimized queries and indexing

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time communication
- **React Hot Toast** - Notifications
- **React Icons** - Icon library
- **date-fns** - Date formatting

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time engine
- **JWT** - Authentication
- **Cloudinary** - Image storage
- **Bcrypt** - Password hashing
- **Joi** - Validation
- **Helmet** - Security headers
- **Morgan** - Logging
- **Express Rate Limit** - Rate limiting

## 📁 Project Structure

```
devconnect/
├── client/                 # Frontend React application
│   ├── public/
│   ├── src/
│   │   ├── api/           # API configuration
│   │   ├── app/           # Redux store setup
│   │   ├── components/    # Reusable components
│   │   ├── features/      # Redux slices
│   │   │   ├── auth/
│   │   │   ├── posts/
│   │   │   └── users/
│   │   ├── pages/         # Page components
│   │   ├── styles/        # CSS files
│   │   └── utils/         # Utility functions
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Backend Node.js application
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── controllers/  # Route controllers
│   │   ├── middleware/   # Custom middleware
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # API routes
│   │   ├── socket/       # Socket.IO handlers
│   │   ├── utils/        # Utility functions
│   │   └── server.js     # Entry point
│   ├── tests/            # Test files
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/devconnect.git
   cd devconnect
   ```

2. **Install dependencies**

   Backend:
   ```bash
   cd server
   npm install
   ```

   Frontend:
   ```bash
   cd client
   npm install
   ```

3. **Set up environment variables**

   Backend (`server/.env`):
   ```env
   NODE_ENV=development
   PORT=5000

   # MongoDB
   MONGO_URI=mongodb://localhost:27017/devconnect
   # Or for MongoDB Atlas:
   # MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/devconnect

   # JWT
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_REFRESH_SECRET=your_super_secret_refresh_key_here
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d

   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   # Client URL
   CLIENT_URL=http://localhost:5173
   ```

   Frontend (`client/.env`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

4. **Start the application**

   Backend (in `server/` directory):
   ```bash
   npm run dev
   ```

   Frontend (in `client/` directory):
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:5173
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/me` - Update profile
- `POST /api/users/me/avatar` - Upload avatar
- `POST /api/users/:id/follow` - Follow user
- `POST /api/users/:id/unfollow` - Unfollow user
- `GET /api/users/:id/followers` - Get followers
- `GET /api/users/:id/following` - Get following
- `GET /api/users/search` - Search users
- `GET /api/users/suggestions` - Get suggested users

### Posts
- `GET /api/posts/feed` - Get personalized feed
- `GET /api/posts/explore` - Get trending posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/save` - Save/unsave post
- `GET /api/posts/saved` - Get saved posts

### Comments
- `POST /api/posts/:postId/comments` - Create comment
- `GET /api/posts/:postId/comments` - Get comments
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like/unlike comment

### Notifications
- `GET /api/notifications` - Get notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

## 🔐 Environment Variables

### Backend Required Variables
| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/devconnect` |
| `JWT_SECRET` | JWT secret key | `your_secret_key` |
| `JWT_REFRESH_SECRET` | JWT refresh secret | `your_refresh_key` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |
| `CLIENT_URL` | Frontend URL | `http://localhost:5173` |

### Frontend Required Variables
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Socket.IO server URL | `http://localhost:5000` |

## 📦 Deployment

### Backend Deployment (Render/Heroku)

1. **Create a new web service**
2. **Connect your repository**
3. **Set environment variables**
4. **Deploy!**

### Frontend Deployment (Vercel/Netlify)

1. **Connect your repository**
2. **Set build command:** `npm run build`
3. **Set output directory:** `dist`
4. **Add environment variables**
5. **Deploy!**

### MongoDB Atlas Setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Add your IP address to whitelist (or allow all: `0.0.0.0/0`)
3. Create a database user
4. Get your connection string
5. Update `MONGO_URI` in your `.env` file

### Cloudinary Setup

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your cloud name, API key, and API secret from dashboard
3. Update environment variables in `.env` file

## 🧪 Testing

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Name](https://linkedin.com/in/yourprofile)

## 🙏 Acknowledgments

- MongoDB for the database
- Cloudinary for image hosting
- Vercel/Netlify for hosting
- All open-source libraries used in this project

## 📧 Contact

For any questions or feedback, please reach out to: your.email@example.com

---

⭐ If you found this project helpful, please give it a star!
