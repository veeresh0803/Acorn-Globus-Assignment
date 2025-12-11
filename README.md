# Sports Facility Court Booking Platform

A full-stack web application for managing sports facility court bookings with multi-resource scheduling and dynamic pricing engine.

## Features

- **Multi-Resource Scheduling**: Simultaneously checks availability of:
  - Court spaces (Badminton Courts)
  - Equipment inventory (Rackets/Shoes)
  - Human resources (Coaches)

- **Dynamic Pricing Engine**: Real-time price calculation based on:
  - Base court prices
  - Peak hour multipliers
  - Weekend surcharges
  - Equipment rental fees
  - Coach hourly rates
  - Custom pricing rules

- **Admin Dashboard**: Manage:
  - Courts (indoor/outdoor)
  - Coaches
  - Equipment inventory
  - Pricing rules
  - View all bookings

- **User Booking Interface**: 
  - Visual time slot selector
  - Real-time availability checking
  - Live price calculation
  - Equipment and coach selection

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- RESTful API architecture

### Frontend
- **React.js** (Create React App)
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **date-fns** for date handling

## Project Structure

```
/root
  ├── /backend
  │    ├── /config         # Database connection
  │    ├── /controllers    # Business logic
  │    ├── /models         # MongoDB schemas
  │    ├── /routes         # API endpoints
  │    ├── /utils          # Utilities (pricing, availability)
  │    └── server.js       # Entry point
  │
  ├── /frontend
  │    ├── /public
  │    ├── /src
  │    │    ├── /components  # Reusable UI components
  │    │    ├── /pages       # Page components
  │    │    ├── /services    # API service layer
  │    │    └── App.js
  │    └── package.json
  │
  └── README.md
```

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Acorn Globus Assignment"
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# For Windows PowerShell:
Copy-Item .env.example .env

# For Linux/Mac:
cp .env.example .env

# Edit .env file with your MongoDB connection string
# MONGODB_URI=mongodb://localhost:27017/sports-facility
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/sports-facility
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Create .env file (optional, for custom API URL)
# REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# Linux/Mac
sudo systemctl start mongod
# or
mongod
```

**MongoDB Atlas:**
- No local setup needed, just use your connection string in `.env`

### 5. Seed Sample Data (Optional)

To populate the database with sample data for testing:

```bash
cd backend
npm run seed
```

This will create:
- 3 sample courts (2 indoor, 1 outdoor)
- 2 sample coaches
- 2 equipment items (rackets and shoes)
- 3 pricing rules (peak hours, weekend, premium)
- 2 users (1 admin, 1 regular)

### 6. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# or
npm start
```

The backend server will run on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Courts
- `GET /api/courts` - Get all courts
- `GET /api/courts/:id` - Get court by ID
- `POST /api/courts` - Create court (Admin)
- `PUT /api/courts/:id` - Update court (Admin)
- `DELETE /api/courts/:id` - Delete court (Admin)

### Coaches
- `GET /api/coaches` - Get all coaches
- `GET /api/coaches/:id` - Get coach by ID
- `POST /api/coaches` - Create coach (Admin)
- `PUT /api/coaches/:id` - Update coach (Admin)
- `DELETE /api/coaches/:id` - Delete coach (Admin)

### Equipment
- `GET /api/equipment` - Get all equipment
- `GET /api/equipment/:id` - Get equipment by ID
- `POST /api/equipment` - Create equipment (Admin)
- `PUT /api/equipment/:id` - Update equipment (Admin)
- `DELETE /api/equipment/:id` - Delete equipment (Admin)

### Bookings
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/:id` - Get booking by ID
- `GET /api/bookings/date/:date` - Get bookings for a date
- `POST /api/bookings/calculate-price` - Calculate price without booking
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `PATCH /api/bookings/:id/cancel` - Cancel booking

### Pricing Rules
- `GET /api/pricing-rules` - Get all pricing rules
- `GET /api/pricing-rules/:id` - Get rule by ID
- `POST /api/pricing-rules` - Create rule (Admin)
- `PUT /api/pricing-rules/:id` - Update rule (Admin)
- `DELETE /api/pricing-rules/:id` - Delete rule (Admin)

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user

## Usage Guide

### For Users

1. **Book a Court:**
   - Select a court from the list
   - Choose a date
   - Click on an available time slot
   - Add optional equipment (rackets, shoes)
   - Add optional coach
   - View live price calculation
   - Confirm booking

2. **View Bookings:**
   - Navigate to Admin Dashboard
   - Click on "Bookings" tab

### For Administrators

1. **Manage Courts:**
   - Go to Admin Dashboard
   - Click "Courts" tab
   - Add/Edit/Delete courts
   - Set base prices

2. **Manage Coaches:**
   - Go to Admin Dashboard
   - Click "Coaches" tab
   - Add/Edit/Delete coaches
   - Set hourly rates

3. **Manage Equipment:**
   - Go to Admin Dashboard
   - Click "Equipment" tab
   - Add/Edit/Delete equipment
   - Set stock levels and rental prices

4. **Manage Pricing Rules:**
   - Go to Admin Dashboard
   - Click "Pricing Rules" tab
   - Create rules for:
     - Peak hours (e.g., 6 PM - 9 PM)
     - Weekends
     - Holidays
     - Premium courts
   - Set multipliers or surcharges

## Example Pricing Rules

### Peak Hour Rule
```json
{
  "name": "Evening Peak Hours",
  "type": "peak_hour",
  "startTime": "18:00",
  "endTime": "21:00",
  "multiplier": 1.5,
  "isActive": true,
  "courtType": "all"
}
```

### Weekend Rule
```json
{
  "name": "Weekend Surcharge",
  "type": "weekend",
  "daysOfWeek": [0, 6],
  "surcharge": 5,
  "isActive": true,
  "courtType": "all"
}
```

## Database Models

### Court
- name, type (indoor/outdoor), basePrice, isActive

### Coach
- name, email, phone, hourlyRate, isAvailable

### Equipment
- name, type (racket/shoes/other), totalStock, rentalPrice

### Booking
- user, court, startTime, endTime, resources (rackets, shoes, coach), status, pricingBreakdown

### PricingRule
- name, type, startTime, endTime, daysOfWeek, multiplier, surcharge, isActive, courtType

### User
- name, email, phone, role (user/admin)

## Key Features Implementation

### Multi-Resource Availability Check

The system checks three resources simultaneously:
1. **Court Availability**: No overlapping bookings on the same court
2. **Coach Availability**: No overlapping bookings for the same coach
3. **Equipment Availability**: Total booked equipment doesn't exceed stock

### Dynamic Pricing Calculation

Price is calculated in real-time based on:
1. Base court price
2. Active pricing rules (peak hours, weekends, etc.)
3. Equipment rental fees
4. Coach hourly rates

## Troubleshooting

### Backend Issues

1. **MongoDB Connection Error:**
   - Ensure MongoDB is running
   - Check `.env` file has correct `MONGODB_URI`
   - Verify MongoDB connection string format

2. **Port Already in Use:**
   - Change `PORT` in `.env` file
   - Or kill the process using port 5000

### Frontend Issues

1. **API Connection Error:**
   - Ensure backend is running on port 5000
   - Check `REACT_APP_API_URL` in frontend `.env`
   - Verify CORS is enabled in backend

2. **Build Errors:**
   - Delete `node_modules` and reinstall
   - Clear npm cache: `npm cache clean --force`

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm start  # Runs on http://localhost:3000 with hot-reload
```

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name sports-facility-api
   ```

### Frontend
1. Build the React app:
   ```bash
   cd frontend
   npm run build
   ```
2. Serve the `build` folder using a web server (nginx, Apache, or serve)
   ```bash
   npm install -g serve
   serve -s build
   ```

## Future Enhancements

- User authentication and authorization
- Payment integration
- Email notifications
- Calendar view for bookings
- Waitlist functionality
- Recurring bookings
- Mobile app

## License

This project is created for the Acorn Globus Assignment.

## Contact

For questions or issues, please refer to the assignment guidelines or contact the development team.

