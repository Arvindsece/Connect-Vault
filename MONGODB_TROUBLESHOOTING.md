# MongoDB Atlas Connection Troubleshooting

## Authentication Failed Error

If you're getting `bad auth : Authentication failed`, follow these steps:

### Step 1: Verify Database User Exists

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Log in to your account
3. Click on **Database Access** (left sidebar)
4. Check if a user with username `arvind` exists
5. If not, create a new database user:
   - Click **Add New Database User**
   - Choose **Password** authentication
   - Username: `arvind` (or your preferred username)
   - Password: Create a strong password
   - Database User Privileges: **Read and write to any database**
   - Click **Add User**

### Step 2: Update Connection String

After creating/verifying the user, get the correct connection string:

1. Go to **Clusters** (left sidebar)
2. Click **Connect** on your cluster
3. Choose **Connect your application**
4. Copy the connection string
5. Replace `<password>` with your actual database user password
6. Replace `<dbname>` with `connectvault`

**Important:** If your password contains special characters, you need to URL encode them:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`
- `&` → `%26`
- `+` → `%2B`
- `=` → `%3D`
- `?` → `%3F`
- `/` → `%2F`
- ` ` (space) → `%20`

### Step 3: Check IP Whitelist

1. Go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Either:
   - Add your current IP address
   - Or add `0.0.0.0/0` to allow all IPs (less secure, but good for development)

### Step 4: Update .env File

Update your `backend/.env` file with the correct connection string:

```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.vppiw.mongodb.net/connectvault?retryWrites=true&w=majority
```

**Example with URL-encoded password:**
If your password is `MyP@ss#123`, it should be:
```env
MONGODB_URI=mongodb+srv://arvind:MyP%40ss%23123@cluster0.vppiw.mongodb.net/connectvault?retryWrites=true&w=majority
```

### Step 5: Test Connection

1. Save the `.env` file
2. Restart your server: `npm run dev`
3. You should see: `✅ Connected to MongoDB Atlas`

## Quick Fix Script

If you want to URL encode your password automatically, you can use this Node.js one-liner:

```bash
node -e "console.log(encodeURIComponent('YOUR_PASSWORD_HERE'))"
```

Replace `YOUR_PASSWORD_HERE` with your actual password, then use the encoded result in your connection string.

## Common Issues

### Issue: Password has special characters
**Solution:** URL encode the password in the connection string

### Issue: User doesn't exist
**Solution:** Create the database user in MongoDB Atlas → Database Access

### Issue: IP not whitelisted
**Solution:** Add your IP to Network Access in MongoDB Atlas

### Issue: Wrong cluster URL
**Solution:** Verify the cluster name in your connection string matches your actual cluster

## Still Having Issues?

1. Double-check the username and password in MongoDB Atlas
2. Verify the cluster name in the connection string
3. Make sure you're using the correct database name
4. Check that your IP is whitelisted
5. Try creating a new database user with a simple password (no special characters) for testing

