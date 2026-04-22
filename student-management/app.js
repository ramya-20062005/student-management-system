// ===== Data Store =====
// Load students from localStorage, or start with empty array
let students = JSON.parse(localStorage.getItem('students')) || [];
let editingId = null; // tracks which student is being edited

// ===== Save to localStorage =====
function saveToStorage() {
  localStorage.setItem('students', JSON.stringify(students));
}

// ===== Generate unique ID =====
function generateId() {
  return Date.now().toString();
}

// ===== Save Student (Add or Update) =====
function saveStudent() {
  const name    = document.getElementById('name').value.trim();
  const age     = document.getElementById('age').value.trim();
  const grade   = document.getElementById('grade').value.trim();
  const email   = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const marks   = document.getElementById('marks').value.trim();
  const errorEl = document.getElementById('form-error');

  // Basic validation
  if (!name || !age || !grade || !email || !subject || !marks) {
    errorEl.textContent = '⚠️ Please fill in all fields.';
    return;
  }

  if (isNaN(age) || age < 1 || age > 100) {
    errorEl.textContent = '⚠️ Please enter a valid age (1–100).';
    return;
  }

  if (isNaN(marks) || marks < 0 || marks > 100) {
    errorEl.textContent = '⚠️ Marks must be between 0 and 100.';
    return;
  }

  // Email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errorEl.textContent = '⚠️ Please enter a valid email address.';
    return;
  }

  errorEl.textContent = '';

  if (editingId) {
    // Update existing student
    const index = students.findIndex(s => s.id === editingId);
    if (index !== -1) {
      students[index] = { id: editingId, name, age: Number(age), grade, email, subject, marks: Number(marks) };
    }
    editingId = null;
    document.getElementById('form-title').textContent = 'Add Student';
  } else {
    // Add new student
    const newStudent = {
      id: generateId(),
      name,
      age: Number(age),
      grade,
      email,
      subject,
      marks: Number(marks)
    };
    students.push(newStudent);
  }

  saveToStorage();
  clearForm();
  renderTable();
}

// ===== Edit Student =====
function editStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  editingId = id;

  document.getElementById('name').value    = student.name;
  document.getElementById('age').value     = student.age;
  document.getElementById('grade').value   = student.grade;
  document.getElementById('email').value   = student.email;
  document.getElementById('subject').value = student.subject;
  document.getElementById('marks').value   = student.marks;

  document.getElementById('form-title').textContent = '✏️ Edit Student';
  document.getElementById('form-error').textContent = '';

  // Scroll to form
  document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
}

// ===== Delete Student =====
function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  students = students.filter(s => s.id !== id);
  saveToStorage();
  renderTable();
}

// ===== Clear Form =====
function clearForm() {
  document.getElementById('name').value    = '';
  document.getElementById('age').value     = '';
  document.getElementById('grade').value   = '';
  document.getElementById('email').value   = '';
  document.getElementById('subject').value = '';
  document.getElementById('marks').value   = '';
  document.getElementById('form-error').textContent = '';
  document.getElementById('form-title').textContent = 'Add Student';
  editingId = null;
}

// ===== Get marks badge class =====
function getMarksBadge(marks) {
  if (marks >= 75) return 'badge-high';
  if (marks >= 50) return 'badge-mid';
  return 'badge-low';
}

// ===== Render Table =====
function renderTable() {
  const searchVal = document.getElementById('search').value.toLowerCase();
  const tbody     = document.getElementById('student-table-body');
  const emptyMsg  = document.getElementById('empty-msg');

  // Filter by search
  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(searchVal) ||
    s.grade.toLowerCase().includes(searchVal)
  );

  // Update stats
  document.getElementById('total-count').textContent = `Total: ${students.length}`;
  if (students.length > 0) {
    const avg = (students.reduce((sum, s) => sum + s.marks, 0) / students.length).toFixed(1);
    document.getElementById('avg-marks').textContent = `Avg Marks: ${avg}`;
  } else {
    document.getElementById('avg-marks').textContent = 'Avg Marks: N/A';
  }

  // Render rows
  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyMsg.style.display = 'block';
    return;
  }

  emptyMsg.style.display = 'none';

  tbody.innerHTML = filtered.map((s, index) => `
    <tr>
      <td>${index + 1}</td>
      <td><strong>${escapeHtml(s.name)}</strong></td>
      <td>${s.age}</td>
      <td>${escapeHtml(s.grade)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.subject)}</td>
      <td>
        <span class="badge ${getMarksBadge(s.marks)}">${s.marks}</span>
      </td>
      <td>
        <button class="btn-edit" onclick="editStudent('${s.id}')">✏️ Edit</button>
        <button class="btn-delete" onclick="deleteStudent('${s.id}')">🗑️ Delete</button>
      </td>
    </tr>
  `).join('');
}

// ===== Escape HTML to prevent XSS =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ===== Initial render on page load =====
renderTable();
