# Setup Guide

Detailed instructions for running the Employee Management System locally and deploying to a hosted environment.

## Prerequisites

- Node.js v18+ installed
- MongoDB Atlas account (or local MongoDB instance)
- Git installed

---

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/blitzwolfz/COMP3133_101534641_Assignment1.git
cd COMP3133_101534641_Assignment1
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/comp3133_101534641_assignment1
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=24h
PORT=4000
```

#### MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create an account or sign in
2. Create a new cluster (free tier M0 is fine)
3. Create a database user with read/write access
4. Whitelist your IP address (or use `0.0.0.0/0` for all IPs)
5. Click "Connect" > "Connect your application" and copy the connection string
6. Replace `<username>`, `<password>`, and database name in `MONGODB_URI`

#### JWT Secret

Generate a random secret string for JWT signing. You can use:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Start the Server

Development mode (auto-restart on file changes):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

### 5. Access the API

- GraphQL Playground: `http://localhost:4000/graphql`
- Health check: `http://localhost:4000/`

---

## Hosted Deployment (Render)

### 1. Create a Render Account

Go to [Render](https://render.com/) and sign up or log in.

### 2. Create a New Web Service

1. Click "New" > "Web Service"
2. Connect your GitHub repository
3. Configure the service:
   - **Name:** comp3133-101534641-assignment1
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

### 3. Set Environment Variables

In the Render dashboard, go to your service > "Environment" and add:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Your JWT secret |
| `JWT_EXPIRES_IN` | `24h` |
| `PORT` | `4000` |

### 4. Deploy

Click "Create Web Service". Render will automatically build and deploy your application.

Your API will be available at: `https://your-service-name.onrender.com/graphql`

---

## Hosted Deployment (Vercel)

### 1. Install Vercel CLI

```bash
npm install -g vercel
```

### 2. Create vercel.json

Create a `vercel.json` file in the project root:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

### 3. Deploy

```bash
vercel --prod
```

### 4. Set Environment Variables

In the Vercel dashboard, go to your project > Settings > Environment Variables and add all the variables from `.env.example`.

---

## Testing with Postman

### Import Collection

1. Open Postman
2. Click "Import" and select the Postman collection file (if provided)
3. Or manually create requests following the examples in README.md

### Setting Up Authorization

1. First, run the **Signup** mutation to create a user
2. Then run the **Login** query to get a JWT token
3. In Postman, go to the "Headers" tab and add:
   - Key: `Authorization`
   - Value: `Bearer YOUR_TOKEN_HERE`
4. All subsequent employee requests will use this token

### Testing Flow

1. **Signup** - Create a new user account
2. **Login** - Get JWT token
3. **Add Employee** - Create employee records
4. **Get All Employees** - Verify employees were created
5. **Get Employee by ID** - Fetch a specific employee
6. **Update Employee** - Modify employee details
7. **Search by Designation/Department** - Filter employees
8. **Delete Employee** - Remove an employee

---

## Troubleshooting

### MongoDB Connection Issues

- Verify your connection string is correct
- Check that your IP is whitelisted in MongoDB Atlas
- Ensure the database user has the correct permissions

### Port Already in Use

Change the `PORT` value in your `.env` file or kill the process using the port:

```bash
# Find process using port 4000
netstat -ano | findstr :4000
# Kill the process
taskkill /PID <PID> /F
```

### JWT Token Expired

Tokens expire after the duration set in `JWT_EXPIRES_IN` (default: 24 hours). Login again to get a new token.
