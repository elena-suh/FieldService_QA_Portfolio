# QA Automation Portfolio
## Project Overview

This project demonstrates an end-to-end QA approach for a Field Service Management (FSM) application, simulating a utility field-service environment.

The application allows office staff to manage work orders, assign technicians, update work order statuses, and record completion notes.

The project demonstrates practical QA skills across application testing, UI automation, API testing, AI-assisted test design, and Continuous Integration (CI).

## Application Features

- Role-based demo login (Admin and Technician)
- Work order creation and management
- Technician management
- Work order assignment and unassignment
- Work order status updates
- Work order search and filtering
- Work order completion with notes
- Business rule validation and error handling

## Technology Stack

| Area | Technology |
|---|---|
| Backend | Node.js, Express |
| Frontend | HTML, CSS, JavaScript |
| UI Automation | Playwright |
| API Testing | Playwright API testing |
| AI Assistance | GitHub Copilot |
| CI | GitHub Actions |
| Version Control | Git, GitHub |

## Project Structure

```text
FieldService_QA_Portfolio/
├── .github/
│   └── workflows/
│       └── playwright.yml
├── docs/
│   └── Test-Scenarios.md
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   └── server.js
├── tests/
│   ├── api.spec.js
│   ├── login.spec.js
│   ├── work-order-assignment.spec.js
│   ├── work-order-completion.spec.js
│   ├── work-order-status.spec.js
│   └── work-orders.spec.js
├── package.json
├── package-lock.json
├── playwright.config.js
└── README.md
```

## Test Automation

The project includes manual functional testing and automated UI and API testing using Playwright.

| Testing Type | Test Coverage |
|---|---|
| Manual Testing | 17 test cases covering core application functionality |
| UI Automation | 25 Playwright tests |
| API Automation | 33 Playwright tests |

**Latest automated test execution: 58 passed, 0 failed.**

Testing coverage includes authentication, work order management, technician assignment, status transitions, completion workflows, input validation, negative scenarios, and business rule enforcement.

Detailed test scenarios and execution results are available in [Test Documentation](docs/Test-Scenarios.md).


## Continuous Integration – GitHub Actions

A GitHub Actions workflow automatically executes the Playwright test suite when code is pushed to the main branch or a pull request is created.

The workflow:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs project dependencies.
4. Installs the Playwright browser.
5. Starts the application server.
6. Executes automated Playwright tests.
7. Generates and uploads an HTML test report.

The HTML test report is retained as a GitHub Actions artifact for 14 days.

[View GitHub Actions workflow](.github/workflows/playwright.yml)

## How to Run the Application

### Prerequisites

- Node.js
- npm

### Installation

```bash
npm install
```

### Start the application

```bash
npm start
```

Open the application in your browser:

http://localhost:3000

### Run Automated Tests

In a separate terminal:

```bash
npx playwright test
```

To display individual test results:

```bash
npx playwright test --reporter=list
```

## Demo Credentials

| Role | Username | Password |
|---|---|---|
| Admin | admin | admin123 |
| Technician | technician | tech123 |

## Current Limitations

- Application data is stored in memory and resets when the server restarts.
- Authentication is simplified for demonstration purposes and is not production-grade security.
- The application is a QA demonstration project, not a production-ready FSM system.

## Project Goals

The goal of this portfolio project is to demonstrate a practical QA workflow, combining application functionality, structured test design, UI and API automation, AI-assisted testing, and automated CI execution.
