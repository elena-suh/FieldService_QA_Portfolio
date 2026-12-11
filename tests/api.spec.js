// Here are 33 API tests

const { test, expect } = require('@playwright/test');

test('API health endpoint should return HTTP 200 and correct response', async ({ request }) => {

    // Send a GET request to the health endpoint
    const response = await request.get('/api/health');

    // Verify the HTTP status code
    expect(response.status()).toBe(200);

    // Read the JSON response body
    const responseBody = await response.json();

    // Verify the response data
    expect(responseBody.status).toBe('OK');
    expect(responseBody.message).toBe('Field Service Management System is running');
});


test('POST /api/login should authenticate a valid admin user', async ({ request }) => {

    const response = await request.post('/api/login', {
        data: {
            username: 'admin',
            password: 'admin123'
        }
    });

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.status).toBe('success');
    expect(responseBody.message).toBe('Login successful');
    expect(responseBody.user.username).toBe('admin');
    expect(responseBody.user.role).toBe('Admin');
});


test('POST /api/login should reject invalid credentials', async ({ request }) => {

    const response = await request.post('/api/login', {
        data: {
            username: 'admin',
            password: 'wrongpassword'
        }
    });

    expect(response.status()).toBe(401);

    const responseBody = await response.json();

    expect(responseBody.status).toBe('error');
    expect(responseBody.message).toBe('Invalid credentials');
});


test('GET /api/work-orders should return a list of work orders', async ({ request }) => {

    // Send a GET request
    const response = await request.get('/api/work-orders');

    // Verify HTTP status
    expect(response.status()).toBe(200);

    // Read JSON response
    const workOrders = await response.json();

    // Verify response is an array
    expect(Array.isArray(workOrders)).toBe(true);

    // Verify at least one work order is returned
    expect(workOrders.length).toBeGreaterThan(0);

    // Verify the first work order has expected properties
    expect(workOrders[0]).toHaveProperty('id');
    expect(workOrders[0]).toHaveProperty('description');
    expect(workOrders[0]).toHaveProperty('status');
    expect(workOrders[0]).toHaveProperty('priority');
});

test('GET /api/technicians should return a list of technicians', async ({ request }) => {

    // Send a GET request
    const response = await request.get('/api/technicians');

    // Verify HTTP status
    expect(response.status()).toBe(200);

    // Read JSON response
    const technicians = await response.json();

    // Verify response is an array
    expect(Array.isArray(technicians)).toBe(true);

    // Verify at least one technician is returned
    expect(technicians.length).toBeGreaterThan(0);

    // Verify the first technician has expected properties
    expect(technicians[0]).toHaveProperty('id');
    expect(technicians[0]).toHaveProperty('name');
});

test('POST /api/work-orders should create a new work order successfully', async ({ request }) => {

    // Send a POST request with work-order data
    const response = await request.post('/api/work-orders', {
        data: {
            description: 'API test work order',
            priority: 'High'
        }
    });

    // Verify HTTP status
    expect(response.status()).toBe(201);

    // Read JSON response
    const responseBody = await response.json();

    // Verify successful creation
    expect(responseBody.success).toBe(true);
    expect(responseBody.message).toBe('Work order created successfully');

    // Verify the created work order
    expect(responseBody.workOrder).toHaveProperty('id');
    expect(responseBody.workOrder.description).toBe('API test work order');
    expect(responseBody.workOrder.priority).toBe('High');
    expect(responseBody.workOrder.status).toBe('New');
    expect(responseBody.workOrder.technician).toBeNull();
    expect(responseBody.workOrder.completionNotes).toBe('');
});

test('POST /api/work-orders should reject a missing description', async ({ request }) => {

    // Send a POST request without a description
    const response = await request.post('/api/work-orders', {
        data: {
            priority: 'High'
        }
    });

    // Verify HTTP 400
    expect(response.status()).toBe(400);

    // Read JSON response
    const responseBody = await response.json();

    // Verify validation error
    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Description is required');
});


test('POST /api/work-orders should reject an invalid priority', async ({ request }) => {

    // Send a POST request with an invalid priority
    const response = await request.post('/api/work-orders', {
        data: {
            description: 'API test invalid priority',
            priority: 'Urgent'
        }
    });

    // Verify HTTP 400
    expect(response.status()).toBe(400);

    // Read JSON response
    const responseBody = await response.json();

    // Verify validation error
    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Invalid priority');
});


test('PUT /api/work-orders/:id/assign should assign a technician successfully', async ({ request }) => {

    // Create a work order for this test
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API assignment test work order',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get available technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();
    expect(technicians.length).toBeGreaterThan(0);

    // Select the first technician
    const technician = technicians[0];

    // Assign the technician
    const response = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technician.id
        }
    });

    // Verify HTTP status
    expect(response.status()).toBe(200);

    // Verify response data
    const responseBody = await response.json();

    expect(responseBody.success).toBe(true);
    expect(responseBody.message).toBe('Technician assigned successfully');
    expect(responseBody.workOrder.technician).toBe(technician.name);
    expect(responseBody.workOrder.status).toBe('Assigned');
});


test('PUT /api/work-orders/:id/assign should reject an invalid technician', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API invalid technician test',
            priority: 'Medium'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Attempt assignment using a non-existent technician ID
    const response = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: -999
        }
    });

    // Verify HTTP 404
    expect(response.status()).toBe(404);

    // Verify error response
    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Technician not found');
});


test('PUT /api/work-orders/:id/assign should reassign a work order to another technician', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API reassignment test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get available technicians
    const techniciansResponse = await request.get('/api/technicians');
    const technicians = await techniciansResponse.json();

    // Verify at least two technicians exist
    expect(technicians.length).toBeGreaterThanOrEqual(2);

    const firstTechnician = technicians[0];
    const secondTechnician = technicians[1];

    // Assign the first technician
    const firstAssignment = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: firstTechnician.id
        }
    });

    expect(firstAssignment.status()).toBe(200);

    const firstResult = await firstAssignment.json();
    expect(firstResult.workOrder.technician).toBe(firstTechnician.name);

    // Reassign to the second technician
    const secondAssignment = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: secondTechnician.id
        }
    });

    expect(secondAssignment.status()).toBe(200);

    const secondResult = await secondAssignment.json();

    // Verify the new technician replaced the original one
    expect(secondResult.workOrder.technician).toBe(secondTechnician.name);
    expect(secondResult.workOrder.technician).not.toBe(firstTechnician.name);
    expect(secondResult.workOrder.status).toBe('Assigned');
});


test('PUT /api/work-orders/:id/unassign should unassign a technician successfully', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API unassignment test',
            priority: 'Medium'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get available technicians
    const techniciansResponse = await request.get('/api/technicians');
    const technicians = await techniciansResponse.json();

    expect(technicians.length).toBeGreaterThan(0);

    // Assign a technician first
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    const assignedOrder = await assignmentResponse.json();
    expect(assignedOrder.workOrder.status).toBe('Assigned');
    expect(assignedOrder.workOrder.technician).toBe(technicians[0].name);

    // Unassign the technician
    const response = await request.put(`/api/work-orders/${orderId}/unassign`);

    // Verify HTTP status
    expect(response.status()).toBe(200);

    // Verify response data
    const responseBody = await response.json();

    expect(responseBody.success).toBe(true);
    expect(responseBody.message).toBe('Technician unassigned successfully');
    expect(responseBody.workOrder.technician).toBeNull();
    expect(responseBody.workOrder.status).toBe('New');
});

test('PUT /api/work-orders/:id/complete should complete an In Progress work order successfully', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API completion test',
            priority: 'High'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get a technician
    const techniciansResponse = await request.get('/api/technicians');
    const technicians = await techniciansResponse.json();

    // Assign the technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Complete the work order
    const response = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Work completed successfully'
        }
    });

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(true);
    expect(responseBody.message).toBe('Work order completed successfully');
    expect(responseBody.workOrder.status).toBe('Completed');
    expect(responseBody.workOrder.completionNotes).toBe('Work completed successfully');
});

test('PUT /api/work-orders/:id/complete should reject missing completion notes', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API missing notes test',
            priority: 'Medium'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get a technician
    const techniciansResponse = await request.get('/api/technicians');
    const technicians = await techniciansResponse.json();

    // Assign the technician
    await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    // Change status to In Progress
    await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    // Attempt completion without notes
    const response = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: ''
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Completion notes are required');
});


test('PUT /api/work-orders/:id/complete should reject a work order that is not In Progress', async ({ request }) => {

    // Create a new work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API invalid status completion test',
            priority: 'Low'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Attempt to complete it while its status is New
    const response = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Attempting to complete a New work order'
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Only In Progress work orders can be completed');
});


test('PUT /api/work-orders/:id/status should update an Assigned work order to In Progress', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API status update test',
            priority: 'High'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get a technician
    const techniciansResponse = await request.get('/api/technicians');
    const technicians = await techniciansResponse.json();

    // Assign the technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Update status to In Progress
    const response = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(true);
    expect(responseBody.message).toBe('Work order status updated successfully');
    expect(responseBody.workOrder.status).toBe('In Progress');
    expect(responseBody.workOrder.technician).toBe(technicians[0].name);
});


test('PUT /api/work-orders/:id/status should reject an invalid manual status', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API invalid status test',
            priority: 'Medium'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Attempt to set status directly to Completed
    const response = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'Completed'
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Only In Progress status can be selected manually');
});


test('PUT /api/work-orders/:id/status should reject an unassigned work order', async ({ request }) => {

    // Create a new work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API unassigned status test',
            priority: 'Low'
        }
    });

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Attempt to change status without assigning a technician
    const response = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Only Assigned work orders can be changed to In Progress');
});


test('PUT /api/work-orders/:id/assign should reject a nonexistent work order', async ({ request }) => {

    const response = await request.put('/api/work-orders/999999/assign', {
        data: {
            technicianId: 1
        }
    });

    expect(response.status()).toBe(404);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Work order not found');
});


test('PUT /api/work-orders/:id/unassign should reject a nonexistent work order', async ({ request }) => {

    const response = await request.put('/api/work-orders/999999/unassign');

    expect(response.status()).toBe(404);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Work order not found');
});


test('PUT /api/work-orders/:id/status should reject a nonexistent work order', async ({ request }) => {

    const response = await request.put('/api/work-orders/999999/status', {
        data: {
            status: 'In Progress'
        }
    });

    expect(response.status()).toBe(404);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Work order not found');
});


test('PUT /api/work-orders/:id/complete should reject a nonexistent work order', async ({ request }) => {

    const response = await request.put('/api/work-orders/999999/complete', {
        data: {
            completionNotes: 'Test completion notes'
        }
    });

    expect(response.status()).toBe(404);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Work order not found');
});


test('PUT /api/work-orders/:id/unassign should reject a New work order', async ({ request }) => {

    // Create a new work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API invalid unassignment test',
            priority: 'Low'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Attempt to unassign a work order that has no technician
    const response = await request.put(`/api/work-orders/${orderId}/unassign`);

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe(
        'Only Assigned or In Progress work orders can be unassigned'
    );
});


test('PUT /api/work-orders/:id/unassign should reject a Completed work order', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API completed unassignment test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get a technician
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Assign technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Complete the work order
    const completionResponse = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Work completed successfully'
        }
    });

    expect(completionResponse.status()).toBe(200);

    // Attempt to unassign the Completed work order
    const response = await request.put(`/api/work-orders/${orderId}/unassign`);

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe(
        'Completed work orders cannot be unassigned'
    );
});


test('PUT /api/work-orders/:id/assign should reject a Completed work order', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API completed assignment test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Assign a technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Complete the work order
    const completionResponse = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Work completed successfully'
        }
    });

    expect(completionResponse.status()).toBe(200);

    // Attempt to assign another technician
    const response = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[1].id
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe(
        'In Progress or Completed work orders cannot be reassigned'
    );
});


test('POST /api/work-orders should reject a whitespace-only description', async ({ request }) => {

    const response = await request.post('/api/work-orders', {
        data: {
            description: '   ',
            priority: 'High'
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Description is required');
});


test('PUT /api/work-orders/:id/complete should reject whitespace-only completion notes', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API whitespace notes test',
            priority: 'Medium'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get a technician
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Assign technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Attempt completion with whitespace-only notes
    const response = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: '   '
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Completion notes are required');
});


test('POST /api/work-orders should reject a missing priority', async ({ request }) => {

    const response = await request.post('/api/work-orders', {
        data: {
            description: 'API test without priority'
        }
    });

    expect(response.status()).toBe(400);

    const responseBody = await response.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Invalid priority');
});

test('GET /api/work-orders should return the updated work order after a status change', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API state persistence test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();
    const technician = technicians[0];

    // Assign technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technician.id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Retrieve the work-order list again
    const getResponse = await request.get('/api/work-orders');

    expect(getResponse.status()).toBe(200);

    const workOrders = await getResponse.json();

    // Find the work order created by this test
    const updatedOrder = workOrders.find(order => order.id === orderId);

    // Verify the updated data
    expect(updatedOrder).toBeTruthy();
    expect(updatedOrder.status).toBe('In Progress');
    expect(updatedOrder.technician).toBe(technician.name);
});


test('POST /api/login should authenticate a valid technician user', async ({ request }) => {

    const response = await request.post('/api/login', {
        data: {
            username: 'technician',
            password: 'tech123'
        }
    });

    expect(response.status()).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.status).toBe('success');
    expect(responseBody.message).toBe('Login successful');
    expect(responseBody.user.username).toBe('technician');
    expect(responseBody.user.role).toBe('Technician');
});


test('PUT /api/work-orders/:id/unassign should unassign an In Progress work order', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API unassign In Progress test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Assign technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Unassign technician
    const unassignResponse = await request.put(`/api/work-orders/${orderId}/unassign`);

    expect(unassignResponse.status()).toBe(200);

    const responseBody = await unassignResponse.json();

    expect(responseBody.success).toBe(true);
    expect(responseBody.workOrder.status).toBe('New');
    expect(responseBody.workOrder.technician).toBe(null);
});


test('PUT /api/work-orders/:id/complete should reject completing an already Completed work order', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API duplicate completion test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Assign technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    // Complete the work order for the first time
    const firstCompletionResponse = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Initial completion'
        }
    });

    expect(firstCompletionResponse.status()).toBe(200);

    // Attempt to complete it again
    const secondCompletionResponse = await request.put(`/api/work-orders/${orderId}/complete`, {
        data: {
            completionNotes: 'Attempted duplicate completion'
        }
    });

    expect(secondCompletionResponse.status()).toBe(400);

    const responseBody = await secondCompletionResponse.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('Only In Progress work orders can be completed');
});


test('PUT /api/work-orders/:id/assign should reject reassignment of an In Progress work order', async ({ request }) => {

    // Create a work order
    const createResponse = await request.post('/api/work-orders', {
        data: {
            description: 'API reassignment In Progress test',
            priority: 'High'
        }
    });

    expect(createResponse.status()).toBe(201);

    const createdOrder = await createResponse.json();
    const orderId = createdOrder.workOrder.id;

    // Get technicians
    const techniciansResponse = await request.get('/api/technicians');
    expect(techniciansResponse.status()).toBe(200);

    const technicians = await techniciansResponse.json();

    // Ensure two technicians are available
    expect(technicians.length).toBeGreaterThanOrEqual(2);

    // Assign the first technician
    const assignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[0].id
        }
    });

    expect(assignmentResponse.status()).toBe(200);

    // Change status to In Progress
    const statusResponse = await request.put(`/api/work-orders/${orderId}/status`, {
        data: {
            status: 'In Progress'
        }
    });

    expect(statusResponse.status()).toBe(200);

    const statusBody = await statusResponse.json();

    expect(statusBody.workOrder.status).toBe('In Progress');

    // Attempt to reassign to the second technician
    const reassignmentResponse = await request.put(`/api/work-orders/${orderId}/assign`, {
        data: {
            technicianId: technicians[1].id
        }
    });

    expect(reassignmentResponse.status()).toBe(400);

    const responseBody = await reassignmentResponse.json();

    expect(responseBody.success).toBe(false);
    expect(responseBody.message).toBe('In Progress or Completed work orders cannot be reassigned');
});

