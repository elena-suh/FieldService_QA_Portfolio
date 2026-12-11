
# Field Service Management System
## Login Test Scenarios

### Feature: User Authentication

| Test ID | Scenario | Test Data | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC01 | Login as Admin | admin / admin123 | Login successful | Login successful | PASS |
| TC02 | Login as Technician | technician / tech123 | Login successful | Login successful | PASS |
| TC03 | Login with incorrect password | admin / wrong123 | Error message displayed | Error message displayed | PASS |
| TC04 | Login with unknown username | unknown / test123 | Error message displayed | Error message displayed | PASS |

### Test Summary

- Total test cases: 4
- Passed: 4
- Failed: 0
- Execution type: Manual functional testing
- Feature tested: User authentication

### Observations

- Both valid demo accounts authenticated successfully.
- Invalid credentials were rejected.
- The application displayed appropriate error messages.


## Work Order Management — Manual Test Results

| ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC05 | View work orders after login | Work order table displays available orders | Five initial work orders displayed | PASS |
| TC06 | Search by work order ID | Matching work order is displayed | Search returned the matching order | PASS |
| TC07 | Search by description | Matching work order is displayed | Search returned the matching order | PASS |
| TC08 | Filter by status | Only orders with the selected status are displayed | Status filter worked | PASS |
| TC09 | Filter by priority | Only orders with the selected priority are displayed | Priority filter worked | PASS |
| TC10 | Create a work order | New order is saved and displayed with a generated ID | Two new orders created successfully | PASS |
| TC11 | View technicians | Technician list is displayed | Three technicians returned | PASS |
| TC12 | Assign technician to work order | Selected technician is assigned and status becomes Assigned | Assignments to John Smith and Sarah Johnson succeeded | PASS |
| TC13 | Set Assigned status without a technician | System rejects the update | Update was rejected | PASS |
| TC14 | Update work order status | Selected status is saved and displayed | Status updates worked | PASS |
| TC15 | Complete an In Progress work order with notes | Order becomes Completed and notes are saved | Completion succeeded | PASS |
| TC16 | Verify completed order in completion form | Completed order is no longer available for completion | Order disappeared from the completion dropdown | PASS |
| TC17 | Logout | User returns to the login screen | Logout worked | PASS |

## Additional Testing — Not Yet Executed

The following scenarios are planned for API automation:

- Login with missing username or password.
- Create a work order with an invalid priority.
- Create a work order with an empty description through the API.
- Assign a non-existent technician.
- Update a non-existent work order.
- Attempt to complete an order that is not In Progress.
- Attempt to complete an order without completion notes through the API.
