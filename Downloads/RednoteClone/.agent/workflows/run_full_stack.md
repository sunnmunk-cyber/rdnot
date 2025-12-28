---
description: Start the Full Stack Environment (Backend + Mobile)
---

# How to Run the Full Stack Application

This workflow guides you through starting the backend server and the mobile application to ensure they are connected.

## 1. Start the Backend Server

The backend is located in the `RednoteClone` directory. It uses Express and serves the API on port 5000.

```bash
cd RednoteClone
npm run dev
```

**Note:** The server will run on `http://localhost:5000`. 
- For Android Emulator, the app connects via `http://10.0.2.2:5000`.
- For iOS Simulator, the app connects via `http://localhost:5000`.
- For Physical Devices, ensure your computer and phone are on the same Wi-Fi, and update `LifeShareMobile/src/config/api.ts` with your computer's local IP address.

## 2. Seed the Database (Optional)

If the app is empty, you can seed it with initial data:

```bash
// turbo
cd RednoteClone
npx tsx server/seed.ts
```

## 3. Start the Mobile App

Open a new terminal for the mobile app:

```bash
cd LifeShareMobile
npx expo start
```

## 4. Verification

1.  Open the App.
2.  Go to the **Login Screen**.
3.  Use the "DEV MODE: Bypass Login" button (configured in `LoginScreen.tsx` for easy testing) or create a new account.
4.  Check the **Home Feed**. If you see posts (Coffee, Paris, etc.), the connection is successful!
