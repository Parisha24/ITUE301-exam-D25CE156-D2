# ITUE301-exam-D25CE156-D2

# SwiftParcel – Courier Booking and Tracking System

## Project Overview
SwiftParcel is a full-stack courier booking and tracking application developed using React, Node.js, Express.js and MongoDB.

## Features
- Customer registration and JWT authentication
- Role-based authorization
- Parcel booking and automatic charge calculation
- Parcel tracking, filtering and cancellation
- Agent APIs for status updates and hub management
- MongoDB schema validation and indexing
- API caching with a 60-second TTL
- Asynchronous notifications using EventEmitter
- React protected routes and lazy loading

## Technology Stack
- Frontend: React, Vite, React Router, CSS
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Testing: Postman
- Version Control: Git and GitHub

## Setup Instructions

### Backend
Create a .env file using .env.example.

```bash
cd backend
npm install
node seed.js
node server.js
```

### Frontend
Create a .env file using .env.example.

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint |
|---|---|
| POST | /api/v1/auth/register |
| POST | /api/v1/auth/login |
| GET | /api/v1/hubs |
| PATCH | /api/v1/hubs/:id |
| POST | /api/v1/parcels |
| GET | /api/v1/parcels/my |
| PATCH | /api/v1/parcels/:id/cancel |
| PATCH | /api/v1/parcels/:id/status |

## Architecture and Performance
The application follows Richardson Maturity Model Level 2 using resource-based URLs, HTTP methods and status codes.

NodeCache reduces repeated database queries. Cache entries expire after 60 seconds and are invalidated when hub availability changes.

EventEmitter simulates asynchronous notifications without waiting for notification completion before responding to the client.

React.lazy and Suspense load the AgentPanel separately when required.

## Scalability
NodeCache and EventEmitter operate within a single server process. Redis and RabbitMQ can be introduced for distributed caching and reliable asynchronous processing.

## Current Limitation
The agent dashboard is informational. Agent management operations are available through authenticated backend APIs.

## Developer
Parisha Gandhi  
D25CE156 – D2