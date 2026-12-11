
const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');

const welcomeMessage = document.getElementById('welcomeMessage');
const logoutButton = document.getElementById('logoutButton');

const workOrdersTable = document.getElementById('workOrdersTable');
const orderCount = document.getElementById('orderCount');

const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const priorityFilter = document.getElementById('priorityFilter');

let workOrders = [];

// Login
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (!response.ok) {
            message.textContent = result.message;
            message.style.color = 'red';
            return;
        }

        loginScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');

        welcomeMessage.textContent =
            `Welcome ${result.user.username} (${result.user.role})`;

        await loadWorkOrders();
        await loadTechnicians();

    } catch (error) {
        message.textContent = 'Unable to connect to the server';
        message.style.color = 'red';
    }
});

// Load work orders from backend
async function loadWorkOrders() {
    const response = await fetch('/api/work-orders');

    workOrders = await response.json();

    displayWorkOrders(workOrders);
    populateWorkOrderDropdown();
    populateCompletionDropdown();
}


// Display work orders
function displayWorkOrders(orders) {
    workOrdersTable.innerHTML = '';

    orders.forEach(order => {
        const row = document.createElement('tr');

        const values = [
            order.id,
            order.description,
            order.priority,
            order.status,
            order.technician || 'Unassigned'
        ];

        values.forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Create Actions column
        const actionsCell = document.createElement('td');

        if (order.status === 'Assigned' || order.status === 'In Progress') {

            const actionsDropdown = document.createElement('select');

            // Add placeholder option
            const placeholder = document.createElement('option');
            placeholder.value = '';
            placeholder.textContent = 'Select action';
            placeholder.selected = true;
            actionsDropdown.appendChild(placeholder);

            // Add In Progress action only for Assigned orders
            if (order.status === 'Assigned') {
                const inProgressOption = document.createElement('option');
                inProgressOption.value = 'In Progress';
                inProgressOption.textContent = 'In Progress';
                actionsDropdown.appendChild(inProgressOption);
            }

            // Add Unassign action
            const unassignOption = document.createElement('option');
            unassignOption.value = 'Unassign';
            unassignOption.textContent = 'Unassign';
            actionsDropdown.appendChild(unassignOption);

            // Handle selected action
            actionsDropdown.addEventListener('change', async () => {

                if (actionsDropdown.value === 'In Progress') {
                    await updateWorkOrderStatus(
                        order.id,
                        'In Progress'
                    );
                }

                if (actionsDropdown.value === 'Unassign') {
                    await unassignTechnician(order.id);
                }
            });

            actionsCell.appendChild(actionsDropdown);
        }

        row.appendChild(actionsCell);
        workOrdersTable.appendChild(row);
    });

    orderCount.textContent = `Total work orders: ${orders.length}`;
}



// Search and filters
function applyFilters() {
    const search = searchInput.value.toLowerCase();
    const status = statusFilter.value;
    const priority = priorityFilter.value;

    const filteredOrders = workOrders.filter(order => {
        const matchesSearch =
            order.id.toString().includes(search) ||
            order.description.toLowerCase().includes(search);

        const matchesStatus =
            !status || order.status === status;

        const matchesPriority =
            !priority || order.priority === priority;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    displayWorkOrders(filteredOrders);
}

searchInput.addEventListener('input', applyFilters);
statusFilter.addEventListener('change', applyFilters);
priorityFilter.addEventListener('change', applyFilters);

// Logout
logoutButton.addEventListener('click', () => {
    dashboard.classList.add('hidden');
    loginScreen.classList.remove('hidden');

    loginForm.reset();
    message.textContent = '';

    workOrdersTable.innerHTML = '';
    searchInput.value = '';
    statusFilter.value = '';
    priorityFilter.value = '';
});


// Create work order
const createOrderForm = document.getElementById('createOrderForm');
const createMessage = document.getElementById('createMessage');

createOrderForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const description =
        document.getElementById('description').value;

    const priority =
        document.getElementById('newPriority').value;

    try {
        const response = await fetch('/api/work-orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ description, priority })
        });

        const result = await response.json();

        if (!response.ok) {
            createMessage.textContent = result.message;
            createMessage.style.color = 'red';
            return;
        }

        createMessage.textContent =
            `Work order ${result.workOrder.id} created successfully`;

        createMessage.style.color = 'green';

        createOrderForm.reset();

        await loadWorkOrders();

    } catch (error) {
        createMessage.textContent =
            'Unable to create work order';

        createMessage.style.color = 'red';
    }
});


// Populate work order dropdown
function populateWorkOrderDropdown() {
    const dropdown = document.getElementById('assignmentOrder');

    dropdown.innerHTML = '<option value="">Select work order</option>';

    const availableOrders = workOrders.filter(order =>
        order.status !== 'Completed'
    );

    availableOrders.forEach(order => {
        const option = document.createElement('option');

        option.value = order.id;
        option.textContent = `${order.id} - ${order.description}`;

        dropdown.appendChild(option);
    });
}

// Load technicians
async function loadTechnicians() {
    const response = await fetch('/api/technicians');
    const technicians = await response.json();

    const dropdown = document.getElementById('assignmentTechnician');

    dropdown.innerHTML = '<option value="">Select technician</option>';

    technicians.forEach(technician => {
        const option = document.createElement('option');

        option.value = technician.id;
        option.textContent =
            `${technician.name} - ${technician.specialty}`;

        dropdown.appendChild(option);
    });
}

// Assign technician
const assignmentForm = document.getElementById('assignmentForm');
const assignmentMessage = document.getElementById('assignmentMessage');

assignmentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const orderId =
        document.getElementById('assignmentOrder').value;

    const technicianId =
        document.getElementById('assignmentTechnician').value;

    try {
        const response = await fetch(
            `/api/work-orders/${orderId}/assign`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ technicianId })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            assignmentMessage.textContent = result.message;
            assignmentMessage.style.color = 'red';
            return;
        }

        assignmentMessage.textContent = result.message;
        assignmentMessage.style.color = 'green';

        await loadWorkOrders();

        assignmentForm.reset();

    } catch (error) {
        assignmentMessage.textContent =
            'Unable to assign technician';

        assignmentMessage.style.color = 'red';
    }
});

// Update work order status
async function updateWorkOrderStatus(orderId, status) {
    try {
        const response = await fetch(
            `/api/work-orders/${orderId}/status`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
        }

        await loadWorkOrders();

    } catch (error) {
        alert('Unable to update work order status');
    }
}


// Unassign a technician from a work order
async function unassignTechnician(orderId) {
    try {
        const response = await fetch(
            `/api/work-orders/${orderId}/unassign`,
            {
                method: 'PUT'
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
        }

        await loadWorkOrders();

    } catch (error) {
        alert('Unable to unassign technician');
    }
}


// Populate completion dropdown
function populateCompletionDropdown() {
    const dropdown = document.getElementById('completionOrder');

    dropdown.innerHTML = '<option value="">Select work order</option>';

    workOrders
        .filter(order => order.status === 'In Progress')
        .forEach(order => {
            const option = document.createElement('option');

            option.value = order.id;
            option.textContent = `${order.id} - ${order.description}`;

            dropdown.appendChild(option);
        });
}

// Complete work order
const completionForm = document.getElementById('completionForm');
const completionMessage = document.getElementById('completionMessage');

completionForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const orderId =
        document.getElementById('completionOrder').value;

    const completionNotes =
        document.getElementById('completionNotes').value;

    try {
        const response = await fetch(
            `/api/work-orders/${orderId}/complete`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ completionNotes })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            completionMessage.textContent = result.message;
            completionMessage.style.color = 'red';
            return;
        }

        completionMessage.textContent = result.message;
        completionMessage.style.color = 'green';

        completionForm.reset();

        await loadWorkOrders();

    } catch (error) {
        completionMessage.textContent =
            'Unable to complete work order';

        completionMessage.style.color = 'red';
    }
});

