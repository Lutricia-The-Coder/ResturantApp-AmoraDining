# Amora Dining – Restaurant Ordering Application

## 1. Project Overview

Amora Dining is a full-stack restaurant ordering mobile application developed using React Native, Expo, TypeScript, Node.js, Express, and PostgreSQL.

The application allows customers to create accounts, browse restaurant menus, customise food items, manage shopping carts, make payments, and track their orders.

It also provides an administrator dashboard for managing restaurant information, food items, customer orders, and sales analytics.

The application supports Android devices and can be built into an installable APK using Expo Application Services (EAS Build). A web version can also be deployed using Vercel.

## 2. Application Design

**Amora Dining Wireframes:**<br>
https://www.figma.com/design/6RgfT7xO2gyexsTfVI5RLI

**Amora Dining Moodboard:**<br>
https://www.figma.com/board/cAe97pHgMH630erJbkl1Xy

**Amora Dining Interactive Prototype:**<br>
https://www.figma.com/design/Fd4aTRXXNFwlJruMmywONk

**Amora Dining APK to install**
https://drive.google.com/file/d/1GiBA_uv4VYr1_GrB3JynBUYJPHVgh9gF/view?usp=sharing

## Preview

<table>
  <tr>
    <td align="center"><strong>Menu</strong><br><img src="assets/preview/menu.jpg" alt="Amora Dining menu screen" width="220"></td>
    <td align="center"><strong>Cart</strong><br><img src="assets/preview/cart.jpg" alt="Amora Dining cart screen" width="220"></td>
    <td align="center"><strong>Profile</strong><br><img src="assets/preview/profile.jpg" alt="Amora Dining customer profile screen" width="220"></td>
  </tr>
  <tr>
    <td align="center"><strong>Checkout</strong><br><img src="assets/preview/checkout.jpg" alt="Amora Dining checkout screen" width="220"></td>
    <td align="center"><strong>Orders</strong><br><img src="assets/preview/orders.jpg" alt="Amora Dining orders screen" width="220"></td>
    <td align="center"><strong>Order History</strong><br><img src="assets/preview/order-history.jpg" alt="Amora Dining order history screen" width="220"></td>
  </tr>
  <tr>
    <td align="center"><strong>Registration</strong><br><img src="assets/preview/registration.jpg" alt="Amora Dining registration screen" width="220"></td>
    <td></td>
    <td></td>
  </tr>
</table>

## 3. Main Features

### Customer Features

- Customer registration and login.
- Customer profile viewing and updating.
- Browse food categories and available menu items.
- View food item descriptions, ingredients, images, and prices.
- Customise food items using sides, drinks, and extras.
- Additional prices for selected customisation options.
- Ingredient-removal requests.
- Add food items to the shopping cart.
- Update cart quantities.
- Edit food item customisations.
- Remove individual cart items.
- Clear the shopping cart.
- View checkout details and order totals.
- Update the delivery address during checkout.
- Make payments using Paystack hosted checkout.
- View order history and order details.
- View payment and order statuses.

### Administrator Features

- Administrator dashboard.
- View customer orders and payment statuses.
- View order and revenue analytics.
- Manage restaurant information.
- Add new food items.
- Update existing food items.
- Delete food items.
- Manage menu availability.
- Manage food customisation options for individual menu items.

## 4. Technologies Used

### Frontend

- React Native
- Expo
- TypeScript
- Redux Toolkit
- React Redux
- React Navigation
- Axios
- Expo SecureStore

### Backend

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Neon PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- Paystack Payment Integration

### Deployment and Build Tools

- Git and GitHub
- Render – Backend hosting
- Vercel – Frontend web hosting
- Expo Application Services (EAS) – Android APK builds

## 5. Project Structure

```text
AmoraDining/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── navigation/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── store/
│   │   └── utils/
│   ├── assets/
│   ├── App.tsx
│   ├── app.json
│   ├── eas.json
│   └── package.json
│
├── assets/
├── .gitignore
└── README.md
```

The frontend and backend are organised into separate folders to maintain a clear separation of responsibilities.

## 6. Requirements

Before running the application, install:

- Node.js
- npm
- Expo development tools
- Android device or Android emulator for Android testing
- PostgreSQL database or Neon PostgreSQL account
- Paystack API credentials
- Git

## 7. Backend Installation and Setup

The backend handles authentication, customer profiles, restaurant information, menu items, cart operations, orders, and payment verification.

### Step 1: Open the project

Open PowerShell and navigate to the project folder:

```powershell
cd C:\Users\Admin\AmoraDining
```

### Step 2: Navigate to the backend

```powershell
cd backend
```

### Step 3: Install dependencies

```powershell
npm.cmd install
```

### Step 4: Configure environment variables

Create a `.env` file inside the backend folder.

Add your own configuration values:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_private_jwt_secret
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_CALLBACK_URL=https://amora-dining-api.onrender.com/api/payment/return
```

Replace the example values with your actual credentials.

The callback URL must match the public callback endpoint configured in the backend.

**Important:** Never upload your `.env` file, database password, JWT secret, or Paystack secret key to GitHub.

### Step 5: Start the backend server

For development, run:

```powershell
npm.cmd run dev
```

The local backend API runs at:

```text
http://localhost:5000
```

To check whether the API is running, open:

```text
http://localhost:5000/api/health
```

### Step 6: Build the backend

To check the TypeScript backend build:

```powershell
npm.cmd run build
```

To run the compiled backend:

```powershell
npm.cmd start
```

## 8. Frontend Installation and Setup

The frontend provides the mobile application interface and communicates with the backend API.

### Step 1: Open a second PowerShell terminal

Navigate to the frontend folder:

```powershell
cd C:\Users\Admin\AmoraDining\frontend
```

### Step 2: Install dependencies

```powershell
npm.cmd install
```

### Step 3: Start the Expo development server

```powershell
npx.cmd expo start
```

### Step 4: Run the application

To run the application in a web browser:

```powershell
npx.cmd expo start --web
```

To run on an Android emulator:

```powershell
npx.cmd expo start --android
```

To test on a physical Android device, install Expo Go and scan the QR code displayed by Expo.

When using a locally running backend, the Android device and development computer must be able to communicate over the network.

## 9. Android APK Build

Amora Dining can be packaged into an installable Android APK using Expo Application Services (EAS Build).

### Step 1: Install EAS CLI

```powershell
npm.cmd install -g eas-cli
```

### Step 2: Sign in to Expo

```powershell
eas.cmd login
```

### Step 3: Configure the Android application

The frontend `app.json` contains the Expo application configuration.

The Android package identifier is:

```text
com.amoradining.app
```

The application also uses the custom URL scheme:

```text
amoradining
```

This allows the installed application to receive supported payment-return deep links.

### Step 4: Configure EAS Build

Run:

```powershell
eas.cmd build:configure
```

### Step 5: Configure the APK build profile

The `frontend/eas.json` file contains the following build configuration:

```json
{
  "cli": {
    "version": ">= 28.5.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Step 6: Build the Android APK

Run from the frontend folder:

```powershell
eas.cmd build --platform android --profile preview
```

EAS uploads the project and builds the Android APK remotely.

### Step 7: Install the APK

1. Open the completed build link provided by Expo.
2. Download the APK onto an Android device.
3. Allow installation from the relevant source if Android requests permission.
4. Install Amora Dining.
5. Open the application and test its features.

## 10. Payment Integration

Amora Dining uses Paystack hosted checkout for payment processing.

The backend initialises payment transactions and verifies payment results before confirming orders.

The payment process includes:

1. The customer proceeds to checkout.
2. The backend creates an order and initialises a Paystack transaction.
3. The customer completes payment through Paystack hosted checkout.
4. Paystack returns the customer through the configured callback.
5. The application receives the payment reference and requests backend verification.
6. The backend verifies the transaction with Paystack.
7. A successful payment updates the order payment status and confirms the order.

Only safe card display information, such as card brand and the last four digits, is stored after successful payment verification.

Raw card numbers and CVVs are not stored by the application.

Paystack test credentials should be used during development and testing.

## 11. Database

The application uses PostgreSQL hosted through Neon.

The database stores information relating to:

- Users
- Restaurants
- Food categories
- Food items
- Food customisation options
- Optional ingredients
- Shopping carts
- Cart items
- Orders
- Order items

Food customisation options are associated with individual menu items and include sides, drinks, extras, and their additional prices.

## 12. Deployment

### Backend Hosting – Render

The backend is deployed using Render.

**Backend API:**

https://amora-dining-api.onrender.com

**Health Check:**

https://amora-dining-api.onrender.com/api/health

The backend uses Neon PostgreSQL for database storage and Paystack for payment processing.

### Frontend Hosting – Vercel

The frontend web application is deployed through Vercel.

The Vercel deployment is connected to the project's GitHub repository and uses the `frontend` folder as its root directory.

The Expo web export produces the `dist` output directory.

The deployed frontend communicates with the hosted Render API over HTTPS.

## 13. Running the Complete Application Locally

For local development, two terminal windows are required.

**Terminal 1 – Backend**

```powershell
cd C:\Users\Admin\AmoraDining\backend
npm.cmd run dev
```

**Terminal 2 – Frontend**

```powershell
cd C:\Users\Admin\AmoraDining\frontend
npx.cmd expo start
```

Both servers must be running for the frontend to communicate with the local backend.

For Android APK installation outside the local development environment, the backend must be deployed and accessible over HTTPS.

## 14. Security Notes

- Passwords are hashed before storage using bcryptjs.
- Protected API endpoints require authentication.
- Administrator endpoints require administrator access.
- Sensitive environment variables must not be committed to source control.
- Raw payment card details and CVVs are not stored.
- Payment verification is performed through the backend.
- Database access is handled through the backend API.

## 15. GitHub Repository

**Amora Dining GitHub Repository:**

https://github.com/Lutricia-The-Coder/ResturantApp-AmoraDining.git

---

## Project Information

| Detail | Description |
|---|---|
| Project Name | Amora Dining |
| Project Type | Restaurant Ordering Application |
| Frontend | React Native, Expo, TypeScript |
| State Management | Redux Toolkit |
| Backend | Node.js, Express, TypeScript |
| Database | Neon PostgreSQL |
| Authentication | JWT and bcryptjs |
| Payment Integration | Paystack |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |
| Android Build | Expo EAS Build |
| Android Package | `com.amoradining.app` |

**Amora Dining – Restaurant Ordering Application**