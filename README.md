# AI-Assisted QA Automation Portfolio
## Field Service Management System

### Project Overview

This project demonstrates a practical QA automation approach for a Field Service Management (FSM) application.

The application simulates a utility field-service environment where office staff can manage work orders, assign technicians, update work order statuses, and record completion notes.

The project is designed to demonstrate manual testing, UI automation, API testing, AI-assisted test design, and CI/CD practices.

### Application Features

- User login with role-based demo accounts
- Work order creation and management
- Technician management
- Work order assignment
- Work order status updates
- Work order search and filtering
- Work order completion with notes

### Technology Stack

| Area | Technology |
|---|---|
| Backend | Node.js, Express |
| Frontend | HTML, CSS, JavaScript |
| UI Automation | Playwright (planned) |
| API Testing | Playwright API testing (planned) |
| AI Assistance | GitHub Copilot |
| CI/CD | GitHub Actions (planned) |

### Project Structure

```text
AutomationPortfolio/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   └── server.js
├── docs/
│   └── Test-Scenarios.md
├── package.json
└── README.md
```

### How to Run the Application

**Prerequisites**
- Node.js
- npm

**Installation**

```bash
npm install
```

**Start the application**

```bash
npm start
```

Open the application in your browser:

http://localhost:3000

### Demo Credentials

| Role | Username | Password |
|---|---|---|
| Admin | admin | admin123 |
| Technician | technician | tech123 |

### Testing

Manual functional testing has been performed for the main application features.

Test scenarios and execution results are documented in:

`docs/Test-Scenarios.md`

Planned automation coverage includes:
- UI functional and regression tests
- API positive and negative tests
- Input validation and error handling
- Automated test execution through GitHub Actions

### Current Limitations

- Application data is stored in memory and resets when the server restarts.
- Authentication is simplified for demonstration purposes and is not production-grade security.
- Automated UI and API tests are planned for subsequent project phases.

### Project Goals

The goal is to demonstrate practical QA skills through a working application and a structured testing approach, including the use of AI tools to support test design, automation development, and code review.