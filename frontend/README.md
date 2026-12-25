# SmartCRM

### Full-Stack Customer Relationship Management System

SmartCRM is a full-stack CRM application built with the MERN
stack. It enables administrators and sales agents to manage
customers, sales opportunities, interactions, and user profiles
through a centralized and secure platform.

## Live Demo

- Frontend: https://smart-crm-hazel-one.vercel.app
- Backend: https://smartcrm-38iq.onrender.com
- GitHub: https://github.com/mariem-jouili/SmartCRM

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router
- Axios
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- CORS
- dotenv

### Deployment

- Vercel: Frontend hosting
- Render: Backend hosting
- MongoDB Atlas: Cloud database
- GitHub: Version control

## Main Features

- User registration and authentication
- JWT-based authentication
- Role-based access control
- Customer management
- Sales opportunity management
- Customer interaction tracking
- User profile management
- Sales dashboard and statistics
- Centralized state management
- Protected routes
- Automatic JWT injection with Axios interceptors

## User Roles

### Administrator

- Manage users and their roles
- Create, update, and delete clients
- Assign sales agents to clients
- View sales opportunities
- View customer interactions

### Sales Agent

- View assigned clients
- Manage sales opportunities
- Record customer interactions
- Manage personal profile
- View personal sales statistics

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend - Vercel]
    F <-->|REST API / HTTPS / JWT| B[Express Backend - Render]
    B <-->|Mongoose| D[(MongoDB Atlas)]
    G[GitHub Repository] --> F
    G --> B
```

## Database Models

The application contains five Mongoose models:

| Model | Description |
|-------|-------------|
| User | Authentication and user roles |
| Profile | Personal and professional information |
| Client | Customer information and assigned agents |
| Opportunity | Sales opportunities and pipeline |
| Interaction | Calls, emails, meetings, and notes |

### Database Relationships

- User and Profile: One-to-One
- User and Client: Many-to-Many
- Client and Opportunity: One-to-Many
- Client and Interaction: One-to-Many
- User and Opportunity: One-to-Many
- User and Interaction: One-to-Many

The Many-to-Many relationship between users and clients
is implemented using MongoDB ObjectId references.

## Project Structure

```text
SmartCRM/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── .gitignore
└── README.md
```

## REST API

Base URL:

https://smartcrm-38iq.onrender.com/api

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Get authenticated user |

### Main Resources

| Resource | Base Endpoint |
|----------|---------------|
| Users | /users |
| Profiles | /profiles |
| Clients | /clients |
| Opportunities | /opportunities |
| Interactions | /interactions |

Protected endpoints require a valid JWT:

```http
Authorization: Bearer YOUR_TOKEN
```

## Security

- Password hashing with bcrypt
- JWT-based authentication
- Authentication middleware
- Role-based authorization
- Protected frontend routes
- Restricted CORS origins
- Environment variables for sensitive configuration

## Local Installation

### Prerequisites

- Node.js 24 LTS
- npm
- Git
- MongoDB or MongoDB Atlas

### 1. Clone the repository

```bash
git clone https://github.com/mariem-jouili/SmartCRM.git
cd SmartCRM
```

### 2. Configure the backend

```bash
cd backend
npm ci
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm ci
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Production Build

```bash
cd frontend
npm run lint
npm run build
```

The optimized production files are generated in `dist/`.

## Cloud Deployment

### Backend - Render

- Runtime: Node.js
- Root directory: backend
- Build command: npm ci
- Start command: npm start
- Database: MongoDB Atlas

### Frontend - Vercel

- Framework: Vite
- Root directory: frontend
- Install command: npm ci
- Build command: npm run build
- Output directory: dist

Production environment variable:

```env
VITE_API_URL=https://smartcrm-38iq.onrender.com/api
```

The `vercel.json` file supports client-side routing
with React Router.

## Testing and Validation

Completed:

- Backend deployment
- MongoDB Atlas connectivity
- API availability
- User registration
- User login
- JWT generation
- Protected authentication endpoint
- CORS configuration
- Frontend lint and production build
- Frontend deployment
- Frontend registration and login

Pending comprehensive validation:

- CRUD operations
- Role-based authorization
- Session persistence
- Logout
- End-to-end integration tests

## Screenshots

Application screenshots will be added to this section.

## Future Improvements

- Advanced sales analytics
- Automated email notifications
- Data export
- AI-powered customer insights
- Automated CI/CD testing

## Author

**Mariem JOUILI**

Engineering Student - Computer Science and Data Science

Ecole Polytechnique de Sousse

GitHub: https://github.com/mariem-jouili

## Project Status

Deployed and operational.

Developed as an academic full-stack MERN project.