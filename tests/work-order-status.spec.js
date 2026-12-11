
const { test, expect } = require('@playwright/test');

test('Admin should update a work order status successfully', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select a work order
    const orderDropdown = page.locator('#assignmentOrder');
    await expect(orderDropdown.locator('option').nth(1)).toBeAttached();

    const orderId = await orderDropdown.locator('option').nth(1).getAttribute('value');
    await orderDropdown.selectOption({ index: 1 });

    // Select a technician
    await page.locator('#assignmentTechnician').selectOption({ index: 1 });

    // Assign the technician
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Find the work order
    const orderRow = page.locator('#workOrdersTable tr')
        .filter({ hasText: orderId });

    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('Assigned');

    // Change status to In Progress
    const actionsDropdown = orderRow.locator('td:nth-child(6) select');
    await actionsDropdown.selectOption('In Progress');

    // Verify the updated status
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('In Progress');
});


