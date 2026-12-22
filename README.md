# 📲 SurplusShare: High-Fidelity Surplus Food Sharing Platform

Welcome to **SurplusShare** — a premium, high-fidelity platform designed to seamlessly connect Food Donors (restaurants, caterers, individuals, organizations) with Receivers/NGOs to reduce waste and redistribute books, clothes, and surplus food.

Built with state-of-the-art visual standards resembling premium food-delivery services like **Swiggy** and **Zomato**, featuring curated harmonized colors, modern typography, fluid transition preloaders, and real imagery.

---

## 🔗 Deployed Client Preview
You can instantly access and interact with the high-fidelity web client on your mobile phone or browser:

👉 **[https://surplus-share-mobile-web.vercel.app](https://surplus-share-mobile-web.vercel.app)**

*📥 **Direct APK download:** Tapping the orange **Download Android APK** button directly inside the live web app will download the release APK installer!*

---

## 🎨 Tech Stack & Architecture

```mermaid
graph TD
    A[Mobile Web Client - Expo/React Native] -->|REST / Real-time| B[Backend Server - Node.js/Express]
    C[Native Mobile App - Flutter] -->|REST / Real-time| B
    B -->|Database| D[Firebase Cloud Firestore & Authentication]
    B -->|AI Processing| E[Gemini API Need Matcher]
```

### 1. **Web Client (`/frontend`)**
* **Framework**: React Native for Web & Expo
* **State Management**: React Context, hooks, and localized caching
* **Visuals**: CURATED warm palette (`#FC8019` Swiggy Orange, `#E23744` Zomato Crimson, `#1D9E75` Emerald), micro-animations, fast track developer auth switcher.

### 2. **Flutter Native App (`/surplus_share`)**
* **Framework**: Flutter (Dart)
* **State Management**: Riverpod (Providers & StateNotifier)
* **Features**: Google Maps with pin clustering, custom painter item grids, cooked-on date expiry countdown timers, image picker mock-uploads.

### 3. **NodeJS Backend (`/backend`)**
* **Framework**: Node.js & Express
* **Database**: Firebase Client/Server SDK Integration
* **Services**: Geocoding, Gemini AI match suggestions, status workflow handlers.

---

## 🚀 Local Installation & Running Guide

### 📱 Running the Web Client
1. Navigate to `/frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run web
   ```

### 🛠️ Running the Flutter Native App
1. Navigate to `/surplus_share`
2. Ensure Android NDK version `27.0.12077973` is available (managed via Gradle automatically).
3. Run local diagnostics check:
   ```bash
   flutter analyze
   ```
4. Start compilation to simulator/connected device:
   ```bash
   flutter run
   ```

---

## 🛡️ License
Distributed under the MIT License. Developed with ❤️ by Antigravity paired with parthsharma17prs.
