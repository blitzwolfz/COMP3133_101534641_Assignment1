# Employee Management System - GraphQL API

**COMP3133 - Full Stack Development II - Assignment 1**
**Student ID:** 101534641

A backend Employee Management System built with Node.js, Express, GraphQL (Apollo Server), and MongoDB. Supports full CRUD operations on employees, user authentication with JWT, and employee profile photo storage as base64.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **API:** GraphQL with Apollo Server v4
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Image Storage:** Base64 in MongoDB (2MB limit)
- **Validation:** express-validator + Mongoose schema validation

## Features

- User signup and login (username or email)
- JWT-based authentication for protected routes
- Full employee CRUD (Create, Read, Update, Delete)
- Employee photo storage as base64 (2MB size limit)
- Search employees by designation or department
- Input validation and error handling
- Password encryption with bcrypt

## Project Structure

```
.
├── config/
│   └── db.js               # MongoDB connection setup
├── graphql/
│   ├── resolvers.js        # GraphQL resolver functions
│   └── typeDefs.js         # GraphQL type definitions (schema)
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── models/
│   ├── Employee.js         # Employee Mongoose model
│   └── User.js             # User Mongoose model
├── .env.example            # Environment variable template
├── .gitignore
├── package.json
├── README.md
├── SETUP.md                # Detailed setup instructions
└── server.js               # Application entry point
```

## GraphQL API

### Mutations

| Operation | Description |
|-----------|-------------|
| `signup` | Create a new user account |
| `addEmployee` | Add a new employee (with optional base64 photo) |
| `updateEmployee` | Update an employee by ID |
| `deleteEmployee` | Delete an employee by ID |

### Queries

| Operation | Description |
|-----------|-------------|
| `login` | Authenticate with username/email and password |
| `getAllEmployees` | Retrieve all employees |
| `getEmployeeById` | Retrieve a single employee by ID |
| `searchEmployeeByDesignationOrDepartment` | Filter employees by designation or department |

## Quick Start

```bash
# Clone the repo
git clone https://github.com/blitzwolfz/COMP3133_101534641_Assignment1.git
cd COMP3133_101534641_Assignment1

# Install dependencies
npm install

# Copy .env.example to .env and fill in your values
cp .env.example .env

# Start development server
npm run dev
```

The GraphQL playground is available at `http://localhost:4000/graphql`.

See [SETUP.md](SETUP.md) for detailed local and hosted deployment instructions.

## Sample Test User

```
Username: admin
Email: admin@example.com
Password: password123
```

## Sample GraphQL Queries

### Signup
```graphql
mutation {
  signup(
    username: "admin"
    email: "admin@example.com"
    password: "password123"
  ) {
    _id
    username
    email
  }
}
```

### Login
```graphql
query {
  login(usernameOrEmail: "admin", password: "password123") {
    token
    user {
      _id
      username
      email
    }
  }
}
```

### Add Employee
```graphql
mutation {
  addEmployee(
    first_name: "John"
    last_name: "Doe"
    email: "john.doe@example.com"
    gender: "Male"
    designation: "Software Engineer"
    salary: 75000
    date_of_joining: "2024-01-15"
    department: "Engineering"
  ) {
    _id
    first_name
    last_name
    email
    designation
    department
  }
}
```

### Get All Employees
```graphql
query {
  getAllEmployees {
    _id
    first_name
    last_name
    email
    designation
    department
    salary
  }
}
```

### Search Employee by ID
```graphql
query {
  getEmployeeById(eid: "EMPLOYEE_ID_HERE") {
    _id
    first_name
    last_name
    email
    designation
    salary
    department
  }
}
```

### Update Employee
```graphql
mutation {
  updateEmployee(
    eid: "EMPLOYEE_ID_HERE"
    salary: 85000
    designation: "Senior Software Engineer"
  ) {
    _id
    first_name
    last_name
    salary
    designation
  }
}
```

### Delete Employee
```graphql
mutation {
  deleteEmployee(eid: "EMPLOYEE_ID_HERE") {
    message
  }
}
```

### Search by Designation or Department
```graphql
query {
  searchEmployeeByDesignationOrDepartment(department: "Engineering") {
    _id
    first_name
    last_name
    designation
    department
  }
}
```

## Authentication

All employee operations require a valid JWT token. After logging in, include the token in the HTTP headers:

```json
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```
