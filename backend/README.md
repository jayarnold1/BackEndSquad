# Medicare Backend API

Backend server untuk aplikasi Medicare Hospital Management System yang dibangun dengan Node.js, TypeScript, Express, dan PostgreSQL.

## 🎯 Fitur Backend

Backend ini mendukung **25 fitur** lengkap aplikasi Medicare:

### Authentication & User Management
- ✅ Login/Register dengan JWT
- ✅ Forgot Password dengan OTP
- ✅ Role-based Access Control (Admin, Doctor, User)
- ✅ User Profile Management

### Health Management
- ✅ Health Check Records
- ✅ Health Records Management
- ✅ Lab Results Tracking
- ✅ E-Prescription

### Appointment System
- ✅ Create/Read/Update/Delete Appointments
- ✅ Appointment Card Generation
- ✅ Doctor Search & Filtering
- ✅ Doctor Reviews & Ratings

### Admin Features
- ✅ Dashboard Statistics
- ✅ Inventory Management (Medicines, Equipment, Blood Stock)
- ✅ Doctor Management
- ✅ User Management
- ✅ Doctor Schedule CMS

### Real-time Features
- ✅ Customer Service Chat (Socket.IO)
- ✅ Community Forum
- ✅ Real-time Notifications

### Additional Features
- ✅ Blood Donation System dengan Points
- ✅ Points Redemption
- ✅ BMKG Air Quality Integration
- ✅ Referral System
- ✅ Activity Logs

## 🏗️ Arsitektur Backend

### 1. Operasi Dasar JavaScript/TypeScript ✓
- Menggunakan TypeScript untuk type safety
- ES6+ features (arrow functions, destructuring, async/await)
- Proper error handling dengan try-catch

### 2. Class dan Inheritance ✓
```typescript
// Base Controller
class BaseController {
  protected handleError() { }
  protected sendSuccess() { }
}

// Inherited Controllers
class AuthController extends BaseController { }
class AppointmentController extends BaseController { }
```

### 3. Async/Await Operations ✓
```typescript
async register(req: Request, res: Response): Promise<void> {
  const user = await userDb.create(userData);
  const token = await jwt.sign(payload);
}
```

### 4. Module System ✓
- ES6 Modules dengan import/export
- Modular structure (controllers, routes, middleware, config)

### 5. Web Server NodeJS ✓
- Express.js framework
- HTTP/HTTPS support
- Socket.IO untuk real-time communication

### 6. Routing ✓
```typescript
// RESTful API dengan method yang tepat
router.post('/register', authController.register);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);
```

### 7. Content-Type & HTTP Methods ✓
- **POST**: Create data (register, login, create appointment)
- **GET**: Read data (get profile, list appointments)
- **PUT/PATCH**: Update data (update profile, update stock)
- **DELETE**: Delete data
- Content-Type: application/json

### 8. Database Integration ✓
- PostgreSQL dengan pg driver
- Connection pooling
- Transaction support
- Class-based database operations

## 📦 Installation

### Prerequisites
- Node.js v18+
- PostgreSQL v14+
- npm atau pnpm

### Setup

1. **Clone dan Install Dependencies**
```bash
cd backend
npm install
# atau
pnpm install
```

2. **Configure Environment**
```bash
cp .env.example .env
```

Edit `.env` file dengan konfigurasi database Anda:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=medicare_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

3. **Create Database**
```bash
# Login ke PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE medicare_db;

# Exit
\q
```

4. **Initialize Database**
```bash
npm run init-db
```

5. **Start Development Server**
```bash
npm run dev
```

Server akan berjalan di `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "phone": "+62812345678",
  "bloodType": "A+"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "JWT_TOKEN"
  }
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer JWT_TOKEN
```

### Appointment Endpoints

#### Create Appointment
```http
POST /api/appointments
Authorization: Bearer JWT_TOKEN
Content-Type: application/json

{
  "doctorId": 1,
  "date": "2026-04-25",
  "time": "10:00 AM",
  "department": "Cardiology",
  "reason": "Regular checkup",
  "location": "Building A, Floor 3, Room 301"
}
```

#### Get User Appointments
```http
GET /api/appointments
Authorization: Bearer JWT_TOKEN
```

### Admin Endpoints

#### Get Dashboard Stats
```http
GET /api/admin/dashboard/stats
Authorization: Bearer ADMIN_JWT_TOKEN
```

#### Get All Medicines
```http
GET /api/admin/medicines
Authorization: Bearer ADMIN_JWT_TOKEN
```

#### Update Medicine Stock
```http
PATCH /api/admin/medicines/:id/stock
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "stock": 50
}
```

### Public Endpoints

#### Get Doctors
```http
GET /api/public/doctors?specialty=Cardiology
```

#### Get Doctor Details
```http
GET /api/public/doctors/:id
```

#### Get BMKG Air Quality
```http
GET /api/public/bmkg/air-quality?location=Jakarta
```

## 🔐 Authentication

Backend menggunakan JWT (JSON Web Token) untuk authentication:

1. User login → receive JWT token
2. Include token in header untuk protected routes:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## 👥 Role-Based Access Control

### User Roles:
- **user**: Regular patient, dapat membuat appointment, melihat health records
- **doctor**: Dapat melihat patient records, memberikan prescription
- **admin**: Full access ke semua endpoints, manage inventory, users, doctors

## 🔄 Real-time Features

Backend menggunakan Socket.IO untuk fitur real-time:

### Customer Service Chat
```javascript
// Client connects
socket.emit('join-chat', userId);

// Send message
socket.emit('send-message', {
  receiverId: adminId,
  message: 'Hello, I need help'
});

// Receive message
socket.on('new-message', (data) => {
  console.log(data);
});
```

### Community Forum
```javascript
socket.emit('join-forum', forumId);
socket.emit('send-forum-message', messageData);
```

## 📊 Database Schema

### Users Table
```sql
- id (SERIAL PRIMARY KEY)
- email (VARCHAR UNIQUE)
- password (VARCHAR)
- full_name (VARCHAR)
- role (VARCHAR: user/admin/doctor)
- phone, blood_type, points
- created_at, updated_at
```

### Appointments Table
```sql
- id (SERIAL PRIMARY KEY)
- user_id (FK)
- doctor_id (FK)
- appointment_date, appointment_time
- department, reason, location
- status (pending/confirmed/completed/cancelled)
- card_number (UNIQUE)
```

### Health Records Table
```sql
- id (SERIAL PRIMARY KEY)
- user_id (FK)
- blood_pressure, heart_rate, temperature
- weight, height, blood_sugar
- symptoms, diagnosis, prescription
```

## 🧪 Testing

### Manual Testing dengan cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","fullName":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get Profile (replace TOKEN)
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🚀 Production Deployment

### Build TypeScript
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Environment Variables untuk Production
```env
NODE_ENV=production
PORT=5000
DB_HOST=your_production_db_host
DB_PASSWORD=strong_password
JWT_SECRET=strong_secret_key
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts         # Database configuration & classes
│   ├── controllers/
│   │   ├── AuthController.ts   # Authentication logic
│   │   ├── AppointmentController.ts
│   │   ├── HealthRecordController.ts
│   │   └── AdminController.ts
│   ├── middleware/
│   │   ├── auth.ts            # JWT authentication
│   │   ├── errorHandler.ts   # Global error handler
│   │   ├── logger.ts          # Request logger
│   │   └── validator.ts       # Input validation
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── appointment.routes.ts
│   │   ├── admin.routes.ts
│   │   ├── public.routes.ts
│   │   └── index.ts           # Route aggregator
│   ├── database/
│   │   └── init.ts            # Database initialization
│   └── server.ts              # Main server file
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Tech Stack

- **Runtime**: Node.js v18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Real-time**: Socket.IO
- **Validation**: express-validator
- **Environment**: dotenv

## 📝 Admin Credentials

Default admin account (created after init-db):
```
Email: admin@medicare.com
Password: admin123
```

**⚠️ Change this immediately in production!**

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License

## 👨‍💻 Developer

Developed by Medicare Team
