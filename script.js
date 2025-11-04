// ============================================
// QueueCare - Complete JavaScript Logic
// ============================================

// ============================================
// Data Structures
// ============================================

// FIFO Queue (Array-based)
class Queue {
    constructor() {
        this.items = [];
    }

    enqueue(element) {
        this.items.push(element);
    }

    dequeue() {
        if (this.items.length === 0) return null;
        return this.items.shift();
    }

    peek() {
        if (this.items.length === 0) return null;
        return this.items[0];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    getAll() {
        return [...this.items];
    }

    clear() {
        this.items = [];
    }
}

// Priority Queue (Min-Heap based)
class PriorityQueue {
    constructor() {
        this.items = [];
    }

    enqueue(element, priority) {
        const queueElement = { element, priority };
        let added = false;

        for (let i = 0; i < this.items.length; i++) {
            if (queueElement.priority < this.items[i].priority) {
                this.items.splice(i, 0, queueElement);
                added = true;
                break;
            }
        }

        if (!added) {
            this.items.push(queueElement);
        }
    }

    dequeue() {
        if (this.items.length === 0) return null;
        return this.items.shift();
    }

    peek() {
        if (this.items.length === 0) return null;
        return this.items[0];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    getAll() {
        return this.items.map(item => item.element);
    }

    clear() {
        this.items = [];
    }
}

// Stack (for Undo/Redo)
class Stack {
    constructor() {
        this.items = [];
    }

    push(element) {
        this.items.push(element);
    }

    pop() {
        if (this.items.length === 0) return null;
        return this.items.pop();
    }

    peek() {
        if (this.items.length === 0) return null;
        return this.items[this.items.length - 1];
    }

    isEmpty() {
        return this.items.length === 0;
    }

    size() {
        return this.items.length;
    }

    clear() {
        this.items = [];
    }

    getAll() {
        return [...this.items];
    }
}

// ============================================
// Global Variables
// ============================================

let fifoQueue = new Queue();
let priorityQueue = new PriorityQueue();
let servedList = [];
let actionHistory = new Stack();
let undoStack = new Stack();
let redoStack = new Stack();

let appointmentIdCounter = 1000;

// ============================================
// Helper Functions
// ============================================

// Generate Appointment ID
function generateAppointmentId() {
    return `APT-${appointmentIdCounter++}`;
}

// Get current date minimum (for datetime-local input)
function getMinDate() {
    const now = new Date();
    return now.toISOString().slice(0, 16);
}

// Calculate wait time
function calculateWaitTime(position) {
    return position * 15; // 15 minutes per person
}

// Validate Email
function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validate Phone
function validatePhone(phone) {
    const regex = /^[0-9]{10}$/;
    return phone.match(regex);
}

// Show/Hide Error Messages
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.add('show');
    }
}

function hideError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = '';
        element.classList.remove('show');
    }
}

// Update Statistics
function updateStatistics() {
    const totalBookings = fifoQueue.size() + priorityQueue.size() + servedList.length;
    const totalServed = servedList.length;
    const avgWaitTime = calculateAvgWaitTime();

    // Home page statistics
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('totalServed').textContent = totalServed;
    document.getElementById('avgWaitTime').textContent = avgWaitTime + ' min';
    document.getElementById('currentQueue').textContent = fifoQueue.size();

    // Admin dashboard statistics
    document.getElementById('dashTotalQueue').textContent = fifoQueue.size();
    document.getElementById('dashServed').textContent = totalServed;
    document.getElementById('dashAvgWait').textContent = avgWaitTime + ' min';
    document.getElementById('dashServiceLevel').textContent = '100%';
}

// Calculate Average Wait Time
function calculateAvgWaitTime() {
    if (fifoQueue.isEmpty()) return 0;
    return Math.ceil(fifoQueue.size() * 15 / 2);
}

// ============================================
// Page Navigation
// ============================================

function showPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    // Show selected page
    document.getElementById(pageName).classList.add('active');

    // Update nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');

    // Update statistics when showing home page
    if (pageName === 'home') {
        updateStatistics();
    }

    // Refresh admin dashboard when showing it
    if (pageName === 'admin') {
        displayQueues();
        displayServedList();
        displayHistory();
    }
}

// ============================================
// Booking Form Handling
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }

    // Set minimum date to today
    const dateInput = document.getElementById('appointmentDate');
    if (dateInput) {
        dateInput.min = getMinDate();
    }
});

function handleBookingSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    hideError('nameError');
    hideError('emailError');
    hideError('phoneError');
    hideError('typeError');
    hideError('dateError');

    // Validate Form
    let isValid = true;

    const name = document.getElementById('userName').value.trim();
    if (!name) {
        showError('nameError', 'Name is required');
        isValid = false;
    }

    const email = document.getElementById('userEmail').value.trim();
    if (!email) {
        showError('emailError', 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError('emailError', 'Invalid email format');
        isValid = false;
    }

    const phone = document.getElementById('userPhone').value.trim();
    if (!phone) {
        showError('phoneError', 'Phone number is required');
        isValid = false;
    } else if (!validatePhone(phone)) {
        showError('phoneError', 'Phone must be 10 digits');
        isValid = false;
    }

    const type = document.getElementById('appointmentType').value;
    if (!type) {
        showError('typeError', 'Please select appointment type');
        isValid = false;
    }

    const date = document.getElementById('appointmentDate').value;
    if (!date) {
        showError('dateError', 'Date and time are required');
        isValid = false;
    }

    if (!isValid) return;

    // Create appointment object
    const appointment = {
        id: generateAppointmentId(),
        name: name,
        email: email,
        phone: phone,
        type: type,
        dateTime: date,
        priority: document.getElementById('priorityLevel').value,
        status: 'Waiting',
        bookedAt: new Date().toLocaleString()
    };

    // Add to appropriate queue based on priority
    if (appointment.priority === 'High') {
        priorityQueue.enqueue(appointment, 1);
    } else if (appointment.priority === 'Medium') {
        priorityQueue.enqueue(appointment, 2);
    } else {
        fifoQueue.enqueue(appointment);
        priorityQueue.enqueue(appointment, 3);
    }

    // Record action for undo
    actionHistory.push({
        type: 'booking',
        action: 'add',
        data: appointment,
        timestamp: new Date().toLocaleTimeString()
    });

    // Calculate queue position and wait time
    const queuePosition = fifoQueue.size();
    const waitTime = calculateWaitTime(queuePosition);

    // Show confirmation
    showConfirmation(appointment, queuePosition, waitTime);

    // Reset form
    document.getElementById('bookingForm').reset();

    // Update statistics
    updateStatistics();
}

function showConfirmation(appointment, position, waitTime) {
    // Hide form
    document.getElementById('bookingForm').classList.add('hidden');

    // Show confirmation
    const confirmation = document.getElementById('confirmationMessage');
    confirmation.classList.remove('hidden');

    // Fill confirmation details
    document.getElementById('confirmAppId').textContent = appointment.id;
    document.getElementById('confirmName').textContent = appointment.name;
    document.getElementById('confirmType').textContent = appointment.type;
    document.getElementById('confirmQueuePos').textContent = position;
    document.getElementById('confirmWaitTime').textContent = waitTime;
    document.getElementById('confirmPriority').textContent = appointment.priority;
}

function bookAnother() {
    // Show form again
    document.getElementById('bookingForm').classList.remove('hidden');
    document.getElementById('confirmationMessage').classList.add('hidden');

    // Scroll to form
    document.querySelector('.booking-form').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// Admin Dashboard Functions
// ============================================

function displayQueues() {
    // Display FIFO Queue
    displayFIFOQueue();

    // Display Priority Queue
    displayPriorityQueue();
}

function displayFIFOQueue() {
    const queueList = document.getElementById('queueList');
    const allAppointments = fifoQueue.getAll();

    if (allAppointments.length === 0) {
        queueList.innerHTML = '<p class="empty-message">Queue is empty</p>';
        return;
    }

    let html = '';
    allAppointments.forEach((appointment, index) => {
        const waitTime = calculateWaitTime(index);
        const priorityClass = `priority-${appointment.priority.toLowerCase()}`;

        html += `
            <div class="queue-item">
                <div class="queue-position">${index + 1}</div>
                <div>
                    <div class="queue-name">${appointment.name}</div>
                    <div class="queue-type">${appointment.type}</div>
                </div>
                <div class="queue-wait">${waitTime} min</div>
                <span class="priority-badge ${priorityClass}">${appointment.priority}</span>
                <div class="queue-id">${appointment.id}</div>
                <div class="queue-action">
                    <button onclick="removeFromQueue('${appointment.id}')">✕</button>
                </div>
            </div>
        `;
    });

    queueList.innerHTML = html;
}

function displayPriorityQueue() {
    const priorityList = document.getElementById('priorityQueueList');
    const allAppointments = priorityQueue.getAll();

    if (allAppointments.length === 0) {
        priorityList.innerHTML = '<p class="empty-message">No priority appointments</p>';
        return;
    }

    let html = '';
    allAppointments.forEach((appointment, index) => {
        const waitTime = calculateWaitTime(index);
        const priorityClass = `priority-${appointment.priority.toLowerCase()}`;

        html += `
            <div class="queue-item">
                <div class="queue-position">${index + 1}</div>
                <div>
                    <div class="queue-name">${appointment.name}</div>
                    <div class="queue-type">${appointment.type}</div>
                </div>
                <div class="queue-wait">${waitTime} min</div>
                <span class="priority-badge ${priorityClass}">${appointment.priority}</span>
                <div class="queue-id">${appointment.id}</div>
                <div class="queue-action">
                    <button onclick="removeFromQueue('${appointment.id}')">✕</button>
                </div>
            </div>
        `;
    });

    priorityList.innerHTML = html;
}

function displayServedList() {
    const servedElement = document.getElementById('servedList');

    if (servedList.length === 0) {
        servedElement.innerHTML = '<p class="empty-message">No appointments served yet</p>';
        return;
    }

    let html = '';
    servedList.forEach((appointment, index) => {
        const priorityClass = `priority-${appointment.priority.toLowerCase()}`;

        html += `
            <div class="queue-item">
                <div class="queue-position">${index + 1}</div>
                <div>
                    <div class="queue-name">${appointment.name}</div>
                    <div class="queue-type">${appointment.type}</div>
                </div>
                <div class="queue-wait">✓ Served</div>
                <span class="priority-badge ${priorityClass}">${appointment.priority}</span>
                <div class="queue-id">${appointment.id}</div>
                <div class="queue-action">
                    <button onclick="removeServed('${appointment.id}')">✕</button>
                </div>
            </div>
        `;
    });

    servedElement.innerHTML = html;
}

function displayHistory() {
    const historyList = document.getElementById('historyList');
    const history = actionHistory.getAll();

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-message">No actions yet</p>';
        return;
    }

    let html = '';
    history.forEach((entry, index) => {
        html += `
            <div class="history-item">
                <span class="action-type">${entry.type.toUpperCase()}</span>: 
                ${entry.action} - ${entry.data.name} 
                <div class="action-time">${entry.timestamp}</div>
            </div>
        `;
    });

    historyList.innerHTML = html;
}

// ============================================
// Admin Actions
// ============================================

function serveNext() {
    if (fifoQueue.isEmpty() && priorityQueue.isEmpty()) {
        alert('No appointments in queue');
        return;
    }

    // Serve from priority queue if available, else from FIFO
    let appointment;
    if (!priorityQueue.isEmpty()) {
        const priorityItem = priorityQueue.dequeue();
        appointment = priorityItem.element;
    } else {
        appointment = fifoQueue.dequeue();
    }

    // Remove from FIFO queue as well
    fifoQueue.items = fifoQueue.items.filter(item => item.id !== appointment.id);

    // Add to served list
    appointment.status = 'Served';
    appointment.servedAt = new Date().toLocaleTimeString();
    servedList.push(appointment);

    // Record action
    actionHistory.push({
        type: 'serve',
        action: 'served',
        data: appointment,
        timestamp: new Date().toLocaleTimeString()
    });

    // Clear redo stack
    redoStack.clear();

    // Update display
    displayQueues();
    displayServedList();
    displayHistory();
    updateStatistics();

    alert(`Serving: ${appointment.name}`);
}

function undoAction() {
    if (actionHistory.isEmpty()) {
        alert('No actions to undo');
        return;
    }

    const lastAction = actionHistory.pop();
    redoStack.push(lastAction);

    if (lastAction.type === 'booking') {
        // Remove from queues
        fifoQueue.items = fifoQueue.items.filter(item => item.id !== lastAction.data.id);
        priorityQueue.items = priorityQueue.items.filter(item => item.element.id !== lastAction.data.id);
    } else if (lastAction.type === 'serve') {
        // Move back to queue
        servedList = servedList.filter(item => item.id !== lastAction.data.id);
        fifoQueue.enqueue(lastAction.data);
    }

    displayQueues();
    displayServedList();
    displayHistory();
    updateStatistics();
}

function redoAction() {
    if (redoStack.isEmpty()) {
        alert('No actions to redo');
        return;
    }

    const action = redoStack.pop();
    actionHistory.push(action);

    if (action.type === 'booking') {
        fifoQueue.enqueue(action.data);
    } else if (action.type === 'serve') {
        fifoQueue.items = fifoQueue.items.filter(item => item.id !== action.data.id);
        servedList.push(action.data);
    }

    displayQueues();
    displayServedList();
    displayHistory();
    updateStatistics();
}

function removeFromQueue(appointmentId) {
    fifoQueue.items = fifoQueue.items.filter(item => item.id !== appointmentId);
    priorityQueue.items = priorityQueue.items.filter(item => item.element.id !== appointmentId);

    displayQueues();
    updateStatistics();
}

function removeServed(appointmentId) {
    servedList = servedList.filter(item => item.id !== appointmentId);
    displayServedList();
    updateStatistics();
}

function resetAll() {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
        fifoQueue.clear();
        priorityQueue.clear();
        servedList = [];
        actionHistory.clear();
        undoStack.clear();
        redoStack.clear();
        appointmentIdCounter = 1000;

        displayQueues();
        displayServedList();
        displayHistory();
        updateStatistics();

        alert('All data has been reset');
    }
}

// ============================================
// Search and Filter Functions
// ============================================

function searchQueue() {
    const searchTerm = document.getElementById('searchBox').value.toLowerCase();
    const queueItems = document.querySelectorAll('.queue-item');

    queueItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            item.style.display = 'grid';
        } else {
            item.style.display = 'none';
        }
    });
}

function filterQueue() {
    const filterValue = document.getElementById('filterPriority').value;
    const queueItems = document.querySelectorAll('.queue-item');

    queueItems.forEach(item => {
        if (filterValue === '') {
            item.style.display = 'grid';
        } else {
            const priority = item.querySelector('.priority-badge')?.textContent;
            if (priority === filterValue) {
                item.style.display = 'grid';
            } else {
                item.style.display = 'none';
            }
        }
    });
}

// ============================================
// Initialize on Load
// ============================================

window.addEventListener('load', function() {
    // Add some sample data for demo
    addSampleData();
    updateStatistics();
});

function addSampleData() {
    // Optional: Add sample appointments for demo
    const sampleAppointments = [
        { name: 'John Doe', type: 'General Consultation', priority: 'Low' },
        { name: 'Jane Smith', type: 'Specialist Visit', priority: 'High' },
        { name: 'Mike Johnson', type: 'Follow-up', priority: 'Medium' }
    ];

    sampleAppointments.forEach(apt => {
        const appointment = {
            id: generateAppointmentId(),
            name: apt.name,
            email: apt.name.replace(' ', '') + '@example.com',
            phone: '9876543210',
            type: apt.type,
            dateTime: new Date().toISOString().slice(0, 16),
            priority: apt.priority,
            status: 'Waiting',
            bookedAt: new Date().toLocaleString()
        };

        if (apt.priority === 'High') {
            priorityQueue.enqueue(appointment, 1);
        } else if (apt.priority === 'Medium') {
            priorityQueue.enqueue(appointment, 2);
        } else {
            fifoQueue.enqueue(appointment);
            priorityQueue.enqueue(appointment, 3);
        }
    });
}