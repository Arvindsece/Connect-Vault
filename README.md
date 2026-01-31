# Connect Vault

A secure cloud-based document vault and temporary share system built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Document Management**: Upload, view, and manage documents with categories
- **Cloud Storage**: Integration with Cloudinary for file storage (images, PDFs, Word documents)
- **Temporary Share Links**: Create shareable links with:
  - Expiry time
  - Optional password protection
  - Optional OTP verification
- **Audit Logging**: Track all share link access events (VIEWED/DOWNLOADED)
- **Role-Based Access**: USER and ADMIN roles (admin can view audit logs)
- **Private Documents**: Documents are only accessible to their owners

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB Atlas with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Cloudinary for cloud storage
- Multer for file uploads

### Frontend
- React 18
- Vite
- React Router
- Axios
- Plain CSS (no frameworks)

## Project Structure

```
Connect vault/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Document.js
│   │   ├── Share.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── documents.js
│   │   ├── share.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── utils/
│   │   ├── cloudinary.js
│   │   └── otp.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Signup.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Upload.jsx
│   │   │   ├── DocumentDetails.jsx
│   │   │   ├── SharedDocument.jsx
│   │   │   └── AdminLogs.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account
- Cloudinary account
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Copy `.env.example` to `.env`
   - Fill in the following variables:
     ```env
     PORT=5000
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/connectvault?retryWrites=true&w=majority
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
     CLOUDINARY_API_KEY=your-cloudinary-api-key
     CLOUDINARY_API_SECRET=your-cloudinary-api-secret
     NODE_ENV=development
     ADMIN_EMAIL=admin@connectvault.com
     ADMIN_PASSWORD=admin123
     ```

4. **Get MongoDB Atlas Connection String:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a new cluster (free tier is fine)
   - Click "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `connectvault` or your preferred database name

5. **Get Cloudinary Credentials:**
   - Go to [Cloudinary](https://cloudinary.com/)
   - Sign up for a free account
   - Go to Dashboard
   - Copy your Cloud Name, API Key, and API Secret

6. **Seed admin user (optional):**
   ```bash
   npm run seed
   ```
   This creates an admin user with:
   - Email: `admin@connectvault.com` (or from ADMIN_EMAIL env var)
   - Password: `admin123` (or from ADMIN_PASSWORD env var)

7. **Start the backend server:**
   ```bash
   npm run dev
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables (optional):**
   - Create a `.env` file if you need to change the API URL:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```
   - The default is already configured in `vite.config.js`

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Documents
- `POST /api/docs/upload` - Upload a document (multipart/form-data)
- `GET /api/docs/my` - Get user's documents (query: category, search)
- `GET /api/docs/:id` - Get document by ID
- `DELETE /api/docs/:id` - Delete document (soft delete)

### Share
- `POST /api/share/create` - Create share link
  ```json
  {
    "docId": "document_id",
    "expiresInMinutes": 60,
    "password": "optional_password",
    "otpRequired": false
  }
  ```
- `POST /api/share/:token/verify` - Verify password/OTP
- `GET /api/share/:token` - Get share info
- `GET /api/share/:token/download` - Download document (if no password/OTP)
- `POST /api/share/:token/download` - Download document (with password/OTP)

### Admin
- `GET /api/admin/logs` - Get audit logs (query: action, startDate, endDate, limit)

## Usage Guide

### 1. Sign Up / Login
- Navigate to `/signup` to create a new account
- Or use `/login` to sign in with existing credentials
- Admin users can access `/admin/logs` to view audit logs

### 2. Upload Documents
- Go to Dashboard → Click "Upload Document"
- Fill in title, category, and select a file
- Supported formats: Images (JPEG, PNG, GIF), PDF, Word documents
- Maximum file size: 10MB

### 3. View Documents
- Dashboard shows all your documents
- Filter by category or search by title
- Click "View Details" to see document information

### 4. Share Documents
- Open document details page
- Configure share settings:
  - **Expires In**: Set expiration time in minutes
  - **Password**: Optional password protection
  - **OTP Required**: Enable OTP verification (OTP will be displayed once)
- Copy the generated share link
- Share the link (and OTP if enabled) with recipients

### 5. Access Shared Documents
- Recipients visit the share link: `/shared/:token`
- If password/OTP is required, they must verify first
- After verification, they can download the document

### 6. View Audit Logs (Admin Only)
- Admin users can access `/admin/logs`
- Filter by action (VIEWED/DOWNLOADED), date range
- View IP addresses, user agents, and access times

## Data Models

### User
```javascript
{
  name: String,
  email: String (unique),
  passwordHash: String,
  role: 'USER' | 'ADMIN'
}
```

### Document
```javascript
{
  userId: ObjectId,
  title: String,
  category: String,
  fileUrl: String,
  publicId: String,
  fileType: String,
  fileSize: Number,
  uploadedAt: Date,
  isDeleted: Boolean
}
```

### Share
```javascript
{
  docId: ObjectId,
  sharedBy: ObjectId,
  shareToken: String (unique),
  expiresAt: Date,
  passwordHash: String (optional),
  otpHash: String (optional),
  otpExpiresAt: Date (optional),
  isActive: Boolean
}
```

### AuditLog
```javascript
{
  shareId: ObjectId,
  docId: ObjectId,
  action: 'VIEWED' | 'DOWNLOADED',
  accessedAt: Date,
  requesterIP: String,
  userAgent: String
}
```

## Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **JWT Authentication**: Secure token-based authentication
3. **OTP Security**: OTPs are hashed and expire quickly (10 minutes)
4. **Share Link Expiry**: All share links have expiration times
5. **Private Documents**: Documents are only accessible to their owners
6. **Audit Logging**: All share link access is logged with IP and user agent

## Testing Share Links

1. Upload a document
2. Create a share link with desired settings
3. Copy the share link
4. Open in incognito/private window or share with another user
5. If password/OTP is required, enter it
6. Download the document
7. As admin, check `/admin/logs` to see the access log

## Troubleshooting

### Backend Issues
- **MongoDB Connection Error**: Check your MONGODB_URI in `.env`
- **Cloudinary Upload Error**: Verify your Cloudinary credentials
- **Port Already in Use**: Change PORT in `.env` or kill the process using port 5000

### Frontend Issues
- **API Connection Error**: Ensure backend is running on port 5000
- **CORS Error**: Backend CORS is configured to allow all origins in development

### Common Issues
- **File Upload Fails**: Check file size (max 10MB) and file type
- **Share Link Expired**: Create a new share link with longer expiry time
- **OTP Not Working**: OTP expires in 10 minutes, create a new share link

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET`
3. Configure CORS for your frontend domain
4. Use environment variables for all sensitive data
5. Consider using PM2 or similar for process management

### Frontend
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder using a web server (nginx, Apache, etc.)
3. Update API URL in production environment

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please check the code comments or create an issue in the repository.

