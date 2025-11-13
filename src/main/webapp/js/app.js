const API_BASE_URL = '/api/students';

let currentEditId = null;
let allStudents = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadStudents();
    setupEventListeners();
}

function setupEventListeners() {
    const modal = document.getElementById('modal');
    const addStudentBtn = document.getElementById('addStudentBtn');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.getElementById('cancelBtn');
    const studentForm = document.getElementById('studentForm');
    const searchBtn = document.getElementById('searchBtn');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchInput = document.getElementById('searchInput');

    addStudentBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', () => closeModal());
    cancelBtn.addEventListener('click', () => closeModal());
    studentForm.addEventListener('submit', handleFormSubmit);
    searchBtn.addEventListener('click', handleSearch);
    clearSearchBtn.addEventListener('click', clearSearch);

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });
}

async function loadStudents(searchTerm = '') {
    try {
        let url = API_BASE_URL;
        if (searchTerm) {
            url += `?search=${encodeURIComponent(searchTerm)}`;
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to fetch students');
        }

        allStudents = await response.json();
        displayStudents(allStudents);
        updateStats(allStudents);
    } catch (error) {
        console.error('Error loading students:', error);
        showNotification('Failed to load students', 'error');
        displayNoData('Error loading students. Please try again.');
    }
}

function displayStudents(students) {
    const tbody = document.getElementById('studentTableBody');

    if (!students || students.length === 0) {
        displayNoData('No students found');
        return;
    }

    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${escapeHtml(student.studentId)}</td>
            <td>${escapeHtml(student.firstName)} ${escapeHtml(student.lastName)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.phone || '-')}</td>
            <td>${escapeHtml(student.major || '-')}</td>
            <td>${student.gpa ? Number(student.gpa).toFixed(2) : '0.00'}</td>
            <td><span class="status-badge status-${student.status}">${escapeHtml(student.status)}</span></td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editStudent(${student.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteStudent(${student.id}, '${escapeHtml(student.studentId)}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

function displayNoData(message) {
    const tbody = document.getElementById('studentTableBody');
    tbody.innerHTML = `<tr><td colspan="8" class="no-data">${escapeHtml(message)}</td></tr>`;
}

function updateStats(students) {
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'active').length;

    let totalGpa = 0;
    let gpaCount = 0;
    students.forEach(student => {
        if (student.gpa && student.gpa > 0) {
            totalGpa += Number(student.gpa);
            gpaCount++;
        }
    });

    const averageGpa = gpaCount > 0 ? (totalGpa / gpaCount).toFixed(2) : '0.00';

    document.getElementById('totalStudents').textContent = totalStudents;
    document.getElementById('activeStudents').textContent = activeStudents;
    document.getElementById('averageGpa').textContent = averageGpa;
}

function openModal(student = null) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('studentForm');

    if (student) {
        modalTitle.textContent = 'Edit Student';
        currentEditId = student.id;

        document.getElementById('studentDbId').value = student.id;
        document.getElementById('studentId').value = student.studentId;
        document.getElementById('firstName').value = student.firstName;
        document.getElementById('lastName').value = student.lastName;
        document.getElementById('email').value = student.email;
        document.getElementById('phone').value = student.phone || '';
        document.getElementById('dateOfBirth').value = student.dateOfBirth || '';
        document.getElementById('enrollmentDate').value = student.enrollmentDate || '';
        document.getElementById('major').value = student.major || '';
        document.getElementById('gpa').value = student.gpa || '';
        document.getElementById('status').value = student.status || 'active';
    } else {
        modalTitle.textContent = 'Add New Student';
        currentEditId = null;
        form.reset();

        const today = new Date().toISOString().split('T')[0];
        document.getElementById('enrollmentDate').value = today;
        document.getElementById('status').value = 'active';
    }

    modal.style.display = 'block';
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
    currentEditId = null;
    document.getElementById('studentForm').reset();
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const studentData = {
        studentId: document.getElementById('studentId').value,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        dateOfBirth: document.getElementById('dateOfBirth').value || null,
        enrollmentDate: document.getElementById('enrollmentDate').value || null,
        major: document.getElementById('major').value,
        gpa: document.getElementById('gpa').value ? parseFloat(document.getElementById('gpa').value) : 0,
        status: document.getElementById('status').value
    };

    try {
        let response;
        if (currentEditId) {
            response = await fetch(`${API_BASE_URL}/${currentEditId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(studentData)
            });
        } else {
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(studentData)
            });
        }

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to save student');
        }

        showNotification(
            currentEditId ? 'Student updated successfully' : 'Student added successfully',
            'success'
        );
        closeModal();
        loadStudents();
    } catch (error) {
        console.error('Error saving student:', error);
        showNotification(error.message, 'error');
    }
}

async function editStudent(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) {
            throw new Error('Failed to fetch student details');
        }

        const student = await response.json();
        openModal(student);
    } catch (error) {
        console.error('Error fetching student:', error);
        showNotification('Failed to load student details', 'error');
    }
}

async function deleteStudent(id, studentId) {
    if (!confirm(`Are you sure you want to delete student ${studentId}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete student');
        }

        showNotification('Student deleted successfully', 'success');
        loadStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
        showNotification('Failed to delete student', 'error');
    }
}

function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    if (searchTerm) {
        loadStudents(searchTerm);
    }
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    loadStudents();
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';

    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
}
