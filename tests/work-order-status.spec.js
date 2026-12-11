
const { test, expect } = require('@playwright/test');

test('Admin should update a work order status successfully', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();


    // Create a new work order
    const testDescription = `Status update test order ${Date.now()}`;

await page.locator('#description').fill(testDescription);
    await page.locator('#newPriority').selectOption('High');
    await page.locator('#createOrderForm button[type="submit"]').click();

    // Select the newly created work order
    const orderDropdown = page.locator('#assignmentOrder');

    const orderOption = orderDropdown.locator('option')
    .filter({ hasText: testDescription });

    await expect(orderOption).toBeAttached();

    const orderId = await orderOption.getAttribute('value');

    await orderDropdown.selectOption(orderId);

    // Select a technician
    await page.locator('#assignmentTechnician').selectOption({ index: 1 });

    // Assign the technician
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Find the work order
    const orderRow = page.locator('#workOrdersTable tr')
        .filter({ hasText: testDescription });
    
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('Assigned');

    // Change status to In Progress
    const actionsDropdown = orderRow.locator('td:nth-child(6) select');
    await actionsDropdown.selectOption('In Progress');

    // Verify the updated status
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('In Progress');
});


