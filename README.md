# MyVideoVault

A private video gallery web application built with the MERN stack and a microservices architecture.

## Technologies Used

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Multer
- **Database:** MongoDB, Mongoose
- **Storage:** Local filesystem

---

## Architecture

```
Browser (React + Vite :5173)
        |
        v
API Gateway (:4000)
   /api/auth  -->  Auth Service (:4001)  --> MongoDB
   /api/videos --> Media Service (:4002) --> MongoDB + /uploads
```

---

## Folder Structure

```
cloud/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── api/             # Axios instance
│       ├── components/      # Layout, Sidebar, PrivateRoute
│       ├── context/         # AuthContext
│       └── pages/           # Login, Register, Dashboard, Upload, MyVideos, VideoPlayer, EditVideo
└── server/
    ├── api-service/         # API Gateway (port 4000)
    ├── auth-service/        # Auth + JWT (port 4001)
    └── media-service/       # Video CRUD + streaming (port 4002)
        └── uploads/         # Stored video files
```

---

## Prerequisites

- Node.js >= 18
- MongoDB running locally on port 27017

Start MongoDB:
```bash
mongod
```

---

## Installation

```bash
# Auth Service
cd server/auth-service && npm install

# Media Service
cd server/media-service && npm install

# API Gateway
cd server/api-service && npm install

# Frontend
cd client && npm install
```

---

## Running Locally

Open **4 terminals**:

```bash
# Terminal 1 – Auth Service
cd server/auth-service
npm run dev

# Terminal 2 – Media Service
cd server/media-service
npm run dev

# Terminal 3 – API Gateway
cd server/api-service
npm run dev

# Terminal 4 – Frontend
cd client
npm run dev
```

Open http://localhost:5173

---

## Environment Variables

Each service has a `.env` file pre-configured:

| Service       | File                          | Port |
|---------------|-------------------------------|------|
| API Gateway   | server/api-service/.env       | 4000 |
| Auth Service  | server/auth-service/.env      | 4001 |
| Media Service | server/media-service/.env     | 4002 |

All services share the same `MONGO_URI` and `JWT_SECRET`.

---

## API Endpoints

### Auth Service (via gateway at /api/auth)
| Method | Path              | Auth | Description        |
|--------|-------------------|------|--------------------|
| POST   | /api/auth/register | No  | Register user      |
| POST   | /api/auth/login    | No  | Login, get JWT     |
| GET    | /api/auth/me       | Yes | Get current user   |

### Media Service (via gateway at /api/videos)
| Method | Path                      | Auth | Description          |
|--------|---------------------------|------|----------------------|
| POST   | /api/videos/upload        | Yes  | Upload video         |
| GET    | /api/videos               | Yes  | List own videos      |
| GET    | /api/videos/stats         | Yes  | Dashboard stats      |
| GET    | /api/videos/:id           | Yes  | Get video metadata   |
| GET    | /api/videos/:id/stream    | Yes  | Stream video         |
| PUT    | /api/videos/:id           | Yes  | Edit title/desc      |
| DELETE | /api/videos/:id           | Yes  | Delete video + file  |

---

## Authentication Workflow

1. User registers → password hashed with bcrypt → JWT returned
2. JWT stored in `localStorage`
3. Axios interceptor attaches `Authorization: Bearer <token>` to every request
4. Each protected route verifies JWT server-side
5. Video streaming uses `?token=` query param (browser `<video>` tag limitation)

---

## Video CRUD Workflow

1. **Upload:** Multer saves file with UUID filename → metadata saved to MongoDB
2. **List:** Query filtered by `owner: req.user.id` — users only see their own videos
3. **Stream:** Range-request streaming with ownership check before serving file
4. **Edit:** PATCH title/description — ownership verified before update
5. **Delete:** File removed from disk + document deleted from MongoDB

---

## Privacy & Security

- Every video document stores `owner` (user ObjectId)
- All video endpoints verify `video.owner === req.user.id` (from JWT, never from request body)
- Video files are never served via static URL — only through authenticated stream endpoint
- Unique UUID filenames prevent enumeration
- Passwords stored as bcrypt hashes (cost factor 12)
- JWT expires in 7 days

---

## Testing Checklist

1. Register a new user at http://localhost:5173/register
2. Login at http://localhost:5173/login
3. Upload a video via Upload Video page
4. View it in My Videos
5. Play the video
6. Edit title/description
7. Delete the video — confirm file removed from `server/media-service/uploads/`
8. Register a second user — confirm My Videos is empty
9. Logout and confirm redirect to login
10. Restart backend services — confirm videos persist in MongoDB

---

## Future Docker Deployment

The project is structured for easy containerization:
- Each service is independently runnable
- Environment variables are externalized in `.env` files
- No hardcoded ports or paths
- `uploads/` directory is ready to be mounted as a named volume
