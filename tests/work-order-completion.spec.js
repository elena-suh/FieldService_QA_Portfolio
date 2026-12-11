
const { test, expect } = require('@playwright/test');

test('Admin should complete an In Progress work order successfully', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Create a unique work order for this test
const testDescription = `Completion test order ${Date.now()}`;

await page.locator('#description').fill(testDescription);
await page.locator('#newPriority').selectOption('High');
await page.locator('#createOrderForm button[type="submit"]').click();

// Select the newly created work order
const orderDropdown = page.locator('#assignmentOrder');

const orderOption = orderDropdown.locator('option')
    .filter({ hasText: testDescription });

await expect(orderOption).toHaveCount(1);

const orderId = await orderOption.getAttribute('value');

await orderDropdown.selectOption(orderId);

    // Select a technician
    const technicianDropdown = page.locator('#assignmentTechnician');
    await technicianDropdown.selectOption({ index: 1 });

    // Assign the technician
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Find the assigned work order
    const orderRow = page.locator('#workOrdersTable tr')
        .filter({ hasText: orderId });

    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('Assigned');

    // Change status to In Progress
    const actionsDropdown = orderRow.locator('td:nth-child(6) select');
    await actionsDropdown.selectOption('In Progress');

    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('In Progress');

    // Select the work order in the completion form
    const completionDropdown = page.locator('#completionOrder');
    await completionDropdown.selectOption(orderId);

    // Enter completion notes
    await page.locator('#completionNotes')
        .fill('Work completed successfully. Equipment inspected and tested.');

    // Complete the work order
    await page.locator('#completionForm button[type="submit"]').click();

    // Verify the final status
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('Completed');
});


test('New work orders should not be available for completion', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Find a New work order
    const rows = page.locator('#workOrdersTable tr');

    const newOrderRow = rows.filter({
        has: page.locator('td:nth-child(4)', { hasText: 'New' })
    }).first();

    await expect(newOrderRow).toBeVisible();

    // Get its work order ID
    const orderId = await newOrderRow.locator('td:nth-child(1)').textContent();

    // Verify it is not available in the completion dropdown
    const completionDropdown = page.locator('#completionOrder');

    await expect(
        completionDropdown.locator(`option[value="${orderId.trim()}"]`)
    ).toHaveCount(0);
});


test('Admin should not complete a work order without completion notes', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Create a unique work order for this test
const testDescription = `Missing notes test order ${Date.now()}`;

await page.locator('#description').fill(testDescription);
await page.locator('#newPriority').selectOption('High');
await page.locator('#createOrderForm button[type="submit"]').click();

// Select the newly created work order
const orderDropdown = page.locator('#assignmentOrder');

const orderOption = orderDropdown.locator('option')
    .filter({ hasText: testDescription });

await expect(orderOption).toHaveCount(1);

const orderId = await orderOption.getAttribute('value');

await orderDropdown.selectOption(orderId);

    await page.locator('#assignmentTechnician').selectOption({ index: 1 });
    await page.locator('#assignmentForm button[type="submit"]').click();

    const orderRow = page.locator('#workOrdersTable tr')
        .filter({ hasText: orderId });

    await expect(orderRow.locator('td:nth-child(4)')).toHaveText('Assigned');

    const actionsDropdown = orderRow.locator('td:nth-child(6) select');
    await actionsDropdown.selectOption('In Progress');

    await expect(orderRow.locator('td:nth-child(4)')).toHaveText('In Progress');

    // Select the work order but leave completion notes empty
    await page.locator('#completionOrder').selectOption(orderId);

    // Check browser validation
    const notesAreRequired = await page.locator('#completionNotes').evaluate(
        textarea => textarea.validity.valueMissing
    );

    expect(notesAreRequired).toBe(true);

    // Verify that the work order remains In Progress
    await expect(orderRow.locator('td:nth-child(4)')).toHaveText('In Progress');
});


test('Completed work orders should not be available for completion again', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Find a Completed work order
    const rows = page.locator('#workOrdersTable tr');

    const completedRow = rows.filter({
        has: page.locator('td:nth-child(4)', { hasText: 'Completed' })
    }).first();

    await expect(completedRow).toBeVisible();

    // Get its work order ID
    const orderId = await completedRow.locator('td:nth-child(1)').textContent();

    // Verify it is not available in the completion dropdown
    const completionDropdown = page.locator('#completionOrder');

    await expect(
        completionDropdown.locator(`option[value="${orderId.trim()}"]`)
    ).toHaveCount(0);
});

