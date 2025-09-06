# Parking Reservation System - Frontend

**A modern React/Next.js frontend application for the WeLink Cargo parking reservation system.**

This is a comprehensive frontend implementation built with Next.js 15, TypeScript, and Mantine UI components. It provides a complete user interface for parking management including gate check-in, employee checkout, and admin dashboard functionality.

## 🚀 Features

### **Gate Screen (`/gate`)**
- **Visitor Check-in**: QR code scanning and manual entry
- **Subscriber Check-in**: Subscription ID verification with real-time validation
- **Zone Status**: Real-time parking zone availability and occupancy
- **Receipt Generation**: Printable check-in receipts with QR codes

### **Checkpoint Screen (`/checkpoint`)**
- **Ticket Scanning**: QR code scanning for checkout
- **Manual Entry**: Ticket ID input for checkout
- **Subscription Verification**: Automatic subscription lookup and validation
- **Receipt Generation**: Detailed checkout receipts with pricing breakdown
- **Zone Status**: Real-time zone information

### **Admin Dashboard (`/admin`)**
- **Overview**: System statistics and quick actions
- **Zone Management**: Real-time zone status and controls
- **Category Management**: Rate management for different vehicle categories
- **Subscription Management**: View and manage active subscriptions
- **Reports**: Parking state reports and analytics

### **Authentication**
- **Login System**: Secure JWT-based authentication
- **Role-based Access**: Different interfaces for different user types
- **Session Management**: Persistent login state with auto-logout

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **UI Library**: Mantine UI v8
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS
- **Icons**: Tabler Icons
- **Real-time**: WebSocket integration

## 📋 Prerequisites

- **Node.js**: Version 18.0 or higher
- **npm**: Version 8.0 or higher
- **Backend Server**: The parking reservation backend must be running

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### 3. Start Backend Server

Make sure the backend server is running on port 3000. From the project root:

```bash
# In the main project directory
npm start
```

## 📁 Project Structure

```
parking-frontend/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin dashboard page
│   ├── checkpoint/        # Employee checkout page
│   ├── gate/              # Gate check-in page
│   ├── login/             # Login page
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── screens/           # Main screen components
│   ├── providers/         # Context providers
│   └── ui/                # Reusable UI components
├── hooks/                 # Custom React hooks
├── services/              # API and WebSocket services
├── store/                 # Zustand state management
├── types/                 # TypeScript type definitions
└── lib/                   # Utility functions
```


## 🌐 API Integration

The frontend integrates with the following backend endpoints:

### **Authentication**
- `POST /api/v1/auth/login` - User login

### **Master Data**
- `GET /api/v1/master/gates` - Get all gates
- `GET /api/v1/master/zones` - Get all zones
- `GET /api/v1/master/categories` - Get all categories

### **Subscriptions**
- `GET /api/v1/subscriptions/:id` - Get subscription details

### **Tickets**
- `POST /api/v1/tickets/checkin` - Check in a vehicle
- `POST /api/v1/tickets/checkout` - Check out a vehicle
- `GET /api/v1/tickets/:id` - Get ticket details

### **Admin**
- `GET /api/v1/admin/reports/parking-state` - Get parking state report
- `PUT /api/v1/admin/categories/:id` - Update category rates
- `PUT /api/v1/admin/zones/:id/open` - Open/close zones
- `POST /api/v1/admin/rush-hours` - Create rush hour rates
- `POST /api/v1/admin/vacations` - Create vacation rates
- `GET /api/v1/admin/subscriptions` - Get all subscriptions

### **WebSocket**
- `ws://localhost:3000/api/v1/ws` - Real-time updates

## 🔐 Authentication

The application uses JWT-based authentication with the following test credentials:

- **Admin**: `admin` / `admin123`
- **Employee**: `employee` / `employee123`

## 🎨 UI Components

### **Mantine UI Components Used**
- **Layout**: AppShell, Container, Grid, Stack, Group
- **Forms**: TextInput, NumberInput, Select, Button, Switch
- **Data Display**: Table, Card, Badge, Alert, Modal, Stepper
- **Navigation**: Tabs, Drawer, Burger
- **Feedback**: Notifications, LoadingOverlay, Progress

### **Custom Components**
- **ZoneStatusCard**: Reusable zone status display
- **TimeDisplay**: Real-time clock component
- **AuthGuard**: Route protection wrapper
- **ErrorBoundary**: Error handling wrapper

## 🔄 Real-time Features

The application includes real-time updates via WebSocket:

- **Zone Updates**: Live zone status and occupancy
- **Admin Updates**: Real-time admin notifications
- **Connection Status**: Visual connection indicator

## 📱 Responsive Design

The application is fully responsive with:
- **Mobile-first approach**
- **Breakpoint-based layouts**
- **Touch-friendly interfaces**
- **Adaptive navigation**

## 🚀 Deployment

### **Production Build**

```bash
npm run build
npm run start
```
