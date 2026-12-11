
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',

     fullyParallel: false,
     workers: 1,

    use: {
        baseURL: 'http://localhost:3000',
        browserName: 'chromium',
        headless: true    }
});
