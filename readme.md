LinkedIn Clone

Full-stack LinkedIn clone built with React, TypeScript, Node.js, Express, and MongoDB.

🚀 Quick Start

Prerequisites

- Node.js (v20.19+ or v22+)
- MongoDB (local installation or MongoDB Atlas account)
- Git

Installation & Setup

1. Clone the repository

   git clone https://github.com/your-username/linkedin-clone.git
   cd linkedin-clone

1. Install all dependencies

   npm run setup

1. Setup environment variables

   # Copy example env file

   cp backend/.env.example backend/.env

   # Edit backend/.env with your values:

   # - MongoDB connection string

   # - JWT secret key

1. Start development servers

   npm run dev

This will start:

- 🎨 Frontend: http://localhost:5173
- 🚀 Backend: http://localhost:5000
- 📊 API Test: http://localhost:5000/api/test

📁 Project Structure

    linkedin-clone/
    ├── frontend/                 # React + TypeScript + Vite
    │   ├── src/
    │   │   ├── components/      # Reusable UI components
    │   │   ├── pages/          # Page components
    │   │   ├── hooks/          # Custom React hooks
    │   │   ├── services/       # API calls
    │   │   ├── types/          # TypeScript type definitions
    │   │   └── utils/          # Utility functions
    │   ├── public/             # Static assets
    │   ├── package.json
    │   └── vite.config.ts
    ├── backend/                 # Node.js + Express + TypeScript
    │   ├── src/
    │   │   ├── controllers/    # Route handlers
    │   │   ├── models/         # Database models
    │   │   ├── routes/         # API routes
    │   │   ├── middleware/     # Custom middleware
    │   │   ├── utils/          # Utility functions
    │   │   ├── types/          # TypeScript type definitions
    │   │   └── server.ts       # Main server file
    │   ├── package.json
    │   └── tsconfig.json
    ├── package.json            # Root package with monorepo scripts
    ├── .gitignore
    └── README.md

🛠️ Available Scripts

Development

- npm run dev - Start both frontend and backend concurrently
- npm run dev:frontend - Start only frontend development server
- npm run dev:backend - Start only backend development server

Setup & Installation

- npm run setup - Install all dependencies for root, frontend, and backend
- npm run install:all - Same as setup (alias)

Build & Production

- npm run build - Build both frontend and backend for production
- npm run build:frontend - Build only frontend
- npm run build:backend - Build only backend
- npm start - Start production backend server

Maintenance

- npm run clean - Remove all node_modules directories

🔧 Tech Stack

Frontend

- React 18 - UI library
- TypeScript - Type safety
- Vite - Build tool and dev server
- Tailwind CSS - Utility-first CSS framework
- React Router - Client-side routing
- Axios - HTTP client for API calls

Backend

- Node.js - JavaScript runtime
- Express - Web framework
- TypeScript - Type safety
- MongoDB - NoSQL database
- Mongoose - MongoDB object modeling
- JWT - Authentication tokens
- bcrypt - Password hashing
- CORS - Cross-origin resource sharing

Development Tools

- Concurrently - Run multiple commands simultaneously
- Nodemon - Auto-restart backend on changes
- ESLint - Code linting
- Prettier - Code formatting

📝 Environment Variables

Create backend/.env file with the following variables:

    # Server Configuration
    PORT=5000
    NODE_ENV=development

    # Database
    MONGODB_URI=mongodb://localhost:27017/linkedin-clone
    # For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/linkedin-clone

    # Authentication
    JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-chars

    # Optional: File Upload (if using Cloudinary)
    # CLOUDINARY_CLOUD_NAME=your-cloud-name
    # CLOUDINARY_API_KEY=your-api-key
    # CLOUDINARY_API_SECRET=your-api-secret

🗄️ Database Setup

Option 1: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: mongodb://localhost:27017/linkedin-clone

Option 2: MongoDB Atlas (Cloud)

1. Create account at MongoDB Atlas
2. Create a new cluster
3. Get connection string and add to .env
4. Whitelist your IP address

🚀 Deployment

Frontend (Vercel/Netlify)

    cd frontend
    npm run build
    # Deploy dist/ folder

Backend (Railway/Render/Heroku)

    cd backend
    npm run build
    # Deploy with start command: npm start

🔍 API Endpoints

Authentication

- POST /api/auth/register - User registration
- POST /api/auth/login - User login
- GET /api/auth/me - Get current user

Users

- GET /api/users/profile/:id - Get user profile
- PUT /api/users/profile - Update user profile
- GET /api/users/search - Search users

Posts

- GET /api/posts - Get all posts
- POST /api/posts - Create new post
- PUT /api/posts/:id - Update post
- DELETE /api/posts/:id - Delete post
- POST /api/posts/:id/like - Like/unlike post

Connections

- POST /api/connections/request - Send connection request
- PUT /api/connections/accept/:id - Accept connection request
- GET /api/connections - Get user connections

🧪 Testing

    # Test backend API
    curl http://localhost:5000/api/test

    # Test frontend
    # Open http://localhost:5173 in browser

🤝 Contributing

1. Fork the repository
2. Create feature branch: git checkout -b feature/amazing-feature
3. Commit changes: git commit -m 'Add amazing feature'
4. Push to branch: git push origin feature/amazing-feature
5. Open Pull Request

📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

👨‍💻 Author

Your Name - your-email@example.com

Project Link: https://github.com/your-username/linkedin-clone

🙏 Acknowledgments

- LinkedIn for inspiration
- React team for amazing framework
- MongoDB team for excellent database
- All open source contributors
