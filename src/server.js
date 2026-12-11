const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Demo users for testing
const users = [
    {
        username: 'admin',
        password: 'admin123',
        role: 'Admin'
    },
    {
        username: 'technician',
        password: 'tech123',
        role: 'Technician'
    }
];


// Sample technicians
const technicians = [
    {
        id: 101,
        name: 'John Smith',
        specialty: 'Gas Operations',
        status: 'Available'
    },
    {
        id: 102,
        name: 'Sarah Johnson',
        specialty: 'Electrical',
        status: 'Available'
    },
    {
        id: 103,
        name: 'Michael Brown',
        specialty: 'Maintenance',
        status: 'Available'
    }
];

// Sample work orders
let workOrders = [
    {
        id: 1001,
        description: 'Gas meter inspection',
        priority: 'High',
        status: 'New',
        technician: null,
        completionNotes: ''
    },
    {
        id: 1002,
        description: 'Pipeline maintenance',
        priority: 'Medium',
        status: 'Assigned',
        technician: 'John Smith',
        completionNotes: ''
    },
    {
        id: 1003,
        description: 'Electrical equipment inspection',
        priority: 'High',
        status: 'In Progress',
        technician: 'Sarah Johnson',
        completionNotes: ''
    },
    {
        id: 1004,
        description: 'Routine equipment maintenance',
        priority: 'Low',
        status: 'Completed',
        technician: 'Michael Brown',
        completionNotes: 'Maintenance completed successfully.'
    },
    {
        id: 1005,
        description: 'Emergency service request',
        priority: 'High',
        status: 'New',
        technician: null,
        completionNotes: ''
    }
];



// Allow the server to receive JSON data
app.use(express.json());

// Serve frontend files from the public folder
app.use(express.static(path.join(__dirname, '../public')));

// Simple endpoint to check whether the server is running
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Field Service Management System is running'
    });
});

// Login endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // Find the user
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        res.json({
            status: 'success',
            message: 'Login successful',
            user: {
                username: user.username,
                role: user.role
            }
        });
    } else {
        res.status(401).json({
            status: 'error',
            message: 'Invalid credentials'
        });
    }
});


// Get all work orders
app.get('/api/work-orders', (req, res) => {
    res.json(workOrders);
});


// Create a new work order
app.post('/api/work-orders', (req, res) => {
    const { description, priority } = req.body;

    if (!description || !description.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Description is required'
        });
    }

    if (!['High', 'Medium', 'Low'].includes(priority)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid priority'
        });
    }

    const newOrder = {
        id: Math.max(...workOrders.map(order => order.id)) + 1,
        description: description.trim(),
        priority,
        status: 'New',
        technician: null,
        completionNotes: ''
    };

    workOrders.push(newOrder);

    res.status(201).json({
        success: true,
        message: 'Work order created successfully',
        workOrder: newOrder
    });
});


// Get all technicians
app.get('/api/technicians', (req, res) => {
    res.json(technicians);
});



// Assign or reassign a technician to a work order
app.put('/api/work-orders/:id/assign', (req, res) => {
    const orderId = Number(req.params.id);
    const { technicianId } = req.body;

    const order = workOrders.find(item => item.id === orderId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Work order not found'
        });
    }

    if (order.status === 'In Progress' || order.status === 'Completed') {
        return res.status(400).json({
            success: false,
            message: 'In Progress or Completed work orders cannot be reassigned'
        });
    }

    const technician = technicians.find(
        item => item.id === Number(technicianId)
    );

    if (!technician) {
        return res.status(404).json({
            success: false,
            message: 'Technician not found'
        });
    }

    order.technician = technician.name;
    order.status = 'Assigned';

    res.json({
        success: true,
        message: 'Technician assigned successfully',
        workOrder: order
    });
});




// Update work order status
app.put('/api/work-orders/:id/status', (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const order = workOrders.find(item => item.id === orderId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Work order not found'
        });
    }

    if (status !== 'In Progress') {
        return res.status(400).json({
            success: false,
            message: 'Only In Progress status can be selected manually'
        });
    }

    if (order.status !== 'Assigned' || !order.technician) {
        return res.status(400).json({
            success: false,
            message: 'Only Assigned work orders can be changed to In Progress'
        });
    }

    order.status = 'In Progress';

    res.json({
        success: true,
        message: 'Work order status updated successfully',
        workOrder: order
    });
});


// Unassign a technician from a work order
app.put('/api/work-orders/:id/unassign', (req, res) => {
    const orderId = Number(req.params.id);

    const order = workOrders.find(item => item.id === orderId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Work order not found'
        });
    }

    if (order.status === 'Completed') {
        return res.status(400).json({
            success: false,
            message: 'Completed work orders cannot be unassigned'
        });
    }

    if (order.status !== 'Assigned' && order.status !== 'In Progress') {
        return res.status(400).json({
            success: false,
            message: 'Only Assigned or In Progress work orders can be unassigned'
        });
    }

    order.technician = null;
    order.status = 'New';

    res.json({
        success: true,
        message: 'Technician unassigned successfully',
        workOrder: order
    });
});


// Complete work order
app.put('/api/work-orders/:id/complete', (req, res) => {
    const orderId = Number(req.params.id);
    const { completionNotes } = req.body;

    const order = workOrders.find(item => item.id === orderId);

    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Work order not found'
        });
    }

    if (order.status !== 'In Progress') {
        return res.status(400).json({
            success: false,
            message: 'Only In Progress work orders can be completed'
        });
    }

    if (!completionNotes || !completionNotes.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Completion notes are required'
        });
    }

    order.status = 'Completed';
    order.completionNotes = completionNotes.trim();

    res.json({
        success: true,
        message: 'Work order completed successfully',
        workOrder: order
    });
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});