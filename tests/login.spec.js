
const { test, expect } = require('@playwright/test');

test('Login page should display correctly', async ({ page }) => {

    // Open the application
    await page.goto('/');

    // Verify that the login form is visible
    await expect(page.locator('#loginForm')).toBeVisible();

    // Verify that the username field is visible
    await expect(page.locator('#username')).toBeVisible();

    // Verify that the password field is visible
    await expect(page.locator('#password')).toBeVisible();

    // Verify that the login button is visible
    await expect(page.locator('#loginForm button[type="submit"]')).toBeVisible();

});


test('Admin should login successfully', async ({ page }) => {

    await page.goto('/');

    // Enter admin credentials
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');

    // Click Login
    await page.locator('#loginForm button[type="submit"]').click();

    // Verify dashboard is displayed
    await expect(page.locator('#dashboard')).toBeVisible();

});


test('Login should fail with incorrect password', async ({ page }) => {

    await page.goto('/');

    // Enter incorrect credentials
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('wrong123');

    // Click Login
    await page.locator('#loginForm button[type="submit"]').click();

    // Verify error message is displayed
    await expect(page.locator('#message')).toHaveText('Invalid credentials');

    // Verify dashboard remains hidden
    await expect(page.locator('#dashboard')).toBeHidden();

});


test('Technician should login successfully', async ({ page }) => {

    await page.goto('/');

    // Enter technician credentials
    await page.locator('#username').fill('technician');
    await page.locator('#password').fill('tech123');

    // Click Login
    await page.locator('#loginForm button[type="submit"]').click();

    // Verify dashboard is displayed
    await expect(page.locator('#dashboard')).toBeVisible();

    // Verify welcome message
    await expect(page.locator('#welcomeMessage'))
        .toContainText('technician');

});


