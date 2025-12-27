# GearGuard - The Ultimate Maintenance Tracker

A full-stack web application for equipment tracking and maintenance workflow management, built for hackathon demonstration.

## 🚀 Features

- **Equipment Management**: Track equipment with departments, locations, and maintenance teams
- **Kanban Board**: Drag-and-drop workflow for maintenance requests (NEW → IN_PROGRESS → REPAIRED → SCRAP)
- **Calendar View**: Schedule and view preventive maintenance
- **Smart Automation**: Auto-assign teams, scrap equipment logic, maintenance counters
- **Clean UI**: Professional, Odoo-like enterprise interface

## 🛠 Tech Stack

**Backend:**
- Node.js + Express
- Prisma ORM
- PostgreSQL

**Frontend:**
- React + Vite
- Tailwind CSS
- React Query
- React Beautiful DnD

## 📋 Prerequisites

- Node.js (v16+)
- PostgreSQL database
- npm or yarn

## 🏃‍♂️ Quick Start

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Database Setup

```bash
# Create a PostgreSQL database named 'gearguard'
# Update server/.env with your database URL

# Example .env:
DATABASE_URL="postgresql://username:password@localhost:5432/gearguard?schema=public"
PORT=3001
```

### 3. Initialize Database

```bash
# Run migrations
cd server
npx prisma migrate dev --name init

# Seed with sample data
node seed.js
```

### 4. Start Development Servers

```bash
# From root directory - starts both backend and frontend
npm run dev

# Or start individually:
# Backend: npm run server
# Frontend: npm run client
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## 📊 Sample Data

The seed script creates:
- 4 maintenance teams (Electrical, Mechanical, HVAC, IT Support)
- 5 pieces of equipment across different departments
- 5 maintenance requests in various stages

## 🎯 Core Workflows

### Equipment Management
1. Add equipment with department, location, and assigned team
2. View maintenance request count per equipment
3. Click "Maintenance" button to create requests

### Kanban Board
1. Drag requests between columns to update status
2. Moving to SCRAP automatically marks equipment as scrapped
3. Overdue requests show warning indicators

### Calendar View
1. View preventive maintenance scheduled dates
2. Navigate between months
3. Click dates to see scheduled tasks

## 🔧 API Endpoints

### Equipment
- `GET /api/equipment` - List all equipment
- `POST /api/equipment` - Create equipment
- `GET /api/equipment/:id/maintenance` - Get equipment maintenance requests

### Maintenance Requests
- `POST /api/maintenance` - Create request (auto-assigns team)
- `PATCH /api/maintenance/:id/status` - Update status
- `PATCH /api/maintenance/:id/assign` - Assign technician
- `GET /api/maintenance/:id` - Get request details

### Views
- `GET /api/kanban` - Kanban board data
- `GET /api/calendar` - Calendar view data
- `GET /api/dashboard` - Dashboard statistics
- `GET /api/teams` - Maintenance teams

## 🎨 UI Design Principles

- Clean, neutral color palette (grays, soft blues)
- Rounded cards with subtle shadows
- Color used strategically for status and warnings
- Professional enterprise feel
- Responsive design

## 🚧 Hackathon Notes

This is a prototype focused on:
- **Working over perfect**: Functional demo with core features
- **Clarity over abstraction**: Simple, readable code
- **Demo impact**: Visible workflows and automation

## 📝 Future Enhancements

- User authentication and roles
- File attachments for requests
- Email notifications
- Advanced reporting
- Mobile app
- Integration with IoT sensors

## 🤝 Contributing

This is a hackathon prototype. For production use, consider:
- Adding comprehensive error handling
- Implementing proper authentication
- Adding input validation
- Writing tests
- Optimizing performance

---

Built with ❤️ for the hackathon. Demo the future of maintenance management!