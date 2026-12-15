

# Field Service Management System — Test Documentation

## 1. Manual Testing Summary

Manual functional testing was performed to validate the main application features and user workflows.

**Features covered:**
- User authentication: valid and invalid login credentials for Admin and Technician roles.
- Work order management: viewing, searching, filtering, and creating work orders.
- Technician management: viewing technicians and assigning them to work orders.
- Work order status management: validating status updates and business rules.
- Work order completion: completing work orders with notes.
- User session management: logout functionality.


## 2. Automated Testing — Playwright

### UI Automation

UI tests validate application functionality and user workflows through browser interactions.

Coverage includes, but is not limited to:
- Login page display and user authentication
- Work order dashboard and data display
- Work order search and filtering
- Work order creation and input validation
- Technician assignment, reassignment, and unassignment
- Work order status updates
- Work order completion and completion notes
- Business rule enforcement and availability of actions based on work order status

### API Automation

API tests validate backend endpoints directly, covering successful operations, negative scenarios, input validation, and business rules.

Coverage includes, but is not limited to:
- API health check
- User authentication for Admin and Technician
- Work order retrieval and creation
- Technician retrieval
- Work order assignment, reassignment, and unassignment
- Work order status updates
- Work order completion
- Missing and invalid input validation
- Non-existent resource handling
- Business rule enforcement for work order status transitions

### Test Execution Results

| Metric | Result |
|---|---|
| Automation framework | Playwright |
| UI tests | 25 |
| API tests | 33 |
| Total automated tests | 58 |
| Latest execution | All tests passed |
| Browser | Chromium |

*Results reflect the latest confirmed test execution.*

## 3. Continuous Integration — GitHub Actions

Automated tests run through GitHub Actions on pushes to the main branch and pull requests targeting main.

The workflow:
- Checks out the repository.
- Sets up Node.js and installs dependencies.
- Installs the Playwright browser.
- Starts the application server.
- Executes the Playwright test suite.
- Generates and uploads an HTML test report as a GitHub Actions artifact.
