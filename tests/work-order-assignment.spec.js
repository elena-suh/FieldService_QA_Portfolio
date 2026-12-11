const { test, expect } = require('@playwright/test');


test('Admin should assign a technician to a work order successfully', async ({ page }) => {

    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select the first available work order
    const orderDropdown = page.locator('#assignmentOrder');
    await expect(orderDropdown.locator('option').nth(1)).toBeAttached();

    const selectedOrderId = await orderDropdown.locator('option').nth(1).getAttribute('value');

    await orderDropdown.selectOption({ index: 1 });

    // Select the first available technician
    const technicianDropdown = page.locator('#assignmentTechnician');
    await expect(technicianDropdown.locator('option').nth(1)).toBeAttached();

    const selectedTechnician = await technicianDropdown.locator('option').nth(1).textContent();

    const selectedTechnicianName = selectedTechnician.split(' - ')[0].trim();

    await technicianDropdown.selectOption({ index: 1 });

    // Submit assignment
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Verify success message
    await expect(page.locator('#assignmentMessage')).toHaveText(/\S+/);

    // Verify the selected work order has the selected technician
    const assignedOrderRow = page.locator('#workOrdersTable tr')
        .filter({ hasText: selectedOrderId });

    await expect(assignedOrderRow).toContainText(selectedTechnicianName);
});


test('Admin should not assign a work order without selecting a technician', async ({ page }) => {

    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Select a work order
    await page.locator('#assignmentOrder').selectOption({ index: 1 });

    // Leave the technician dropdown unselected
    const technicianDropdown = page.locator('#assignmentTechnician');

    // Attempt to submit the form
    await page.locator('#assignmentForm button[type="submit"]').click();

    // Verify that browser validation identifies the missing technician
    const isTechnicianMissing = await technicianDropdown.evaluate(
        dropdown => dropdown.validity.valueMissing
    );

    expect(isTechnicianMissing).toBe(true);
});


test('Admin should reassign a work order to a different technician', async ({ page }) => {

    await page.goto('/');

    // Log in as administrator
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Create a unique work order for this test
    const testDescription = `Reassignment test order ${Date.now()}`;

    await page.locator('#description').fill(testDescription);
    await page.locator('#newPriority').selectOption('High');
    await page.locator('#createOrderForm button[type="submit"]').click();

    // Select the newly created work order
    const orderDropdown = page.locator('#assignmentOrder');
    const technicianDropdown = page.locator('#assignmentTechnician');

    const orderOption = orderDropdown.locator('option')
    .filter({ hasText: testDescription });

    await expect(orderOption).toHaveCount(1);

    const selectedOrderId = await orderOption.getAttribute('value');

    await orderDropdown.selectOption(selectedOrderId);

    // Select the first technician
    await technicianDropdown.selectOption({ index: 1 });

    const firstTechnician = await technicianDropdown.locator('option:checked').textContent();
    const firstTechnicianName = firstTechnician.split(' - ')[0].trim();

    // Assign the first technician
    await page.locator('#assignmentForm button[type="submit"]').click();

    await expect(page.locator('#assignmentMessage')).toHaveText(/\S+/);

    // Select a different technician
    await orderDropdown.selectOption(selectedOrderId);
    await technicianDropdown.selectOption({ index: 2 });

    const secondTechnician = await technicianDropdown.locator('option:checked').textContent();
    const secondTechnicianName = secondTechnician.split(' - ')[0].trim();

    // Make sure we selected a different technician
    expect(secondTechnicianName).not.toBe(firstTechnicianName);

    // Reassign the work order
    await page.locator('#assignmentForm button[type="submit"]').click();

    await expect(page.locator('#assignmentMessage')).toHaveText(/\S+/);

    // Verify the new technician is assigned
    const assignedOrderRow = page.locator('#workOrdersTable tr')
        .filter({ has: page.locator('td').nth(0) })
        .filter({ hasText: selectedOrderId });

    await expect(assignedOrderRow).toContainText(secondTechnicianName);
});


test('Admin should unassign a technician from a work order successfully', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Create a unique work order for this test
const testDescription = `Unassign test order ${Date.now()}`;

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

    // Select Unassign from the Actions dropdown
    const actionsDropdown = orderRow.locator('td:nth-child(6) select');
    await actionsDropdown.selectOption('Unassign');

    // Verify the work order returns to New and has no technician
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('New');

    await expect(orderRow.locator('td:nth-child(5)'))
        .toHaveText('Unassigned');
});

test('Admin should unassign an In Progress work order successfully', async ({ page }) => {

    // Login as Admin
    await page.goto('/');

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('#loginForm button[type="submit"]').click();

    // Wait for work orders to load
    await expect(page.locator('#workOrdersTable tr').first()).toBeVisible();

    // Create a unique work order for this test
const testDescription = `In Progress unassign test ${Date.now()}`;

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

    // Unassign the technician
    await actionsDropdown.selectOption('Unassign');

    // Verify the final status and technician
    await expect(orderRow.locator('td:nth-child(4)'))
        .toHaveText('New');

    await expect(orderRow.locator('td:nth-child(5)'))
        .toHaveText('Unassigned');
});


test('Completed work orders should not have available actions', async ({ page }) => {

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
    });

    // Verify that a Completed work order exists
    await expect(completedRow.first()).toBeVisible();

    // Verify that it has no Actions dropdown
    await expect(
        completedRow.first().locator('td:nth-child(6) select')
    ).toHaveCount(0);
});

