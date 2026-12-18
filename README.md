# Amora Dining – Restaurant Ordering Application

## 1. Project Overview

Amora Dining is a full-stack restaurant ordering mobile application developed using React Native, Expo, TypeScript, Node.js, Express, and PostgreSQL.

The application allows customers to create accounts, browse restaurant menus, customise food items, manage their shopping carts, make payments, and track their orders.

It also provides an administrator dashboard for managing restaurant information, food items, customer orders, and sales analytics.

The application is developed as an Android-compatible mobile application and can be built into an APK for installation on Android devices.

## 2. Design

**Amora Dining Wireframes:**

https://www.figma.com/design/6RgfT7xO2gyexsTfVI5RLI

## 3. Main Features

### Customer Features
- Customer registration and login.
- Customer profile viewing and updating.
- Browse food categories and available menu items.
- View food item descriptions, ingredients, images, and prices.
- Customise food items by selecting sides, drinks, and extras.
- Remove optional ingredients.
- Add food items to the shopping cart.
- Update cart quantities.
- Edit food item customisations.
- Remove individual cart items.
- Clear the shopping cart.
- View checkout details and order totals.
- Update the delivery address during checkout.
- Make payments using Paystack hosted checkout.
- View order history and order details.

### Administrator Features
- Administrator dashboard.
- View customer orders and payment statuses.
- View order and revenue analytics.
- Manage restaurant information.
- Add new food items.
- Update existing food items.
- Delete food items.
- Manage menu availability.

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
- Neon Database
- JSON Web Tokens (JWT)
- bcryptjs
- Paystack Payment Integration

## 5. Project Structure

```text
AmoraDining/
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   ├── assets/
│   └── package.json
│
├── assets/
│
└── README.md
```

The frontend and backend are organised into separate folders.

## 6. Requirements

Before running the application, install:

- Node.js
- npm
- Expo development tools
- Android device or Android emulator (for Android testing)
- PostgreSQL database or Neon PostgreSQL account
- Paystack test API credentials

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
PAYSTACK_SECRET_KEY=your_paystack_test_secret_key
PAYSTACK_CALLBACK_URL=https://amora-dining-api.onrender.com/api/orders/payment/callback
PAYSTACK_APP_RETURN_URL=amoradining://payment-return
```

Replace the example values with your actual credentials.

Set `PAYSTACK_CALLBACK_URL` to the public backend callback endpoint. For an
installed app, keep `PAYSTACK_APP_RETURN_URL=amoradining://payment-return`.
For Expo Go testing, set it to
`exp://<expo-dev-server-host>:8081/--/payment-return`.

**Important:** Never upload your `.env` file, database password, JWT secret, or Paystack secret key to GitHub.

### Step 5: Start the backend server

For development, run:

```powershell
npm.cmd run dev
```

The backend API will run at:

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

Keep the backend terminal running while using the application.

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

The Android device and development computer must be connected to the same Wi-Fi network when using a locally running backend.

## 9. Building the Android APK

Amora Dining can be packaged into an Android APK using Expo Application Services (EAS Build).

### Step 1: Install EAS CLI

From the frontend folder, run:

```powershell
npm.cmd install -g eas-cli
```

### Step 2: Sign in to Expo

```powershell
eas.cmd login
```

Sign in using your Expo account.

### Step 3: Configure the Android application

Check the frontend `app.json` file and make sure the application has an Android package identifier.

For example:

```json
{
  "expo": {
    "name": "Amora Dining",
    "slug": "amora-dining",
    "android": {
      "package": "com.amoradining.app"
    }
  }
}
```

Keep your existing Expo configuration and add or update the relevant properties rather than replacing other settings.

The Android package identifier must be unique.

### Step 4: Configure EAS Build

Run:

```powershell
eas.cmd build:configure
```

Follow the prompts to configure the project.

### Step 5: Create the APK build profile

Create an `eas.json` file inside the frontend folder with the following configuration:

```json
{
  "cli": {
    "version": ">= 16.0.0"
  },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### Step 6: Build the Android APK

Run this command from the frontend folder:

```powershell
eas.cmd build --platform android --profile preview
```

EAS will upload the project and build the Android APK remotely.

When the build is complete, Expo will provide a link to download the APK.

### Step 7: Install the APK

1. Download the generated APK to your Android device.
2. Open the downloaded APK.
3. Allow installation from the relevant source if Android requests permission.
4. Complete the installation.
5. Open Amora Dining.

**Important:** The APK must connect to a publicly accessible backend API when used outside your development computer's local network. Before distributing the APK, deploy the backend to a hosting service and update the frontend API base URL to use the deployed HTTPS API address. Do not use `localhost` or a private Wi-Fi IP address as the production API address.

## 10. Payment Integration

Amora Dining uses Paystack hosted checkout for payment processing.

The backend initialises payment transactions and verifies payment results before confirming orders.

Only safe card display information, such as the card brand and last four digits, is stored after successful payment verification.

Raw card numbers and CVVs are not stored by the application.

Paystack test credentials and test payment details should be used during development.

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

## 12. Running the Complete Application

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

Both servers must be running for the frontend to communicate with the backend.

For Android APK installation outside the local development environment, the backend must be deployed and accessible over HTTPS.

## 13. Security Notes

- Passwords are securely hashed before storage.
- Protected API endpoints require authentication.
- Administrator endpoints require administrator access.
- Sensitive environment variables must not be committed to source control.
- Raw payment card details and CVVs are not stored in the application.

## 14. Repository

**GitHub Repository:**

https://github.com/Lutricia-The-Coder/ResturantApp-AmoraDining.git

---

**Project Name:** Amora Dining  
**Project Type:** Restaurant Ordering Mobile Application  
**Frontend:** React Native, Expo, TypeScript  
**Backend:** Node.js, Express, TypeScript  
**Database:** Neon PostgreSQL  
**Payment Integration:** Paystack  
**Android Build:** Expo Application Services (EAS Build)