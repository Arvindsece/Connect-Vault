# Environment Variables Setup

## Backend Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
PORT=5000
MONGODB_URI=mongodb+srv://arvind:Arvind12345@cluster0.vppiw.mongodb.net/connectvault?retryWrites=true&w=majority
JWT_SECRET=connectvault_secret_123
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
NODE_ENV=development
ADMIN_EMAIL=admin@connectvault.com
ADMIN_PASSWORD=admin123
```

### Your Current Configuration:

✅ **MONGODB_URI**: Already configured with your MongoDB Atlas cluster
✅ **JWT_SECRET**: Set to `connectvault_secret_123`
✅ **PORT**: Set to `5000`

### How to Get Remaining Values:

1. **CLOUDINARY Credentials** (Required for file uploads):

   - Sign up at [Cloudinary](https://cloudinary.com/)
   - Go to Dashboard
   - Copy Cloud Name, API Key, and API Secret
   - Replace the placeholder values in your `.env` file

2. **ADMIN_EMAIL and ADMIN_PASSWORD** (Optional):
   - These are used when running `npm run seed`
   - Change to your preferred admin credentials

## Frontend Environment Variables (Optional)

Create a `.env` file in the `frontend/` directory if you need to change the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

**Note**: The default API URL is already configured in `vite.config.js`, so this is only needed if you want to override it.

