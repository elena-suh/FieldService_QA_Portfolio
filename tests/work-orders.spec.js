
const { test, expect } = require('@playwright/test');

test('Admin should see work orders on the dashboard', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Verify dashboard is visible
    await expect(page.locator('#dashboard')).toBeVisible();

    // Verify work orders are displayed
    await expect(page.locator('#workOrdersTable')).toBeVisible();

    // Verify that five initial work orders are displayed
    // await expect(page.locator('#workOrdersTable tr')).toHaveCount(5);

});


test('Admin should search work orders by ID', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for the initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Search for work order 1002
    await page.locator('#searchInput').fill('1002');

    // Verify the matching work order is displayed
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Verify the correct work order is displayed
    await expect(page.locator('#workOrdersTable'))
        .toContainText('1002');

});
test('Admin should search work orders by description', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Search by description
    await page.locator('#searchInput').fill('Pipeline maintenance');

    // Verify only the matching work order is displayed
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Verify the matching description
    await expect(page.locator('#workOrdersTable'))
        .toContainText('Pipeline maintenance');
});

test('Admin should see no results when searching for an unknown work order', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Search for a work order that does not exist
    await page.locator('#searchInput').fill('UNKNOWN-999');

    // Verify that no work orders are displayed
    await expect(page.locator('#workOrdersTable tr').first()).not.toBeVisible();
});


test('Admin should filter work orders by New status', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select New status
    await page.locator('#statusFilter').selectOption('New');

    // Verify that at least one work order is displayed
    const rows = page.locator('#workOrdersTable tr');

    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0);

    // Verify that every displayed work order has New status
    for (let i = 0; i < rowCount; i++) {
    await expect(rows.nth(i)).toContainText('New');
}

    // Verify that the displayed work orders have New status
    await expect(page.locator('#workOrdersTable'))
        .toContainText('New');
});



test('Admin should filter work orders by Assigned status', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select a work order
    const orderDropdown = page.locator('#assignmentOrder');
    await expect(orderDropdown.locator('option').nth(1)).toBeAttached();
    await orderDropdown.selectOption({ index: 1 });

    // Select a technician
    await page.locator('#assignmentTechnician').selectOption({ index: 1 });

    // Assign the technician
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Wait for assignment to complete
    await expect(page.locator('#assignmentMessage')).toHaveText(/\S+/);

    // Select Assigned status
    await page.locator('#statusFilter').selectOption('Assigned');

    // Verify every displayed work order has Assigned status
    const rows = page.locator('#workOrdersTable tr');
    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < rowCount; i++) {
        await expect(rows.nth(i)).toContainText('Assigned');
    }
});



test('Admin should filter work orders by High priority', async ({ page }) => {

    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select High priority
    await page.locator('#priorityFilter').selectOption('High');

    // Verify every displayed row has High priority
    const rows = page.locator('#workOrdersTable tr');
    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < rowCount; i++) {
        await expect(rows.nth(i)).toContainText('High');
    }
});

test('Admin should filter work orders by status and priority', async ({ page }) => {

    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select New status and High priority
    await page.locator('#statusFilter').selectOption('New');
    await page.locator('#priorityFilter').selectOption('High');

    // Verify every displayed row matches both filters
    const rows = page.locator('#workOrdersTable tr');
    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < rowCount; i++) {
        await expect(rows.nth(i)).toContainText('New');
        await expect(rows.nth(i)).toContainText('High');
    }
});


test('Admin should create a new work order successfully', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Enter work order description
    await page.locator('#description').fill('Playwright test work order');

    // Select priority
    await page.locator('#newPriority').selectOption('High');

    // Submit the form
    await page.locator('#createOrderForm button[type="submit"]').click();

    // Verify the new work order appears in the table
    await expect(page.locator('#workOrdersTable'))
        .toContainText('Playwright test work order');

    // Verify the new work order has High priority
    await expect(page.locator('#workOrdersTable'))
        .toContainText('High');
});


test('Admin should not create a work order without a description', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for initial work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Get the initial count of work orders
    const initialCount = await page.locator('#workOrdersTable tr').count();

    // Leave the description empty
    await page.locator('#newPriority').selectOption('High');

    // Attempt to submit the form
    await page.locator('#createOrderForm button[type="submit"]').click();

    // Verify that the browser reports the description as required
    const descriptionInput = page.locator('#description');

    await expect(descriptionInput).toHaveJSProperty(
        'validity.valueMissing',
        true
    );

    const finalCount = await page.locator('#workOrdersTable tr').count();
expect(finalCount).toBe(initialCount);

    // Verify that no new work order was created
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();
});
