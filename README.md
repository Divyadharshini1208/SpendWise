# 💰 SpendWise – Personal Expense Tracker

> **Track. Manage. Save.**

SpendWise is a modern and responsive personal finance management application designed to help users track their income, expenses, transactions, budgets, and financial goals in one place.

The application provides a simple and user-friendly interface for managing everyday finances while securely storing user data using Firebase.

---

## 🌐 Live Application

🚀 **Visit SpendWise:**
[https://spendwise-73483.web.app](https://spendwise-73483.web.app?utm_source=chatgpt.com)

---

## ✨ Features

### 🔐 Authentication

* Email and password registration
* Email and password login
* Google Sign-In
* Secure logout
* User-specific data
* Persistent authentication

### 📊 Dashboard

* Current balance
* Total income
* Total expenses
* Recent transactions
* Financial summary
* Spending insights

### 💸 Expense Management

* Add expenses
* Edit expenses
* Delete expenses
* Categorize expenses
* Track spending history
* Add transaction descriptions

### 💰 Income Management

* Add income
* Edit income
* Delete income
* Track different income sources
* View income history

### 📑 Transaction Management

* View all transactions
* Income and expense tracking
* Transaction categorization
* Transaction history
* Date-based transaction information

### 🎯 Financial Goals

* Create financial goals
* Set target amounts
* Track goal progress
* Update goal progress
* Monitor financial targets

### 🔔 Notifications

* Transaction notifications
* Goal-related notifications
* Application alerts

### 👤 Profile

* View profile information
* Manage account details
* Personalized user experience

### ⚙️ Settings

* Account settings
* Application preferences
* User customization

### 📱 Responsive Design

* Desktop support
* Tablet support
* Mobile-friendly interface
* Responsive navigation
* Modern UI

### 📲 Progressive Web App

* PWA support
* Service worker
* Web app manifest
* Installable web application

---

## 🛠️ Tech Stack

### Frontend

* React
* Vite
* JavaScript
* HTML5
* CSS3

### Backend & Cloud

* Firebase Authentication
* Cloud Firestore
* Firebase Hosting

### Tools & Libraries

* React Router
* Vite PWA Plugin
* Git
* GitHub
* Firebase CLI

---

## 🏗️ Project Architecture

```text
SpendWise
│
├── public/
│
├── src/
│   ├── components/
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Expenses.jsx
│   │   ├── Goals.jsx
│   │   ├── Income.jsx
│   │   ├── Login.jsx
│   │   ├── Notifications.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── Settings.jsx
│   │   └── Transactions.jsx
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── budgetService.js
│   │   ├── goalService.js
│   │   ├── notificationService.js
│   │   └── transactionService.js
│   │
│   ├── utils/
│   │   ├── calculations.js
│   │   ├── dateUtils.js
│   │   ├── demoData.js
│   │   ├── formatters.js
│   │   ├── insightsEngine.js
│   │   └── validators.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## 🔥 Firebase Integration

SpendWise uses Firebase as its cloud backend and hosting platform.

### Firebase Authentication

Authentication provides:

* Email/password authentication
* Google authentication
* User session management
* Secure logout

### Cloud Firestore

Firestore is used to store and manage:

* User information
* Income records
* Expense records
* Transactions
* Financial goals
* Notifications

User data is associated with the authenticated account to provide a personalized experience.

### Firebase Hosting

The production application is deployed using Firebase Hosting.

**Production URL:**

[https://spendwise-73483.web.app](https://spendwise-73483.web.app?utm_source=chatgpt.com)

---

## 🔄 Application Flow

```text
                ┌───────────────┐
                │     User      │
                └───────┬───────┘
                        │
                        ▼
              ┌───────────────────┐
              │ Register / Login  │
              └─────────┬─────────┘
                        │
                        ▼
              ┌───────────────────┐
              │   Authentication  │
              └─────────┬─────────┘
                        │
                        ▼
              ┌───────────────────┐
              │     Dashboard     │
              └─────────┬─────────┘
                        │
       ┌────────────────┼────────────────┐
       ▼                ▼                ▼
    Income           Expenses         Goals
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
              ┌───────────────────┐
              │    Firestore      │
              └─────────┬─────────┘
                        │
                        ▼
              ┌───────────────────┐
              │ Persistent Data   │
              └───────────────────┘
```

---

## 📊 Financial Calculations

SpendWise calculates the user's financial summary using:

```text
Balance = Total Income - Total Expenses
```

The application also provides:

* Total income
* Total expenses
* Current balance
* Spending categories
* Goal progress
* Transaction summaries
* Financial insights

---

## 🔐 Security

SpendWise uses Firebase security mechanisms to protect user data.

Security practices include:

* Firebase Authentication
* Firestore Security Rules
* User-specific data access
* Environment variables
* `.env` excluded from version control
* No private credentials committed to GitHub

---

## 📱 User Experience

SpendWise focuses on providing a clean and intuitive financial management experience.

The interface is designed to work across:

* 💻 Desktop
* 📱 Mobile
* 📲 Tablet

---

## 🚀 Deployment

The application is deployed using Firebase Hosting.

### Production Build

```bash
npm run build
```

### Firebase Deployment

```bash
firebase deploy --only hosting
```

### Live Website

[SpendWise – Live Application](https://spendwise-73483.web.app?utm_source=chatgpt.com)

---

## 🔮 Future Enhancements

* 📈 Advanced financial analytics
* 📊 Interactive spending charts
* 📅 Monthly and yearly financial reports
* 💳 Multiple account support
* 📤 Export transactions to CSV/PDF
* 🔔 Custom notification preferences
* 🌙 Dark mode
* 🤖 AI-powered financial insights
* 💡 Personalized saving recommendations
* 🔄 Recurring transactions
* 📆 Monthly budgeting
* 💱 Multiple currency support

---

## 👩‍💻 Developer

### Divyadharshini M

**B.Tech Information Technology**
Sri Krishna College of Technology

---

## ⭐ Project

If you find **SpendWise** useful, consider giving the repository a ⭐ on GitHub.

### 🔗 Links

**GitHub:**
[SpendWise GitHub Repository](https://github.com/Divyadharshini1208/SpendWise.git?utm_source=chatgpt.com)

**Live Application:**
[SpendWise Live Website](https://spendwise-73483.web.app?utm_source=chatgpt.com)

---

## 📄 License

This project is developed for educational and personal project purposes.
