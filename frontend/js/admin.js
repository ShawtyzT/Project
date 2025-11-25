// Admin Panel JavaScript
let currentSection = 'users';
let allUsers = [];
let allCompanies = [];
let allStores = [];
let currentSortColumn = null;
let currentSortDirection = 'asc';

function getLoggedInUser() {
    const data = localStorage.getItem('currentUser');
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (error) {
        console.warn('Cannot parse currentUser from storage', error);
        return null;
    }
}

function persistCurrentUser(user) {
    if (!user) return;
    localStorage.setItem('currentUser', JSON.stringify(user));
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.id === user.id) {
        currentUser = user;
    }
}

function getStoredUserById(userId) {
    if (!window.ChatApp || typeof window.ChatApp.loadUsers !== 'function') return null;
    const users = window.ChatApp.loadUsers();
    return users.find(u => u.id === userId) || null;
}

// Override goToProfile and goToSettings functions immediately
// This ensures they work even if script.js loads first
window.goToProfile = function() {
    // Close dropdown first
    if (typeof toggleUserDropdown === 'function') {
        toggleUserDropdown();
    } else {
        // Fallback: manually close dropdown
        const dropdown = document.getElementById('userDropdown');
        const userInfo = document.getElementById('userInfo');
        if (dropdown) dropdown.classList.remove('show');
        if (userInfo) userInfo.classList.remove('active');
    }
    
    // Switch to profile section
    if (typeof switchSection === 'function') {
        switchSection('profile');
    } else {
        // Fallback: manually switch section
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        const profileSection = document.getElementById('profile-section');
        if (profileSection) {
            profileSection.classList.add('active');
            if (typeof loadProfileData === 'function') {
                loadProfileData();
            }
        }
    }
    
    // Scroll to top of content
    setTimeout(() => {
        const adminContent = document.querySelector('.admin-content');
        if (adminContent) {
            adminContent.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, 100);
};

window.goToSettings = function() {
    // Close dropdown first
    if (typeof toggleUserDropdown === 'function') {
        toggleUserDropdown();
    } else {
        // Fallback: manually close dropdown
        const dropdown = document.getElementById('userDropdown');
        const userInfo = document.getElementById('userInfo');
        if (dropdown) dropdown.classList.remove('show');
        if (userInfo) userInfo.classList.remove('active');
    }
    
    // Switch to settings section
    if (typeof switchSection === 'function') {
        switchSection('settings');
        
        // Update menu item active state
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            if (item.dataset.section === 'settings') {
                menuItems.forEach(mi => mi.classList.remove('active'));
                item.classList.add('active');
            }
        });
    } else {
        // Fallback: manually switch section
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        const settingsSection = document.getElementById('settings-section');
        if (settingsSection) {
            settingsSection.classList.add('active');
        }
    }
    
    // Scroll to top of content
    setTimeout(() => {
        const adminContent = document.querySelector('.admin-content');
        if (adminContent) {
            adminContent.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, 100);
};

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

function initializeAdminPanel() {
    // Check if user has admin access
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        showNotification('กรุณาเข้าสู่ระบบก่อน', 'error');
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1500);
        return;
    }

    const user = JSON.parse(userData);
    if (!window.ChatApp || !window.ChatApp.hasPermission(user.role, 'admin')) {
        showNotification('คุณไม่มีสิทธิ์เข้าถึง Admin Panel', 'error');
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1500);
        return;
    }

    // Initialize admin panel
    loadUserProfile();
    initializeMenu();
    loadUsers();
    loadCompanies();
    loadStores();
    loadReports();
    initializeModals();
    initializePasswordStrength();
    
    // Check URL hash for direct navigation
    if (window.location.hash) {
        const hash = window.location.hash.replace('#', '');
        if (hash === 'profile' || hash === 'settings') {
            setTimeout(() => {
                switchSection(hash);
                if (hash === 'profile') {
                    loadProfileData();
                } else if (hash === 'settings') {
                    const menuItems = document.querySelectorAll('.menu-item');
                    menuItems.forEach(item => {
                        if (item.dataset.section === 'settings') {
                            menuItems.forEach(mi => mi.classList.remove('active'));
                            item.classList.add('active');
                        }
                    });
                }
            }, 100);
        }
    }
    
    // Initialize notifications
    if (typeof initializeNotifications === 'function') {
        initializeNotifications();
    }
    if (typeof updateNotificationBadge === 'function') {
        updateNotificationBadge();
    }
}

function loadUserProfile() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        const user = JSON.parse(userData);
        const usernameElement = document.getElementById('currentUser');
        if (usernameElement) {
            usernameElement.textContent = user.username;
        }
    }
}

function loadProfileData() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        const user = JSON.parse(userData);
        
        // Load user details from users array
        const users = window.ChatApp.loadUsers();
        const userDetails = users.find(u => u.id === user.id) || user;
        
        // Update profile display
        const profileUsername = document.getElementById('profileUsername');
        const profileEmail = document.getElementById('profileEmail');
        const profileDetailUsername = document.getElementById('profileDetailUsername');
        const profileDetailEmail = document.getElementById('profileDetailEmail');
        const profileDetailRole = document.getElementById('profileDetailRole');
        const profileDetailCompany = document.getElementById('profileDetailCompany');
        const profileDetailDate = document.getElementById('profileDetailDate');
        
        if (profileUsername) profileUsername.textContent = userDetails.username || user.username;
        if (profileEmail) profileEmail.textContent = userDetails.email || user.email || '-';
        if (profileDetailUsername) profileDetailUsername.textContent = userDetails.username || user.username;
        if (profileDetailEmail) profileDetailEmail.textContent = userDetails.email || user.email || '-';
        if (profileDetailRole) {
            profileDetailRole.textContent = userDetails.role || user.role || 'customer';
            profileDetailRole.className = `role-badge role-${userDetails.role || user.role || 'customer'}`;
        }
        if (profileDetailCompany) profileDetailCompany.textContent = userDetails.companyName || '-';
        if (profileDetailDate) {
            const createdAt = userDetails.createdAt || new Date().toISOString();
            profileDetailDate.textContent = new Date(createdAt).toLocaleDateString('th-TH', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    }
}

function editProfile() {
    const modal = document.getElementById('editProfileModal');
    if (!modal) return;

    const user = getLoggedInUser();
    if (!user) {
        showNotification?.('ไม่พบข้อมูลผู้ใช้ปัจจุบัน', 'error');
        return;
    }

    const form = document.getElementById('editProfileForm');
    form?.reset();
    
    loadCompaniesForSelect('profileCompanySelect');

    const usernameInput = document.getElementById('editProfileUsername');
    const emailInput = document.getElementById('editProfileEmail');
    const companySelect = document.getElementById('profileCompanySelect');

    if (usernameInput) usernameInput.value = user.username || '';
    if (emailInput) emailInput.value = user.email || '';
    if (companySelect) {
        companySelect.value = user.companyId || '';
    }

    modal.style.display = 'block';
}

function changePassword() {
    const modal = document.getElementById('changePasswordModal');
    if (!modal) return;
    
    const form = document.getElementById('changePasswordForm');
    form?.reset();
    
    modal.style.display = 'block';
}

function initializeMenu() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            switchSection(section);
            
            // Update active menu item
            menuItems.forEach(mi => mi.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

function switchSection(section) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(sec => sec.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(section + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = section;
        
        // Reload data when switching sections
        if (section === 'users') {
            loadUsers();
        } else if (section === 'companies') {
            loadCompanies();
        } else if (section === 'stores') {
            loadStores();
        } else if (section === 'reports') {
            loadReports();
        } else if (section === 'profile') {
            loadProfileData();
        }
        // Settings section doesn't need data reload
    }
}

// User Management
function loadUsers() {
    allUsers = window.ChatApp.loadUsers();
    renderUsers(allUsers);
    updateUserCount(allUsers.length);
}

function renderUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    const emptyState = document.getElementById('usersTableEmpty');
    
    if (tbody) {
        tbody.innerHTML = '';
        
        if (users.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        
        if (emptyState) emptyState.style.display = 'none';
        
        users.forEach(user => {
            const row = createUserRow(user);
            tbody.appendChild(row);
        });
    }
}

function createUserRow(user) {
    const row = document.createElement('tr');
    let companyName = user.companyName || '-';
    const companyId = user.companyId || '';
    
    // Get company name if we have companyId
    if (companyId) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = companies.find(c => c.id == companyId);
        if (company) {
            companyName = company.companyName;
        }
    }
    
    row.innerHTML = `
        <td>${escapeHtml(user.username)}</td>
        <td>${escapeHtml(user.email)}</td>
        <td><span class="role-badge role-${user.role || 'customer'}">${user.role || 'customer'}</span></td>
        <td>${escapeHtml(companyName)}</td>
        <td><span class="status-badge ${user.isOnline ? 'online' : 'offline'}">${user.isOnline ? 'Online' : 'Offline'}</span></td>
        <td>
            <button class="action-btn edit" onclick="editUser(${user.id})" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteUser(${user.id})" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return row;
}

function updateUserCount(count) {
    const countElement = document.getElementById('userCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

function showAddUserModal() {
    const modal = document.getElementById('addUserModal');
    if (modal) {
        modal.style.display = 'block';
        loadCompaniesForSelect('newCompany');
        document.getElementById('addUserForm').reset();
        updatePasswordStrength('');
    }
}

function loadCompaniesForSelect(selectId, placeholder = 'Select Company (Optional)') {
    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    const select = document.getElementById(selectId);
    if (select) {
        const currentValue = select.value;
        select.innerHTML = `<option value="">${placeholder}</option>`;
        companies.forEach(company => {
            const option = document.createElement('option');
            option.value = company.id;
            option.textContent = company.companyName;
            select.appendChild(option);
        });
        if (currentValue) {
            select.value = currentValue;
        }
    }
}

// Filter and Search Functions
function filterUsers() {
    const searchTerm = document.getElementById('userSearch')?.value.toLowerCase() || '';
    const filtered = allUsers.filter(user => {
        return user.username.toLowerCase().includes(searchTerm) ||
               user.email.toLowerCase().includes(searchTerm) ||
               (user.companyName && user.companyName.toLowerCase().includes(searchTerm));
    });
    renderUsers(filtered);
    updateUserCount(filtered.length);
}

function filterByRole(role) {
    if (!role) {
        renderUsers(allUsers);
        updateUserCount(allUsers.length);
        return;
    }
    const filtered = allUsers.filter(user => user.role === role);
    renderUsers(filtered);
    updateUserCount(filtered.length);
}

function filterByStatus(status) {
    if (!status) {
        renderUsers(allUsers);
        updateUserCount(allUsers.length);
        return;
    }
    const filtered = allUsers.filter(user => {
        if (status === 'online') return user.isOnline === true;
        if (status === 'offline') return user.isOnline === false;
        return true;
    });
    renderUsers(filtered);
    updateUserCount(filtered.length);
}

function filterCompanies() {
    const searchTerm = document.getElementById('companySearch')?.value.toLowerCase() || '';
    const filtered = allCompanies.filter(company => {
        return company.companyName.toLowerCase().includes(searchTerm) ||
               company.companyOwner.toLowerCase().includes(searchTerm) ||
               (company.companyEmail && company.companyEmail.toLowerCase().includes(searchTerm));
    });
    renderCompanies(filtered);
    updateCompanyCount(filtered.length);
}

function filterStores() {
    const searchTerm = document.getElementById('storeSearch')?.value.toLowerCase() || '';
    const filtered = allStores.filter(store => {
        return store.storeName.toLowerCase().includes(searchTerm) ||
               (store.companyName && store.companyName.toLowerCase().includes(searchTerm)) ||
               (store.manager && store.manager.toLowerCase().includes(searchTerm));
    });
    renderStores(filtered);
    updateStoreCount(filtered.length);
}

function sortTable(column) {
    if (currentSortColumn === column) {
        currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = column;
        currentSortDirection = 'asc';
    }
    
    allUsers.sort((a, b) => {
        let aVal = a[column] || '';
        let bVal = b[column] || '';
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (currentSortDirection === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    
    renderUsers(allUsers);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Company Management
function loadCompanies() {
    allCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    renderCompanies(allCompanies);
    updateCompanyCount(allCompanies.length);
}

function renderCompanies(companies) {
    const tbody = document.getElementById('companiesTableBody');
    const emptyState = document.getElementById('companiesTableEmpty');
    
    if (tbody) {
        tbody.innerHTML = '';
        
        if (companies.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        
        if (emptyState) emptyState.style.display = 'none';
        
        companies.forEach(company => {
            const row = createCompanyRow(company);
            tbody.appendChild(row);
        });
    }
}

function createCompanyRow(company) {
    const row = document.createElement('tr');
    const createdDate = company.createdAt ? new Date(company.createdAt).toLocaleDateString('th-TH') : '-';
    
    row.innerHTML = `
        <td>${escapeHtml(company.companyName)}</td>
        <td>${escapeHtml(company.companyOwner)}</td>
        <td>${escapeHtml(company.companyEmail || '-')}</td>
        <td>${createdDate}</td>
        <td><span class="status-badge active">Active</span></td>
        <td>
            <button class="action-btn edit" onclick="editCompany(${company.id})" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteCompany(${company.id})" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return row;
}

function updateCompanyCount(count) {
    const countElement = document.getElementById('companyCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

function showAddCompanyModal() {
    const modal = document.getElementById('addCompanyModal');
    if (modal) {
        modal.style.display = 'block';
        document.getElementById('addCompanyForm').reset();
    }
}

// Store Management
function loadStores() {
    allStores = JSON.parse(localStorage.getItem('stores') || '[]');
    
    // Enrich stores with company names
    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    allStores = allStores.map(store => {
        if (store.companyId) {
            const company = companies.find(c => c.id == store.companyId);
            if (company) {
                store.companyName = company.companyName;
            }
        }
        return store;
    });
    
    renderStores(allStores);
    updateStoreCount(allStores.length);
}

function renderStores(stores) {
    const tbody = document.getElementById('storesTableBody');
    const emptyState = document.getElementById('storesTableEmpty');
    
    if (tbody) {
        tbody.innerHTML = '';
        
        if (stores.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        
        if (emptyState) emptyState.style.display = 'none';
        
        stores.forEach(store => {
            const row = createStoreRow(store);
            tbody.appendChild(row);
        });
    }
}

function createStoreRow(store) {
    const row = document.createElement('tr');
    const createdDate = store.createdAt ? new Date(store.createdAt).toLocaleDateString('th-TH') : '-';
    
    row.innerHTML = `
        <td>${escapeHtml(store.storeName)}</td>
        <td>${escapeHtml(store.companyName || '-')}</td>
        <td>${escapeHtml(store.manager || '-')}</td>
        <td>${escapeHtml(store.location || '-')}</td>
        <td>${createdDate}</td>
        <td>
            <button class="action-btn edit" onclick="editStore(${store.id})" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" onclick="deleteStore(${store.id})" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;
    return row;
}

function updateStoreCount(count) {
    const countElement = document.getElementById('storeCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

function showAddStoreModal() {
    const modal = document.getElementById('addStoreModal');
    if (modal) {
        modal.style.display = 'block';
        loadCompaniesForSelect('storeCompany', 'Select Company');
        document.getElementById('addStoreForm').reset();
    }
}

// Reports
function loadReports() {
    const users = window.ChatApp.loadUsers();
    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    const stores = JSON.parse(localStorage.getItem('stores') || '[]');
    
    // Update report numbers
    const totalUsersEl = document.getElementById('totalUsers');
    const totalCompaniesEl = document.getElementById('totalCompanies');
    const activeChatsEl = document.getElementById('activeChats');
    const aiResponsesEl = document.getElementById('aiResponses');
    
    if (totalUsersEl) totalUsersEl.textContent = users.length;
    if (totalCompaniesEl) totalCompaniesEl.textContent = companies.length;
    if (activeChatsEl) activeChatsEl.textContent = Math.floor(Math.random() * 20) + 5; // Mock data
    if (aiResponsesEl) aiResponsesEl.textContent = Math.floor(Math.random() * 100) + 50; // Mock data
}

// Modal initialization
function initializeModals() {
    // Add User Form
    const addUserForm = document.getElementById('addUserForm');
    if (addUserForm) {
        addUserForm.addEventListener('submit', handleAddUser);
        
        // Password strength indicator
        const passwordInput = document.getElementById('newPassword');
        if (passwordInput) {
            passwordInput.addEventListener('input', function() {
                updatePasswordStrength(this.value);
            });
        }
    }

    // Edit User Form
    const editUserForm = document.getElementById('editUserForm');
    if (editUserForm) {
        editUserForm.addEventListener('submit', handleEditUser);
    }

    // Add Company Form
    const addCompanyForm = document.getElementById('addCompanyForm');
    if (addCompanyForm) {
        addCompanyForm.addEventListener('submit', handleAddCompany);
    }

    // Edit Company Form
    const editCompanyForm = document.getElementById('editCompanyForm');
    if (editCompanyForm) {
        editCompanyForm.addEventListener('submit', handleEditCompany);
    }

    // Add Store Form
    const addStoreForm = document.getElementById('addStoreForm');
    if (addStoreForm) {
        addStoreForm.addEventListener('submit', handleAddStore);
    }

    // Edit Store Form
    const editStoreForm = document.getElementById('editStoreForm');
    if (editStoreForm) {
        editStoreForm.addEventListener('submit', handleEditStore);
    }

    // Edit Profile Form
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleProfileUpdate);
    }

    // Change Password Form
    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }

    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Close modals with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                if (modal.style.display === 'block') {
                    modal.style.display = 'none';
                }
            });
        }
    });
}

function initializePasswordStrength() {
    const passwordInput = document.getElementById('newPassword');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            updatePasswordStrength(this.value);
        });
    }
}

function updatePasswordStrength(password) {
    const strengthEl = document.getElementById('passwordStrength');
    if (!strengthEl) return;
    
    if (!password) {
        strengthEl.innerHTML = '';
        strengthEl.className = 'password-strength';
        return;
    }
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    
    let strengthClass = 'weak';
    let strengthText = 'Weak';
    
    if (strength >= 4) {
        strengthClass = 'strong';
        strengthText = 'Strong';
    } else if (strength >= 2) {
        strengthClass = 'medium';
        strengthText = 'Medium';
    }
    
    strengthEl.className = `password-strength ${strengthClass}`;
    strengthEl.innerHTML = `<div class="password-strength-bar"></div><span style="font-size: 0.75rem; color: rgba(255,255,255,0.6); margin-top: 0.25rem; display: block;">${strengthText}</span>`;
}

function handleAddUser(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const companyId = formData.get('company');
    let companyName = '';
    if (companyId) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = companies.find(c => c.id == companyId);
        if (company) {
            companyName = company.companyName;
        }
    }
    
    const user = {
        id: Date.now(),
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role'),
        companyId: companyId || null,
        companyName: companyName,
        storeName: '',
        isOnline: false,
        createdAt: new Date().toISOString()
    };

    window.ChatApp.addUser(user);
    loadUsers();
    closeModal('addUserModal');
    e.target.reset();
    updatePasswordStrength('');
    
    if (typeof showNotification === 'function') {
        showNotification('เพิ่มผู้ใช้เรียบร้อยแล้ว', 'success');
    } else {
        alert('User added successfully!');
    }
}

function handleEditUser(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const userId = parseInt(formData.get('userId'));
    
    const companyId = formData.get('company');
    let companyName = '';
    if (companyId) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = companies.find(c => c.id == companyId);
        if (company) {
            companyName = company.companyName;
        }
    }
    
    const updates = {
        username: formData.get('username'),
        email: formData.get('email'),
        role: formData.get('role'),
        companyId: companyId || null,
        companyName: companyName
    };
    
    // Only update password if provided
    const password = formData.get('password');
    if (password) {
        updates.password = password;
    }
    
    window.ChatApp.updateUser(userId, updates);
    loadUsers();
    closeModal('editUserModal');
    
    if (typeof showNotification === 'function') {
        showNotification('อัปเดตผู้ใช้เรียบร้อยแล้ว', 'success');
    } else {
        alert('User updated successfully!');
    }
}

function handleAddCompany(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const company = {
        id: Date.now(),
        companyName: formData.get('companyName'),
        companyOwner: formData.get('companyOwner'),
        companyEmail: formData.get('companyEmail'),
        companyPhone: formData.get('companyPhone') || '',
        companyAddress: formData.get('companyAddress') || '',
        createdAt: new Date().toISOString()
    };

    window.ChatApp.createCompany(company);
    loadCompanies();
    closeModal('addCompanyModal');
    e.target.reset();
    
    if (typeof showNotification === 'function') {
        showNotification('เพิ่มบริษัทเรียบร้อยแล้ว', 'success');
    } else {
        alert('Company added successfully!');
    }
}

function handleEditCompany(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const companyId = parseInt(formData.get('companyId'));
    
    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = companies.findIndex(c => c.id === companyId);
    
    if (companyIndex !== -1) {
        companies[companyIndex] = {
            ...companies[companyIndex],
            companyName: formData.get('companyName'),
            companyOwner: formData.get('companyOwner'),
            companyEmail: formData.get('companyEmail'),
            companyPhone: formData.get('companyPhone') || '',
            companyAddress: formData.get('companyAddress') || ''
        };
        
        localStorage.setItem('companies', JSON.stringify(companies));
        loadCompanies();
        closeModal('editCompanyModal');
        
        if (typeof showNotification === 'function') {
            showNotification('อัปเดตบริษัทเรียบร้อยแล้ว', 'success');
        } else {
            alert('Company updated successfully!');
        }
    }
}

function handleAddStore(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const companyId = formData.get('company');
    let companyName = '';
    if (companyId) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = companies.find(c => c.id == companyId);
        if (company) {
            companyName = company.companyName;
        }
    }
    
    const store = {
        id: Date.now(),
        storeName: formData.get('storeName'),
        companyId: companyId || null,
        companyName: companyName,
        manager: formData.get('manager') || '',
        location: formData.get('location') || '',
        createdAt: new Date().toISOString()
    };

    const stores = JSON.parse(localStorage.getItem('stores') || '[]');
    stores.push(store);
    localStorage.setItem('stores', JSON.stringify(stores));
    
    loadStores();
    closeModal('addStoreModal');
    e.target.reset();
    
    if (typeof showNotification === 'function') {
        showNotification('เพิ่มร้านค้าเรียบร้อยแล้ว', 'success');
    } else {
        alert('Store added successfully!');
    }
}

function handleEditStore(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const storeId = parseInt(formData.get('storeId'));
    
    const companyId = formData.get('company');
    let companyName = '';
    if (companyId) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = companies.find(c => c.id == companyId);
        if (company) {
            companyName = company.companyName;
        }
    }
    
    const stores = JSON.parse(localStorage.getItem('stores') || '[]');
    const storeIndex = stores.findIndex(s => s.id === storeId);
    
    if (storeIndex !== -1) {
        stores[storeIndex] = {
            ...stores[storeIndex],
            storeName: formData.get('storeName'),
            companyId: companyId || null,
            companyName: companyName,
            manager: formData.get('manager') || '',
            location: formData.get('location') || ''
        };
        
        localStorage.setItem('stores', JSON.stringify(stores));
        loadStores();
        closeModal('editStoreModal');
        
        if (typeof showNotification === 'function') {
            showNotification('อัปเดตร้านค้าเรียบร้อยแล้ว', 'success');
        } else {
            alert('Store updated successfully!');
        }
    }
}

function handleProfileUpdate(e) {
    e.preventDefault();

    const user = getLoggedInUser();
    if (!user) {
        showNotification?.('ไม่พบข้อมูลผู้ใช้ปัจจุบัน', 'error');
        return;
    }

    const username = document.getElementById('editProfileUsername')?.value.trim();
    const email = document.getElementById('editProfileEmail')?.value.trim();
    const companySelect = document.getElementById('profileCompanySelect');
    const companyId = companySelect?.value || '';

    if (!username || !email) {
        showNotification?.('กรุณากรอกข้อมูลให้ครบถ้วน', 'error');
        return;
    }

    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    const selectedCompany = companies.find(c => c.id == companyId);

    const updates = {
        username,
        email,
        companyId: companyId || null,
        companyName: selectedCompany ? selectedCompany.companyName : ''
    };

    window.ChatApp?.updateUser(user.id, updates);

    const updatedUser = { ...user, ...updates };
    persistCurrentUser(updatedUser);

    loadProfileData();
    loadUsers();
    closeModal('editProfileModal');
    showNotification?.('อัปเดตโปรไฟล์เรียบร้อยแล้ว', 'success');
}

function handleChangePassword(e) {
    e.preventDefault();

    const user = getLoggedInUser();
    if (!user) {
        showNotification?.('ไม่พบข้อมูลผู้ใช้ปัจจุบัน', 'error');
        return;
    }

    const currentPassword = document.getElementById('currentPassword')?.value || '';
    const newPassword = document.getElementById('newPasswordField')?.value || '';
    const confirmPassword = document.getElementById('confirmNewPassword')?.value || '';

    if (!newPassword || newPassword.length < 8) {
        showNotification?.('รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showNotification?.('รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน', 'error');
        return;
    }

    const storedUser = getStoredUserById(user.id);
    if (storedUser && storedUser.password && storedUser.password !== currentPassword) {
        showNotification?.('รหัสผ่านเดิมไม่ถูกต้อง', 'error');
        return;
    }

    if (!currentPassword && storedUser && storedUser.password) {
        showNotification?.('กรุณากรอกรหัสผ่านเดิม', 'error');
        return;
    }

    window.ChatApp?.updateUser(user.id, { password: newPassword });

    const updatedUser = { ...user, password: newPassword };
    persistCurrentUser(updatedUser);

    closeModal('changePasswordModal');
    showNotification?.('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success');
}

// User actions
function editUser(userId) {
    const users = window.ChatApp.loadUsers();
    const user = users.find(u => u.id === userId);
    if (user) {
        const modal = document.getElementById('editUserModal');
        if (modal) {
            document.getElementById('editUserId').value = user.id;
            document.getElementById('editUsername').value = user.username;
            document.getElementById('editEmail').value = user.email;
            document.getElementById('editRole').value = user.role || 'customer';
            document.getElementById('editPassword').value = '';
            
            loadCompaniesForSelect('editCompany');
            if (user.companyId) {
                document.getElementById('editCompany').value = user.companyId;
            }
            
            modal.style.display = 'block';
        }
    }
}

function deleteUser(userId) {
    if (confirm('คุณต้องการลบผู้ใช้นี้หรือไม่?')) {
        window.ChatApp.deleteUser(userId);
        loadUsers();
        
        if (typeof showNotification === 'function') {
            showNotification('ลบผู้ใช้เรียบร้อยแล้ว', 'success');
        } else {
            alert('User deleted successfully!');
        }
    }
}

function editCompany(companyId) {
    const companies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = companies.find(c => c.id === companyId);
    if (company) {
        const modal = document.getElementById('editCompanyModal');
        if (modal) {
            document.getElementById('editCompanyId').value = company.id;
            document.getElementById('editCompanyName').value = company.companyName;
            document.getElementById('editCompanyOwner').value = company.companyOwner;
            document.getElementById('editCompanyEmail').value = company.companyEmail || '';
            document.getElementById('editCompanyPhone').value = company.companyPhone || '';
            document.getElementById('editCompanyAddress').value = company.companyAddress || '';
            
            modal.style.display = 'block';
        }
    }
}

function deleteCompany(companyId) {
    if (confirm('คุณต้องการลบบริษัทนี้หรือไม่?')) {
        const companies = JSON.parse(localStorage.getItem('companies') || '[]');
        const filteredCompanies = companies.filter(c => c.id !== companyId);
        localStorage.setItem('companies', JSON.stringify(filteredCompanies));
        loadCompanies();
        
        if (typeof showNotification === 'function') {
            showNotification('ลบบริษัทเรียบร้อยแล้ว', 'success');
        } else {
            alert('Company deleted successfully!');
        }
    }
}

function editStore(storeId) {
    const stores = JSON.parse(localStorage.getItem('stores') || '[]');
    const store = stores.find(s => s.id === storeId);
    if (store) {
        const modal = document.getElementById('editStoreModal');
        if (modal) {
            document.getElementById('editStoreId').value = store.id;
            document.getElementById('editStoreName').value = store.storeName;
            document.getElementById('editStoreManager').value = store.manager || '';
            document.getElementById('editStoreLocation').value = store.location || '';
            
            loadCompaniesForSelect('editStoreCompany', 'Select Company');
            if (store.companyId) {
                document.getElementById('editStoreCompany').value = store.companyId;
            }
            
            modal.style.display = 'block';
        }
    }
}

function deleteStore(storeId) {
    if (confirm('คุณต้องการลบร้านค้านี้หรือไม่?')) {
        const stores = JSON.parse(localStorage.getItem('stores') || '[]');
        const filteredStores = stores.filter(s => s.id !== storeId);
        localStorage.setItem('stores', JSON.stringify(filteredStores));
        loadStores();
        
        if (typeof showNotification === 'function') {
            showNotification('ลบร้านค้าเรียบร้อยแล้ว', 'success');
        } else {
            alert('Store deleted successfully!');
        }
    }
}

function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    const userInfo = document.getElementById('userInfo');
    
    if (dropdown && userInfo) {
        const isShowing = dropdown.classList.contains('show');
        
        // Close all dropdowns first
        document.querySelectorAll('.user-dropdown').forEach(dd => {
            dd.classList.remove('show');
        });
        document.querySelectorAll('.user-info').forEach(ui => {
            ui.classList.remove('active');
        });
        
        // Toggle current dropdown
        if (!isShowing) {
            dropdown.classList.add('show');
            userInfo.classList.add('active');
        }
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
    const userDropdown = document.getElementById('userDropdown');
    const userInfo = document.getElementById('userInfo');
    const userProfile = document.getElementById('userProfile');
    
    if (userDropdown && userInfo) {
        if (!userDropdown.contains(e.target) && 
            !userInfo.contains(e.target) && 
            !(userProfile && userProfile.contains(e.target))) {
            userDropdown.classList.remove('show');
            userInfo.classList.remove('active');
        }
    }
});

// Functions are defined at the top of the file to override script.js

function logout() {
    toggleUserDropdown();
    if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
        // Clear current user
        localStorage.removeItem('currentUser');
        
        // Redirect to sign in page immediately
        window.location.href = "index.html";
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
