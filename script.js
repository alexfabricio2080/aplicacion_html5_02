// Estado de la aplicación
const app = {
    clients: [],
    jobs: [],
    events: [],
    filters: [],
    currentClientId: null,
    currentJobId: null,
    currentEventId: null,
    currentFilterId: null,
    currentLightboxIndex: 0,
    currentLightboxFiles: [],
    currentView: 'month',
    currentDate: new Date(),
    databaseLoaded: false,
    confirmCallback: null,
    tempFiles: [], // Archivos temporales para trabajos nuevos
    editingFiles: [] // Archivos al editar un trabajo existente
};

// Variable para el zoom actual
let currentZoom = 1;

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadDatabase();
    setupEventListeners();
    renderClients();
    renderCalendar();
    renderReports();
    setupResponsive();
});

// Función para inicializar la aplicación
function initializeApp() {
    // Generar años para el selector del calendario
    const yearSelect = document.getElementById('yearSelect');
    const currentYear = new Date().getFullYear();
    
    for (let year = currentYear - 5; year <= currentYear + 5; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (year === currentYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    }
    
    // Establecer mes actual en el selector
    const monthSelect = document.getElementById('monthSelect');
    monthSelect.value = new Date().getMonth();
    
    // Inicializar filtros predeterminados
    app.filters = [
        { id: 1, name: 'Acrílico', type: 'material' },
        { id: 2, name: 'Madera', type: 'material' },
        { id: 3, name: 'Rotulación', type: 'material' },
        { id: 4, name: 'Sublimación', type: 'material' },
        { id: 5, name: 'Impresión', type: 'material' }
    ];
    
    // Actualizar selectores de filtros
    updateFilterSelects();
    
    // Crear eventos de ejemplo
    createSampleEvents();
}

// Función para configurar los event listeners
function setupEventListeners() {
    // Navegación de pestañas
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // Botones de base de datos
    document.getElementById('newDatabaseBtn').addEventListener('click', createNewDatabase);
    document.getElementById('exportDatabaseBtn').addEventListener('click', exportDatabase);
    document.getElementById('importDatabaseBtn').addEventListener('click', () => {
        document.getElementById('databaseFileInput').click();
    });
    document.getElementById('databaseFileInput').addEventListener('change', loadDatabaseFile);
    
    // Botones de clientes
    document.getElementById('addClientBtn').addEventListener('click', openAddClientModal);
    document.getElementById('closeClientModal').addEventListener('click', closeClientModal);
    document.getElementById('cancelClientBtn').addEventListener('click', closeClientModal);
    document.getElementById('saveClientBtn').addEventListener('click', saveClient);
    document.getElementById('deleteClientBtn').addEventListener('click', deleteCurrentClient);
    document.getElementById('changeAvatarBtn').addEventListener('click', () => {
        document.getElementById('clientAvatarInput').click();
    });
    document.getElementById('clientAvatarInput').addEventListener('change', previewAvatar);
    
    // Botones de trabajos
    document.getElementById('addJobBtn').addEventListener('click', () => openAddJobModal(app.currentClientId));
    document.getElementById('closeJobModal').addEventListener('click', closeJobModal);
    document.getElementById('cancelJobBtn').addEventListener('click', closeJobModal);
    document.getElementById('saveJobBtn').addEventListener('click', saveJob);
    document.getElementById('addFileBtn').addEventListener('click', () => {
        document.getElementById('fileInput').click();
    });
    document.getElementById('fileInput').addEventListener('change', handleFileSelect);
    
    // Botón para agregar archivo por URL
    document.getElementById('addFileByUrlBtn').addEventListener('click', addFileByUrl);
    
    // Botones de detalles del trabajo
    document.getElementById('closeJobDetailsModal').addEventListener('click', closeJobDetailsModal);
    document.getElementById('closeJobDetailsBtn').addEventListener('click', closeJobDetailsModal);
    document.getElementById('editJobBtn').addEventListener('click', editCurrentJob);
    document.getElementById('deleteJobBtn').addEventListener('click', deleteCurrentJob);
    document.getElementById('openCalculatorBtn').addEventListener('click', () => openCalculatorModal(app.currentJobId));
    
    // Botones de calculadora
    document.getElementById('closeCalculatorModal').addEventListener('click', closeCalculatorModal);
    document.getElementById('cancelCalculatorBtn').addEventListener('click', closeCalculatorModal);
    document.getElementById('saveCalculatorBtn').addEventListener('click', saveCalculator);
    
    // Botones de personas autorizadas
    document.getElementById('addAuthorizedPersonBtn').addEventListener('click', openAddAuthorizedPersonModal);
    document.getElementById('closeAuthorizedPersonModal').addEventListener('click', closeAuthorizedPersonModal);
    document.getElementById('cancelAuthorizedPersonBtn').addEventListener('click', closeAuthorizedPersonModal);
    document.getElementById('saveAuthorizedPersonBtn').addEventListener('click', saveAuthorizedPerson);
    
    // Botones de eventos
    document.getElementById('addEventBtn').addEventListener('click', openAddEventModal);
    document.getElementById('closeEventModal').addEventListener('click', closeEventModal);
    document.getElementById('cancelEventBtn').addEventListener('click', closeEventModal);
    document.getElementById('saveEventBtn').addEventListener('click', saveEvent);
    
    // Botones de filtros
    document.getElementById('manageFiltersBtn').addEventListener('click', openFilterModal);
    document.getElementById('addMaterialBtn').addEventListener('click', addMaterial);
    document.getElementById('closeFilterModal').addEventListener('click', closeFilterModal);
    document.getElementById('cancelFilterBtn').addEventListener('click', closeFilterModal);
    document.getElementById('saveFilterBtn').addEventListener('click', saveFilters);
    
    // Filtros
    document.getElementById('clientSearchInput').addEventListener('input', filterClients);
    document.getElementById('companyFilter').addEventListener('change', filterClients);
    document.getElementById('statusFilter').addEventListener('change', filterClients);
    document.getElementById('materialFilter').addEventListener('change', filterClients);
    document.getElementById('alphabeticalFilter').addEventListener('change', filterClients);
    
    // Calendario
    document.getElementById('todayBtn').addEventListener('click', goToToday);
    document.getElementById('prevMonthBtn').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonthBtn').addEventListener('click', () => changeMonth(1));
    document.getElementById('monthSelect').addEventListener('change', updateCalendarFromSelects);
    document.getElementById('yearSelect').addEventListener('change', updateCalendarFromSelects);
    
    // Lightbox
    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    document.getElementById('lightbox').addEventListener('click', function(e) {
        if (e.target === this) {
            closeLightbox();
        }
    });
    document.getElementById('lightboxPrev').addEventListener('click', showPrevLightboxImage);
    document.getElementById('lightboxNext').addEventListener('click', showNextLightboxImage);
    
    // Controles de zoom
    document.getElementById('lightboxZoomIn').addEventListener('click', function() {
        currentZoom = Math.min(currentZoom + 0.2, 3);
        applyZoom();
    });
    
    document.getElementById('lightboxZoomOut').addEventListener('click', function() {
        currentZoom = Math.max(currentZoom - 0.2, 0.5);
        applyZoom();
    });
    
    document.getElementById('lightboxZoomReset').addEventListener('click', function() {
        currentZoom = 1;
        applyZoom();
    });
    
    // Editor de texto enriquecido
    document.querySelectorAll('.editor-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const command = this.getAttribute('data-command');
            document.execCommand(command, false, null);
        });
    });
    
    // Calculadora
    document.querySelectorAll('#calculatorModal input, #calculatorModal select').forEach(input => {
        input.addEventListener('input', calculateTotals);
    });
    
    // Actualizar información del cliente en tiempo real
    document.getElementById('clientNameInput').addEventListener('input', updateClientDisplay);
    document.getElementById('clientPhoneInput').addEventListener('input', updateClientDisplay);
    document.getElementById('clientEmailInput').addEventListener('input', updateClientDisplay);
    document.getElementById('clientAddressInput').addEventListener('input', updateClientDisplay);
    document.getElementById('clientCompanyInput').addEventListener('input', updateClientDisplay);
    document.getElementById('clientStatusInput').addEventListener('change', updateClientDisplay);
    
    // Modal de confirmación
    document.getElementById('confirmCancel').addEventListener('click', closeConfirmModal);
    document.getElementById('confirmOk').addEventListener('click', function() {
        if (app.confirmCallback) {
            app.confirmCallback();
        }
        closeConfirmModal();
    });
    
    // Responsive menu toggle
    document.getElementById('mobileMenuToggle').addEventListener('click', toggleSidebar);
    document.getElementById('sidebarToggle').addEventListener('click', toggleSidebar);
}

// Función para configurar la responsividad
function setupResponsive() {
    // Detectar el tamaño de la pantalla al cargar
    checkScreenSize();
    
    // Detectar cambios en el tamaño de la pantalla
    window.addEventListener('resize', checkScreenSize);
}

// Función para verificar el tamaño de la pantalla
function checkScreenSize() {
    const width = window.innerWidth;
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    const mobileHeader = document.querySelector('.mobile-header');
    const desktopHeader = document.querySelector('header');
    
    if (width <= 992) {
        // Modo móvil
        sidebar.classList.remove('active');
        mainContent.style.marginLeft = '0';
        mobileHeader.style.display = 'flex';
        desktopHeader.style.display = 'none';
    } else {
        // Modo escritorio
        sidebar.classList.add('active');
        mainContent.style.marginLeft = 'var(--sidebar-width)';
        mobileHeader.style.display = 'none';
        desktopHeader.style.display = 'flex';
    }
}

// Función para alternar la barra lateral
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    
    sidebar.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
        mainContent.style.marginLeft = 'var(--sidebar-width)';
    } else {
        mainContent.style.marginLeft = '0';
    }
}

// Función para crear una nueva base de datos
function createNewDatabase() {
    showConfirm(
        'Crear Nueva Base de Datos',
        '¿Está seguro de que desea crear una nueva base de datos? Todos los datos actuales se perderán permanentemente.',
        () => {
            // Limpiar toda la base de datos
            app.clients = [];
            app.jobs = [];
            app.events = [];
            app.filters = [
                { id: 1, name: 'Acrílico', type: 'material' },
                { id: 2, name: 'Madera', type: 'material' },
                { id: 3, name: 'Rotulación', type: 'material' },
                { id: 4, name: 'Sublimación', type: 'material' },
                { id: 5, name: 'Impresión', type: 'material' }
            ];
            
            // Limpiar localStorage
            localStorage.removeItem('clientManagementDatabase');
            
            // Actualizar la interfaz
            updateFilterSelects();
            updateCompanyFilter();
            renderClients();
            renderCalendar();
            renderReports();
            
            app.databaseLoaded = false;
            showToast('Nueva base de datos creada correctamente', 'success');
        }
    );
}

// Función para exportar la base de datos
function exportDatabase() {
    const database = {
        clients: app.clients,
        jobs: app.jobs,
        events: app.events,
        filters: app.filters,
        lastSaved: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(database, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `database_${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Base de datos exportada correctamente', 'success');
}

// Función para mostrar el modal de confirmación
function showConfirm(title, message, callback) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    app.confirmCallback = callback;
    document.getElementById('confirmModal').classList.add('active');
}

// Función para cerrar el modal de confirmación
function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
    app.confirmCallback = null;
}

// Función para actualizar la visualización del cliente
function updateClientDisplay() {
    const name = document.getElementById('clientNameInput').value || '-';
    const phone = document.getElementById('clientPhoneInput').value || '-';
    const email = document.getElementById('clientEmailInput').value || '-';
    const address = document.getElementById('clientAddressInput').value || '-';
    const company = document.getElementById('clientCompanyInput').value || '-';
    const status = document.getElementById('clientStatusInput').value;
    
    document.getElementById('displayName').textContent = name;
    document.getElementById('displayPhone').textContent = phone;
    document.getElementById('displayEmail').textContent = email;
    document.getElementById('displayAddress').textContent = address;
    document.getElementById('displayCompany').textContent = company;
    
    const statusElement = document.getElementById('displayStatus');
    statusElement.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    
    // Actualizar color del estado
    statusElement.className = 'info-value';
    if (status === 'seguimiento') {
        statusElement.style.color = 'var(--seguimiento-color)';
    } else if (status === 'cerrado') {
        statusElement.style.color = 'var(--cerrado-color)';
    } else if (status === 'pendiente') {
        statusElement.style.color = 'var(--pendiente-color)';
    }
}

// Función para cambiar de pestaña
function switchTab(tabName) {
    // Actualizar pestañas activas
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        }
    });
    
    // Actualizar contenido de pestañas
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Actualizar contenido específico de la pestaña
    if (tabName === 'calendar') {
        renderCalendar();
    } else if (tabName === 'reports') {
        renderReports();
    }
}

// Función para abrir el modal de agregar cliente
function openAddClientModal() {
    app.currentClientId = null;
    document.getElementById('clientModalTitle').textContent = 'Agregar Cliente';
    document.getElementById('clientNameInput').value = '';
    document.getElementById('clientPhoneInput').value = '';
    document.getElementById('clientEmailInput').value = '';
    document.getElementById('clientAddressInput').value = '';
    document.getElementById('clientCompanyInput').value = '';
    document.getElementById('clientStatusInput').value = 'seguimiento';
    document.getElementById('clientAvatarPreview').src = 'https://picsum.photos/seed/avatar/150/150.jpg';
    document.getElementById('authorizedPersonsList').innerHTML = '';
    document.getElementById('jobsList').innerHTML = '';
    document.getElementById('deleteClientBtn').style.display = 'none';
    
    updateClientDisplay();
    document.getElementById('clientModal').classList.add('active');
}

// Función para abrir el modal de editar cliente
function openEditClientModal(clientId) {
    app.currentClientId = clientId;
    const client = app.clients.find(c => c.id === clientId);
    
    if (client) {
        document.getElementById('clientModalTitle').textContent = 'Editar Cliente';
        document.getElementById('clientNameInput').value = client.name;
        document.getElementById('clientPhoneInput').value = client.phone;
        document.getElementById('clientEmailInput').value = client.email;
        document.getElementById('clientAddressInput').value = client.address;
        document.getElementById('clientCompanyInput').value = client.company;
        document.getElementById('clientStatusInput').value = client.status;
        document.getElementById('clientAvatarPreview').src = client.avatar || 'https://picsum.photos/seed/avatar/150/150.jpg';
        document.getElementById('deleteClientBtn').style.display = 'inline-block';
        
        // Cargar personas autorizadas
        renderAuthorizedPersons(client.authorizedPersons || []);
        
        // Cargar trabajos del cliente
        renderJobs(clientId);
        
        updateClientDisplay();
        document.getElementById('clientModal').classList.add('active');
    }
}

// Función para cerrar el modal de cliente
function closeClientModal() {
    document.getElementById('clientModal').classList.remove('active');
}

// Función para guardar un cliente
function saveClient() {
    const name = document.getElementById('clientNameInput').value.trim();
    const phone = document.getElementById('clientPhoneInput').value.trim();
    const email = document.getElementById('clientEmailInput').value.trim();
    const address = document.getElementById('clientAddressInput').value.trim();
    const company = document.getElementById('clientCompanyInput').value.trim();
    const status = document.getElementById('clientStatusInput').value;
    const avatar = document.getElementById('clientAvatarPreview').src;
    
    if (!name) {
        showToast('Por favor, ingrese el nombre del cliente', 'error');
        return;
    }
    
    const clientData = {
        name,
        phone,
        email,
        address,
        company,
        status,
        avatar,
        authorizedPersons: app.currentClientId ? 
            app.clients.find(c => c.id === app.currentClientId).authorizedPersons || [] : 
            [],
        lastUpdated: new Date().toISOString()
    };
    
    if (app.currentClientId) {
        // Editar cliente existente
        const index = app.clients.findIndex(c => c.id === app.currentClientId);
        if (index !== -1) {
            app.clients[index] = { ...app.clients[index], ...clientData };
            showToast('Cliente actualizado correctamente', 'success');
        }
    } else {
        // Agregar nuevo cliente
        const newClient = {
            id: Date.now(),
            ...clientData,
            createdAt: new Date().toISOString()
        };
        app.clients.push(newClient);
        showToast('Cliente agregado correctamente', 'success');
    }
    
    // Actualizar lista de empresas si es una nueva empresa
    if (company && !document.querySelector(`#companiesList option[value="${company}"]`)) {
        const option = document.createElement('option');
        option.value = company;
        document.getElementById('companiesList').appendChild(option);
        
        const filterOption = document.createElement('option');
        filterOption.value = company;
        filterOption.textContent = company;
        document.getElementById('companyFilter').appendChild(filterOption);
    }
    
    closeClientModal();
    renderClients();
    saveToLocalStorage();
}

// Función para eliminar el cliente actual
function deleteCurrentClient() {
    if (app.currentClientId) {
        showConfirm(
            'Eliminar Cliente',
            '¿Está seguro de que desea eliminar este cliente? Todos los trabajos asociados también serán eliminados.',
            () => {
                // Eliminar trabajos asociados
                app.jobs = app.jobs.filter(job => job.clientId !== app.currentClientId);
                
                // Eliminar cliente
                app.clients = app.clients.filter(client => client.id !== app.currentClientId);
                
                showToast('Cliente eliminado correctamente', 'success');
                closeClientModal();
                renderClients();
                saveToLocalStorage();
            }
        );
    }
}

// Función para renderizar los clientes
function renderClients() {
    const clientsList = document.getElementById('clientsList');
    const emptyState = document.getElementById('emptyClientsState');
    
    // Aplicar filtros
    let filteredClients = [...app.clients];
    
    // Filtro de búsqueda
    const searchTerm = document.getElementById('clientSearchInput').value.toLowerCase();
    if (searchTerm) {
        filteredClients = filteredClients.filter(client => 
            client.name.toLowerCase().includes(searchTerm) ||
            client.phone.toLowerCase().includes(searchTerm) ||
            (client.authorizedPersons && client.authorizedPersons.some(person => 
                person.id && person.id.toLowerCase().includes(searchTerm)
            ))
        );
    }
    
    // Filtro de empresa
    const companyFilter = document.getElementById('companyFilter').value;
    if (companyFilter) {
        filteredClients = filteredClients.filter(client => client.company === companyFilter);
    }
    
    // Filtro de estado
    const statusFilter = document.getElementById('statusFilter').value;
    if (statusFilter) {
        filteredClients = filteredClients.filter(client => client.status === statusFilter);
    }
    
    // Filtro de material (basado en trabajos)
    const materialFilter = document.getElementById('materialFilter').value;
    if (materialFilter) {
        filteredClients = filteredClients.filter(client => {
            const clientJobs = app.jobs.filter(job => job.clientId === client.id);
            return clientJobs.some(job => job.material === materialFilter);
        });
    }
    
    // Ordenamiento alfabético
    const alphabeticalFilter = document.getElementById('alphabeticalFilter').value;
    if (alphabeticalFilter === 'asc') {
        filteredClients.sort((a, b) => a.name.localeCompare(b.name));
    } else if (alphabeticalFilter === 'desc') {
        filteredClients.sort((a, b) => b.name.localeCompare(a.name));
    } else {
        // Orden por defecto: más nuevo a más viejo
        filteredClients.sort((a, b) => new Date(b.lastUpdated || b.createdAt) - new Date(a.lastUpdated || a.createdAt));
    }
    
    if (filteredClients.length === 0) {
        clientsList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    clientsList.innerHTML = filteredClients.map(client => {
        const jobsCount = app.jobs.filter(job => job.clientId === client.id).length;
        const statusClass = `status-${client.status}`;
        const statusTextClass = `status-text-${client.status}`;
        
        // Obtener miniaturas de archivos de los trabajos del cliente
        const jobFiles = [];
        const clientJobs = app.jobs.filter(job => job.clientId === client.id);
        
        clientJobs.forEach(job => {
            if (job.files && job.files.length > 0) {
                job.files.forEach(file => {
                    if (file.type.startsWith('image/')) {
                        jobFiles.push({
                            type: 'image',
                            url: file.url
                        });
                    } else if (file.type.startsWith('video/')) {
                        jobFiles.push({
                            type: 'video',
                            url: file.url
                        });
                    } else if (file.type === 'application/pdf') {
                        jobFiles.push({
                            type: 'pdf',
                            url: file.url
                        });
                    } else {
                        jobFiles.push({
                            type: 'document',
                            url: null
                        });
                    }
                });
            }
        });
        
        // Limitar a 4 miniaturas
        const previewFiles = jobFiles.slice(0, 4);
        
        return `
            <div class="client-card" onclick="openEditClientModal(${client.id})">
                <div class="client-header">
                    <img src="${client.avatar || 'https://picsum.photos/seed/avatar/150/150.jpg'}" alt="${client.name}" class="client-avatar">
                    <div class="client-status ${statusClass}"></div>
                </div>
                <div class="client-body">
                    <h3 class="client-name">${client.name}</h3>
                    <p class="client-company">${client.company || 'Sin empresa'}</p>
                    <p class="client-info"><i class="fas fa-phone"></i> ${client.phone || 'No especificado'}</p>
                    <p class="client-info"><i class="fas fa-envelope"></i> ${client.email || 'No especificado'}</p>
                    <div style="display: flex; gap: 5px; margin-top: 10px;">
                        <span class="client-jobs-count">${jobsCount} trabajo${jobsCount !== 1 ? 's' : ''}</span>
                        <span class="client-status-text ${statusTextClass}">${client.status.charAt(0).toUpperCase() + client.status.slice(1)}</span>
                    </div>
                    ${previewFiles.length > 0 ? `
                        <div class="job-files-preview">
                            ${previewFiles.map(file => {
                                if (file.type === 'image') {
                                    return `<div class="file-preview"><img src="${file.url}" alt="Archivo"></div>`;
                                } else if (file.type === 'video') {
                                    return `<div class="file-preview"><i class="fas fa-video"></i></div>`;
                                } else if (file.type === 'pdf') {
                                    return `<div class="file-preview" style="background-color: #ffecec;"><i class="fas fa-file-pdf" style="color: #ff0000;"></i></div>`;
                                } else {
                                    return `<div class="file-preview"><i class="fas fa-file"></i></div>`;
                                }
                            }).join('')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Función para renderizar las personas autorizadas
function renderAuthorizedPersons(authorizedPersons) {
    const authorizedPersonsList = document.getElementById('authorizedPersonsList');
    
    if (!authorizedPersons || authorizedPersons.length === 0) {
        authorizedPersonsList.innerHTML = '<p>No hay personas autorizadas registradas</p>';
        return;
    }
    
    authorizedPersonsList.innerHTML = authorizedPersons.map((person, index) => `
        <div class="authorized-person">
            <div class="authorized-person-header">
                <h4 class="authorized-person-name">${person.name}</h4>
                <button class="btn btn-danger btn-sm" onclick="removeAuthorizedPerson(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <p class="authorized-person-info"><i class="fas fa-phone"></i> ${person.phone || 'No especificado'}</p>
            <p class="authorized-person-info"><i class="fas fa-id-card"></i> ${person.id || 'No especificado'}</p>
            <div class="authorized-person-note">${person.note || ''}</div>
        </div>
    `).join('');
}

// Función para abrir el modal de agregar persona autorizada
function openAddAuthorizedPersonModal() {
    document.getElementById('authorizedPersonNameInput').value = '';
    document.getElementById('authorizedPersonPhoneInput').value = '';
    document.getElementById('authorizedPersonIdInput').value = '';
    document.getElementById('authorizedPersonNoteInput').innerHTML = '';
    document.getElementById('authorizedPersonModal').classList.add('active');
}

// Función para cerrar el modal de persona autorizada
function closeAuthorizedPersonModal() {
    document.getElementById('authorizedPersonModal').classList.remove('active');
}

// Función para guardar una persona autorizada
function saveAuthorizedPerson() {
    const name = document.getElementById('authorizedPersonNameInput').value.trim();
    const phone = document.getElementById('authorizedPersonPhoneInput').value.trim();
    const id = document.getElementById('authorizedPersonIdInput').value.trim();
    const note = document.getElementById('authorizedPersonNoteInput').innerHTML;
    
    if (!name) {
        showToast('Por favor, ingrese el nombre de la persona autorizada', 'error');
        return;
    }
    
    const newPerson = { name, phone, id, note };
    
    if (app.currentClientId) {
        const client = app.clients.find(c => c.id === app.currentClientId);
        if (client) {
            if (!client.authorizedPersons) {
                client.authorizedPersons = [];
            }
            client.authorizedPersons.push(newPerson);
            renderAuthorizedPersons(client.authorizedPersons);
        }
    }
    
    closeAuthorizedPersonModal();
    showToast('Persona autorizada agregada correctamente', 'success');
}

// Función para eliminar una persona autorizada
function removeAuthorizedPerson(index) {
    if (app.currentClientId) {
        const client = app.clients.find(c => c.id === app.currentClientId);
        if (client && client.authorizedPersons) {
            client.authorizedPersons.splice(index, 1);
            renderAuthorizedPersons(client.authorizedPersons);
            showToast('Persona autorizada eliminada correctamente', 'success');
        }
    }
}

// Función para previsualizar el avatar
function previewAvatar(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            document.getElementById('clientAvatarPreview').src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// Función para abrir el modal de agregar trabajo
function openAddJobModal(clientId) {
    app.currentClientId = clientId;
    app.currentJobId = null;
    app.tempFiles = []; // Limpiar archivos temporales
    document.getElementById('jobModalTitle').textContent = 'Agregar Trabajo';
    document.getElementById('jobNameInput').value = '';
    document.getElementById('jobMaterialInput').value = '';
    document.getElementById('jobMeasuresInput').value = '';
    document.getElementById('jobDetailsInput').innerHTML = '';
    document.getElementById('jobFollowUpNotesInput').innerHTML = '';
    document.getElementById('filesList').innerHTML = '';
    document.getElementById('fileUrlInput').value = '';
    document.getElementById('jobModal').classList.add('active');
}

// Función para abrir el modal de editar trabajo
function openEditJobModal(jobId) {
    app.currentJobId = jobId;
    app.tempFiles = []; // Limpiar archivos temporales
    app.editingFiles = []; // Limpiar archivos de edición
    const job = app.jobs.find(j => j.id === jobId);
    
    if (job) {
        app.currentClientId = job.clientId;
        document.getElementById('jobModalTitle').textContent = 'Editar Trabajo';
        document.getElementById('jobNameInput').value = job.name;
        document.getElementById('jobMaterialInput').value = job.material || '';
        document.getElementById('jobMeasuresInput').value = job.measures || '';
        document.getElementById('jobDetailsInput').innerHTML = job.details || '';
        document.getElementById('jobFollowUpNotesInput').innerHTML = job.followUpNotes || '';
        
        // Copiar archivos existentes a editingFiles
        if (job.files && job.files.length > 0) {
            app.editingFiles = [...job.files];
        }
        
        // Cargar archivos
        renderFiles(job.files || []);
        
        document.getElementById('jobModal').classList.add('active');
    }
}

// Función para cerrar el modal de trabajo
function closeJobModal() {
    app.tempFiles = []; // Limpiar archivos temporales
    app.editingFiles = []; // Limpiar archivos de edición
    document.getElementById('jobModal').classList.remove('active');
}

// Función para guardar un trabajo
function saveJob() {
    const name = document.getElementById('jobNameInput').value.trim();
    const material = document.getElementById('jobMaterialInput').value;
    const measures = document.getElementById('jobMeasuresInput').value.trim();
    const details = document.getElementById('jobDetailsInput').innerHTML;
    const followUpNotes = document.getElementById('jobFollowUpNotesInput').innerHTML;
    
    if (!name) {
        showToast('Por favor, ingrese el nombre del trabajo', 'error');
        return;
    }
    
    // Obtener archivos (del trabajo existente o temporales)
    let files = [];
    if (app.currentJobId) {
        // Para trabajos existentes, usar editingFiles que contiene los archivos originales más los nuevos
        files = [...app.editingFiles];
    } else {
        // Para trabajos nuevos, usar tempFiles
        files = [...app.tempFiles];
    }
    
    const jobData = {
        clientId: app.currentClientId,
        name,
        material,
        measures,
        details,
        followUpNotes,
        files,
        lastUpdated: new Date().toISOString()
    };
    
    if (app.currentJobId) {
        // Editar trabajo existente
        const index = app.jobs.findIndex(j => j.id === app.currentJobId);
        if (index !== -1) {
            app.jobs[index] = { ...app.jobs[index], ...jobData };
            showToast('Trabajo actualizado correctamente', 'success');
        }
    } else {
        // Agregar nuevo trabajo
        const newJob = {
            id: Date.now(),
            ...jobData,
            createdAt: new Date().toISOString()
        };
        app.jobs.push(newJob);
        showToast('Trabajo agregado correctamente', 'success');
    }
    
    closeJobModal();
    
    // Actualizar lista de trabajos si el modal del cliente está abierto
    if (app.currentClientId) {
        renderJobs(app.currentClientId);
    }
    
    renderClients();
    saveToLocalStorage();
}

// Función para abrir el modal de detalles del trabajo
function openJobDetailsModal(jobId) {
    app.currentJobId = jobId;
    const job = app.jobs.find(j => j.id === jobId);
    
    if (job) {
        document.getElementById('jobDetailsModalTitle').textContent = job.name;
        document.getElementById('jobDetailsName').textContent = job.name;
        document.getElementById('jobDetailsMaterial').textContent = job.material || 'No especificado';
        document.getElementById('jobDetailsMeasures').textContent = job.measures || 'No especificado';
        document.getElementById('jobDetailsDetails').innerHTML = job.details || 'Sin detalles';
        document.getElementById('jobDetailsNotes').innerHTML = job.followUpNotes || 'Sin notas';
        
        // Mostrar cálculos si existen
        if (job.calculator) {
            document.getElementById('jobDetailsCost').textContent = `₡${job.calculator.totalCost?.toFixed(2) || '0'}`;
            document.getElementById('jobDetailsPriceWithoutIva').textContent = `₡${job.calculator.priceWithoutIva?.toFixed(2) || '0'}`;
            document.getElementById('jobDetailsFinalPrice').textContent = `₡${job.calculator.finalPrice?.toFixed(2) || '0'}`;
            
            const totalCost = (job.calculator.providerCost || 0) + 
                             (job.calculator.packagingCost || 0) + 
                             (job.calculator.publicity || 0) + 
                             (job.calculator.services || 0) + 
                             (job.calculator.installationCost || 0) + 
                             (job.calculator.transport || 0);
            const profit = (job.calculator.finalPrice || 0) - totalCost;
            const profitPercentage = job.calculator.finalPrice > 0 ? (profit / job.calculator.finalPrice * 100) : 0;
            document.getElementById('jobDetailsProfit').textContent = `₡${profit.toFixed(2)} (${profitPercentage.toFixed(2)}%)`;
        } else {
            document.getElementById('jobDetailsCost').textContent = '₡0';
            document.getElementById('jobDetailsPriceWithoutIva').textContent = '₡0';
            document.getElementById('jobDetailsFinalPrice').textContent = '₡0';
            document.getElementById('jobDetailsProfit').textContent = '₡0 (0%)';
        }
        
        // Cargar archivos
        renderJobDetailsFiles(job.files || []);
        
        document.getElementById('jobDetailsModal').classList.add('active');
    }
}

// Función para cerrar el modal de detalles del trabajo
function closeJobDetailsModal() {
    document.getElementById('jobDetailsModal').classList.remove('active');
}

// Función para editar el trabajo actual
function editCurrentJob() {
    if (app.currentJobId) {
        closeJobDetailsModal();
        openEditJobModal(app.currentJobId);
    }
}

// Función para eliminar el trabajo actual
function deleteCurrentJob() {
    if (app.currentJobId) {
        showConfirm(
            'Eliminar Trabajo',
            '¿Está seguro de que desea eliminar este trabajo? Esta acción no se puede deshacer.',
            () => {
                app.jobs = app.jobs.filter(job => job.id !== app.currentJobId);
                showToast('Trabajo eliminado correctamente', 'success');
                closeJobDetailsModal();
                
                // Actualizar lista de trabajos si el modal del cliente está abierto
                if (app.currentClientId) {
                    renderJobs(app.currentClientId);
                }
                
                renderClients();
                saveToLocalStorage();
            }
        );
    }
}

// Función para renderizar los archivos en los detalles del trabajo
function renderJobDetailsFiles(files) {
    const filesList = document.getElementById('jobDetailsFiles');
    
    if (!files || files.length === 0) {
        filesList.innerHTML = '<p>No hay archivos adjuntos</p>';
        return;
    }
    
    filesList.innerHTML = files.map((file, index) => {
        let thumbnail = '';
        
        if (file.type.startsWith('image/')) {
            thumbnail = `<img src="${file.url}" alt="${file.name}" class="file-thumbnail">`;
        } else if (file.type.startsWith('video/')) {
            thumbnail = `<video src="${file.url}" class="file-thumbnail"></video>`;
        } else if (file.type === 'application/pdf') {
            thumbnail = `<div class="file-thumbnail" style="display: flex; align-items: center; justify-content: center; background-color: #ffecec;">
                <i class="fas fa-file-pdf" style="font-size: 24px; color: #ff0000;"></i>
            </div>`;
        } else {
            thumbnail = `<div class="file-thumbnail" style="display: flex; align-items: center; justify-content: center; background-color: #f0f0f0;">
                <i class="fas fa-file" style="font-size: 24px; color: #999;"></i>
            </div>`;
        }
        
        return `
            <div class="file-item" onclick="openJobDetailsLightbox(${index})">
                ${thumbnail}
            </div>
        `;
    }).join('');
}

// Función para renderizar los trabajos de un cliente
function renderJobs(clientId) {
    const jobsList = document.getElementById('jobsList');
    const clientJobs = app.jobs.filter(job => job.clientId === clientId);
    
    if (clientJobs.length === 0) {
        jobsList.innerHTML = '<p>Este cliente no tiene trabajos registrados</p>';
        return;
    }
    
    // Ordenar por defecto: más nuevo a más viejo
    clientJobs.sort((a, b) => new Date(b.lastUpdated || b.createdAt) - new Date(a.lastUpdated || a.createdAt));
    
    jobsList.innerHTML = clientJobs.map(job => {
        // Obtener miniaturas de archivos del trabajo
        const jobFiles = [];
        if (job.files && job.files.length > 0) {
            job.files.forEach(file => {
                if (file.type.startsWith('image/')) {
                    jobFiles.push({
                        type: 'image',
                        url: file.url
                    });
                } else if (file.type.startsWith('video/')) {
                    jobFiles.push({
                        type: 'video',
                        url: file.url
                    });
                } else if (file.type === 'application/pdf') {
                    jobFiles.push({
                        type: 'pdf',
                        url: file.url
                    });
                } else {
                    jobFiles.push({
                        type: 'document',
                        url: null
                    });
                }
            });
        }
        
        // Limitar a 3 miniaturas
        const previewFiles = jobFiles.slice(0, 3);
        
        // Calcular precios y ganancia si existen
        let priceInfo = '';
        if (job.calculator) {
            const priceWithoutIva = job.calculator.priceWithoutIva || 0;
            const finalPrice = job.calculator.finalPrice || 0;
            
            const totalCost = (job.calculator.providerCost || 0) + 
                             (job.calculator.packagingCost || 0) + 
                             (job.calculator.publicity || 0) + 
                             (job.calculator.services || 0) + 
                             (job.calculator.installationCost || 0) + 
                             (job.calculator.transport || 0);
            
            const profit = finalPrice - totalCost;
            const profitPercentage = finalPrice > 0 ? (profit / finalPrice * 100) : 0;
            
            priceInfo = `
                <div class="job-price-info">
                    <p class="job-price"><i class="fas fa-tag"></i> Sin IVA: <span>₡${priceWithoutIva.toFixed(2)}</span></p>
                    <p class="job-price"><i class="fas fa-tag"></i> Con IVA: <span>₡${finalPrice.toFixed(2)}</span></p>
                    <p class="job-profit ${profit >= 0 ? 'profit-positive' : 'profit-negative'}">
                        <i class="fas fa-chart-line"></i> Ganancia: <span>₡${profit.toFixed(2)} (${profitPercentage.toFixed(1)}%)</span>
                    </p>
                </div>
            `;
        }
        
        return `
            <div class="job-card" onclick="openJobDetailsModal(${job.id})">
                <h4 class="job-name">${job.name}</h4>
                <p class="job-details"><i class="fas fa-tag"></i> ${job.material || 'No especificado'}</p>
                <p class="job-details"><i class="fas fa-ruler"></i> ${job.measures || 'No especificado'}</p>
                ${priceInfo}
                ${previewFiles.length > 0 ? `
                    <div class="job-files-preview">
                        ${previewFiles.map(file => {
                            if (file.type === 'image') {
                                return `<div class="file-preview"><img src="${file.url}" alt="Archivo"></div>`;
                            } else if (file.type === 'video') {
                                return `<div class="file-preview"><i class="fas fa-video"></i></div>`;
                            } else if (file.type === 'pdf') {
                                return `<div class="file-preview" style="background-color: #ffecec;"><i class="fas fa-file-pdf" style="color: #ff0000;"></i></div>`;
                            } else {
                                return `<div class="file-preview"><i class="fas fa-file"></i></div>`;
                            }
                        }).join('')}
                    </div>
                ` : ''}
                <div class="job-actions">
                    <button class="btn btn-info btn-sm" onclick="event.stopPropagation(); openCalculatorModal(${job.id})">
                        <i class="fas fa-calculator"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Función para manejar la selección de archivos
function handleFileSelect(e) {
    const files = e.target.files;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const fileData = {
                id: Date.now() + i,
                name: file.name,
                type: file.type,
                url: event.target.result,
                isLocal: true
            };
            
            // Agregar archivo a la lista correspondiente
            if (app.currentJobId) {
                // Si es un trabajo existente, agregar a editingFiles
                app.editingFiles.push(fileData);
            } else {
                // Si es un trabajo nuevo, agregar a tempFiles
                app.tempFiles.push(fileData);
            }
            
            // Actualizar vista de archivos
            renderFiles(app.currentJobId ? app.editingFiles : app.tempFiles);
        };
        
        reader.readAsDataURL(file);
    }
}

// Función para agregar archivo por URL
function addFileByUrl() {
    const url = document.getElementById('fileUrlInput').value.trim();
    const type = document.getElementById('fileTypeSelect').value;
    
    if (!url) {
        showToast('Por favor, ingrese una URL válida', 'error');
        return;
    }
    
    let mimeType = '';
    if (type === 'image') {
        mimeType = 'image/jpeg';
    } else if (type === 'video') {
        mimeType = 'video/mp4';
    } else if (type === 'pdf') {
        mimeType = 'application/pdf';
    } else {
        mimeType = 'application/octet-stream';
    }
    
    const fileData = {
        id: Date.now(),
        name: url.split('/').pop() || 'Archivo externo',
        type: mimeType,
        url: url,
        isLocal: false
    };
    
    // Agregar archivo a la lista correspondiente
    if (app.currentJobId) {
        // Si es un trabajo existente, agregar a editingFiles
        app.editingFiles.push(fileData);
    } else {
        // Si es un trabajo nuevo, agregar a tempFiles
        app.tempFiles.push(fileData);
    }
    
    // Actualizar vista de archivos
    renderFiles(app.currentJobId ? app.editingFiles : app.tempFiles);
    
    // Limpiar campos
    document.getElementById('fileUrlInput').value = '';
    
    showToast('Archivo agregado correctamente', 'success');
}

// Función para renderizar los archivos
function renderFiles(files) {
    const filesList = document.getElementById('filesList');
    
    if (!files || files.length === 0) {
        filesList.innerHTML = '<p>No hay archivos adjuntos</p>';
        return;
    }
    
    filesList.innerHTML = files.map((file, index) => {
        let thumbnail = '';
        
        if (file.type.startsWith('image/')) {
            thumbnail = `<img src="${file.url}" alt="${file.name}" class="file-thumbnail">`;
        } else if (file.type.startsWith('video/')) {
            thumbnail = `<video src="${file.url}" class="file-thumbnail"></video>`;
        } else if (file.type === 'application/pdf') {
            thumbnail = `<div class="file-thumbnail" style="display: flex; align-items: center; justify-content: center; background-color: #ffecec;">
                <i class="fas fa-file-pdf" style="font-size: 24px; color: #ff0000;"></i>
            </div>`;
        } else {
            thumbnail = `<div class="file-thumbnail" style="display: flex; align-items: center; justify-content: center; background-color: #f0f0f0;">
                <i class="fas fa-file" style="font-size: 24px; color: #999;"></i>
            </div>`;
        }
        
        return `
            <div class="file-item" onclick="openLightbox(${index})">
                ${thumbnail}
                <button class="file-remove" onclick="event.stopPropagation(); removeFile(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
    }).join('');
}

// Función para eliminar un archivo
function removeFile(index) {
    if (app.currentJobId) {
        // Si es un trabajo existente, eliminar de editingFiles
        app.editingFiles.splice(index, 1);
        renderFiles(app.editingFiles);
        showToast('Archivo eliminado correctamente', 'success');
    } else {
        // Si es un trabajo nuevo, eliminar de tempFiles
        app.tempFiles.splice(index, 1);
        renderFiles(app.tempFiles);
        showToast('Archivo eliminado correctamente', 'success');
    }
}

// Función para abrir el lightbox
function openLightbox(index) {
    let files = [];
    
    if (app.currentJobId) {
        files = app.editingFiles;
    } else {
        files = app.tempFiles;
    }
    
    if (files.length === 0) return;
    
    app.currentLightboxIndex = index;
    app.currentLightboxFiles = files;
    
    showLightboxImage(index);
    document.getElementById('lightbox').classList.add('active');
}

// Función para abrir el lightbox desde los detalles del trabajo
function openJobDetailsLightbox(index) {
    const job = app.jobs.find(j => j.id === app.currentJobId);
    if (job && job.files) {
        app.currentLightboxIndex = index;
        app.currentLightboxFiles = job.files;
        
        showLightboxImage(index);
        document.getElementById('lightbox').classList.add('active');
    }
}

// Función para mostrar una imagen en el lightbox
function showLightboxImage(index) {
    const file = app.currentLightboxFiles[index];
    const lightboxContent = document.getElementById('lightboxContent');
    
    if (file.type.startsWith('image/')) {
        lightboxContent.innerHTML = `<img src="${file.url}" alt="${file.name}" class="lightbox-image">`;
    } else if (file.type.startsWith('video/')) {
        lightboxContent.innerHTML = `
            <video src="${file.url}" class="lightbox-video" id="lightboxVideo" controls>
                Tu navegador no soporta el elemento de video.
            </video>
            <div class="video-custom-controls">
                <button class="video-control-btn" id="videoPlayPause">
                    <i class="fas fa-play"></i>
                </button>
                <div class="video-progress">
                    <div class="video-progress-filled" id="videoProgress"></div>
                </div>
                <button class="video-control-btn" id="videoMute">
                    <i class="fas fa-volume-up"></i>
                </button>
                <input type="range" class="video-volume-slider" id="videoVolume" min="0" max="1" step="0.1" value="1">
                <button class="video-control-btn" id="videoFullscreen">
                    <i class="fas fa-expand"></i>
                </button>
                <button class="video-control-btn" id="videoForward10">
                    <i class="fas fa-forward"></i>
                </button>
                <button class="video-control-btn" id="videoBackward10">
                    <i class="fas fa-backward"></i>
                </button>
            </div>
        `;
        
        // Configurar controles personalizados de video
        setupVideoControls();
    } else if (file.type === 'application/pdf') {
        lightboxContent.innerHTML = `
            <div style="width: 90%; height: 90%; background-color: white; border-radius: 10px; overflow: hidden;">
                <iframe src="${file.url}" style="width: 100%; height: 100%; border: none;"></iframe>
            </div>
        `;
    } else {
        lightboxContent.innerHTML = `<div style="color: white; text-align: center;">
            <i class="fas fa-file" style="font-size: 48px;"></i>
            <p>${file.name}</p>
            <a href="${file.url}" download="${file.name}" style="color: white; text-decoration: underline;">
                <i class="fas fa-download"></i> Descargar
            </a>
        </div>`;
    }
    
    // Resetear zoom
    currentZoom = 1;
}

// Función para configurar los controles de video
function setupVideoControls() {
    const video = document.getElementById('lightboxVideo');
    const playPauseBtn = document.getElementById('videoPlayPause');
    const progressBar = document.getElementById('videoProgress');
    const muteBtn = document.getElementById('videoMute');
    const volumeSlider = document.getElementById('videoVolume');
    const fullscreenBtn = document.getElementById('videoFullscreen');
    const forward10Btn = document.getElementById('videoForward10');
    const backward10Btn = document.getElementById('videoBackward10');
    
    // Play/Pause
    playPauseBtn.addEventListener('click', function() {
        if (video.paused) {
            video.play();
            playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        } else {
            video.pause();
            playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        }
    });
    
    // Actualizar barra de progreso
    video.addEventListener('timeupdate', function() {
        const progress = (video.currentTime / video.duration) * 100;
        progressBar.style.width = progress + '%';
    });
    
    // Click en la barra de progreso
    document.querySelector('.video-progress').addEventListener('click', function(e) {
        const rect = this.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        video.currentTime = pos * video.duration;
    });
    
    // Silenciar/Activar sonido
    muteBtn.addEventListener('click', function() {
        video.muted = !video.muted;
        muteBtn.innerHTML = video.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
    });
    
    // Control de volumen
    volumeSlider.addEventListener('input', function() {
        video.volume = this.value;
    });
    
    // Pantalla completa
    fullscreenBtn.addEventListener('click', function() {
        if (video.requestFullscreen) {
            video.requestFullscreen();
        } else if (video.webkitRequestFullscreen) {
            video.webkitRequestFullscreen();
        } else if (video.msRequestFullscreen) {
            video.msRequestFullscreen();
        }
    });
    
    // Adelantar 10 segundos
    forward10Btn.addEventListener('click', function() {
        video.currentTime = Math.min(video.currentTime + 10, video.duration);
    });
    
    // Retroceder 10 segundos
    backward10Btn.addEventListener('click', function() {
        video.currentTime = Math.max(video.currentTime - 10, 0);
    });
    
    // Atajos de teclado
    document.addEventListener('keydown', function(e) {
        if (document.getElementById('lightbox').classList.contains('active')) {
            switch(e.key) {
                case ' ':
                    e.preventDefault();
                    playPauseBtn.click();
                    break;
                case 'ArrowRight':
                    video.currentTime = Math.min(video.currentTime + 10, video.duration);
                    break;
                case 'ArrowLeft':
                    video.currentTime = Math.max(video.currentTime - 10, 0);
                    break;
                case 'ArrowUp':
                    video.volume = Math.min(video.volume + 0.1, 1);
                    volumeSlider.value = video.volume;
                    break;
                case 'ArrowDown':
                    video.volume = Math.max(video.volume - 0.1, 0);
                    volumeSlider.value = video.volume;
                    break;
                case 'f':
                    fullscreenBtn.click();
                    break;
            }
        }
    });
}

// Función para aplicar zoom
function applyZoom() {
    const image = document.querySelector('.lightbox-image');
    const video = document.querySelector('.lightbox-video');
    
    if (image) {
        image.style.transform = `scale(${currentZoom})`;
    }
    
    if (video) {
        video.style.transform = `scale(${currentZoom})`;
    }
}

// Función para mostrar la imagen anterior en el lightbox
function showPrevLightboxImage() {
    app.currentLightboxIndex = (app.currentLightboxIndex - 1 + app.currentLightboxFiles.length) % app.currentLightboxFiles.length;
    showLightboxImage(app.currentLightboxIndex);
}

// Función para mostrar la siguiente imagen en el lightbox
function showNextLightboxImage() {
    app.currentLightboxIndex = (app.currentLightboxIndex + 1) % app.currentLightboxFiles.length;
    showLightboxImage(app.currentLightboxIndex);
}

// Función para cerrar el lightbox
function closeLightbox() {
    document.getElementById('lightbox').classList.remove('active');
}

// Función para abrir el modal de calculadora
function openCalculatorModal(jobId) {
    app.currentJobId = jobId;
    const job = app.jobs.find(j => j.id === jobId);
    
    if (job) {
        // Cargar datos guardados si existen
        if (job.calculator) {
            document.getElementById('publicityInput').value = job.calculator.publicity || 400;
            document.getElementById('servicesInput').value = job.calculator.services || 200;
            document.getElementById('transportInput').value = job.calculator.transport || 1000;
            document.getElementById('providerCostInput').value = job.calculator.providerCost || 0;
            document.getElementById('packagingCostInput').value = job.calculator.packagingCost || 0;
            document.getElementById('designCostInput').value = job.calculator.designCost || 0;
            document.getElementById('installationCostInput').value = job.calculator.installationCost || 0;
            document.getElementById('profitMarginSelect').value = job.calculator.profitMargin || 20;
            document.getElementById('priceWithoutIvaInput').value = job.calculator.priceWithoutIva || 0;
            document.getElementById('ivaSelect').value = job.calculator.iva || 13;
            document.getElementById('finalPriceInput').value = job.calculator.finalPrice || 0;
        } else {
            // Valores por defecto
            document.getElementById('publicityInput').value = 400;
            document.getElementById('servicesInput').value = 200;
            document.getElementById('transportInput').value = 1000;
            document.getElementById('providerCostInput').value = 0;
            document.getElementById('packagingCostInput').value = 0;
            document.getElementById('designCostInput').value = 0;
            document.getElementById('installationCostInput').value = 0;
            document.getElementById('profitMarginSelect').value = 20;
            document.getElementById('priceWithoutIvaInput').value = 0;
            document.getElementById('ivaSelect').value = 13;
            document.getElementById('finalPriceInput').value = 0;
        }
        
        calculateTotals();
        document.getElementById('calculatorModal').classList.add('active');
    }
}

// Función para cerrar el modal de calculadora
function closeCalculatorModal() {
    document.getElementById('calculatorModal').classList.remove('active');
}

// Función para calcular los totales
function calculateTotals() {
    const publicity = parseFloat(document.getElementById('publicityInput').value) || 0;
    const services = parseFloat(document.getElementById('servicesInput').value) || 0;
    const transport = parseFloat(document.getElementById('transportInput').value) || 0;
    const providerCost = parseFloat(document.getElementById('providerCostInput').value) || 0;
    const packagingCost = parseFloat(document.getElementById('packagingCostInput').value) || 0;
    const designCost = parseFloat(document.getElementById('designCostInput').value) || 0;
    const installationCost = parseFloat(document.getElementById('installationCostInput').value) || 0;
    
    // Calcular costo total
    const totalCost = providerCost + designCost + services + packagingCost + publicity + installationCost;
    document.getElementById('totalCostResult').textContent = `₡${totalCost.toFixed(2)}`;
    
    // Calcular precio sin IVA
    const profitMargin = parseFloat(document.getElementById('profitMarginSelect').value) / 100;
    let priceWithoutIva = parseFloat(document.getElementById('priceWithoutIvaInput').value) || 0;
    
    if (priceWithoutIva === 0) {
        priceWithoutIva = totalCost + (totalCost * profitMargin);
        document.getElementById('priceWithoutIvaInput').value = priceWithoutIva.toFixed(2);
    }
    
    document.getElementById('priceWithoutIvaInput').style.color = 'var(--precio-sin-iva-color)';
    
    // Calcular precio final
    const iva = parseFloat(document.getElementById('ivaSelect').value) / 100;
    let finalPrice = parseFloat(document.getElementById('finalPriceInput').value) || 0;
    
    if (finalPrice === 0) {
        finalPrice = priceWithoutIva + (priceWithoutIva * iva);
        document.getElementById('finalPriceInput').value = finalPrice.toFixed(2);
    }
    
    document.getElementById('finalPriceInput').style.color = 'var(--precio-final-color)';
    
    // Calcular ganancia
    const profit = finalPrice - (providerCost + packagingCost + publicity + services + installationCost + transport);
    const profitPercentage = finalPrice > 0 ? (profit / finalPrice * 100) : 0;
    document.getElementById('profitResult').textContent = `₡${profit.toFixed(2)} (${profitPercentage.toFixed(2)}%)`;
}

// Función para guardar la calculadora
function saveCalculator() {
    if (!app.currentJobId) return;
    
    const job = app.jobs.find(j => j.id === app.currentJobId);
    if (job) {
        job.calculator = {
            publicity: parseFloat(document.getElementById('publicityInput').value) || 0,
            services: parseFloat(document.getElementById('servicesInput').value) || 0,
            transport: parseFloat(document.getElementById('transportInput').value) || 0,
            providerCost: parseFloat(document.getElementById('providerCostInput').value) || 0,
            packagingCost: parseFloat(document.getElementById('packagingCostInput').value) || 0,
            designCost: parseFloat(document.getElementById('designCostInput').value) || 0,
            installationCost: parseFloat(document.getElementById('installationCostInput').value) || 0,
            profitMargin: parseFloat(document.getElementById('profitMarginSelect').value) || 0,
            priceWithoutIva: parseFloat(document.getElementById('priceWithoutIvaInput').value) || 0,
            iva: parseFloat(document.getElementById('ivaSelect').value) || 0,
            finalPrice: parseFloat(document.getElementById('finalPriceInput').value) || 0,
            totalCost: parseFloat(document.getElementById('totalCostResult').textContent.replace('₡', '')) || 0
        };
        
        showToast('Cálculos guardados correctamente', 'success');
        closeCalculatorModal();
        saveToLocalStorage();
        
        // Si el modal de detalles está abierto, actualizarlo
        if (document.getElementById('jobDetailsModal').classList.contains('active')) {
            openJobDetailsModal(app.currentJobId);
        }
    }
}

// Función para abrir el modal de agregar evento
function openAddEventModal() {
    app.currentEventId = null;
    document.getElementById('eventTitleInput').value = '';
    document.getElementById('eventDescriptionInput').value = '';
    document.getElementById('eventDateInput').value = '';
    document.getElementById('eventTimeInput').value = '';
    document.getElementById('eventClientInput').value = '';
    
    // Actualizar lista de clientes
    const clientSelect = document.getElementById('eventClientInput');
    clientSelect.innerHTML = '<option value="">Seleccionar cliente</option>' +
        app.clients.map(client => `<option value="${client.id}">${client.name}</option>`).join('');
    
    document.getElementById('eventModal').classList.add('active');
}

// Función para cerrar el modal de evento
function closeEventModal() {
    document.getElementById('eventModal').classList.remove('active');
}

// Función para guardar un evento
function saveEvent() {
    const title = document.getElementById('eventTitleInput').value.trim();
    const description = document.getElementById('eventDescriptionInput').value.trim();
    const date = document.getElementById('eventDateInput').value;
    const time = document.getElementById('eventTimeInput').value;
    const clientId = document.getElementById('eventClientInput').value;
    
    if (!title || !date) {
        showToast('Por favor, complete los campos obligatorios', 'error');
        return;
    }
    
    const eventData = {
        title,
        description,
        date,
        time,
        clientId: clientId ? parseInt(clientId) : null,
        lastUpdated: new Date().toISOString()
    };
    
    if (app.currentEventId) {
        // Editar evento existente
        const index = app.events.findIndex(e => e.id === app.currentEventId);
        if (index !== -1) {
            app.events[index] = { ...app.events[index], ...eventData };
            showToast('Evento actualizado correctamente', 'success');
        }
    } else {
        // Agregar nuevo evento
        const newEvent = {
            id: Date.now(),
            ...eventData,
            createdAt: new Date().toISOString()
        };
        app.events.push(newEvent);
        showToast('Evento agregado correctamente', 'success');
    }
    
    closeEventModal();
    renderCalendar();
    saveToLocalStorage();
}

// Función para renderizar el calendario
function renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonth = app.currentDate.getMonth();
    const currentYear = app.currentDate.getFullYear();
    
    // Actualizar título del calendario
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    document.getElementById('calendarTitle').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Actualizar selectores
    document.getElementById('monthSelect').value = currentMonth;
    document.getElementById('yearSelect').value = currentYear;
    
    // Limpiar calendario
    calendarGrid.innerHTML = '';
    
    // Agregar encabezados de días
    const dayHeaders = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });
    
    // Obtener el primer día del mes y el número de días
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Agregar días del mes anterior
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayElement = createDayElement(daysInPrevMonth - i, currentMonth - 1, currentYear, true);
        calendarGrid.appendChild(dayElement);
    }
    
    // Agregar días del mes actual
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const isToday = today.getDate() === i && today.getMonth() === currentMonth && today.getFullYear() === currentYear;
        const dayElement = createDayElement(i, currentMonth, currentYear, false, isToday);
        calendarGrid.appendChild(dayElement);
    }
    
    // Agregar días del siguiente mes
    const totalCells = calendarGrid.children.length - 7; // Restar los encabezados
    const remainingCells = 42 - totalCells; // 6 semanas × 7 días
    for (let i = 1; i <= remainingCells; i++) {
        const dayElement = createDayElement(i, currentMonth + 1, currentYear, true);
        calendarGrid.appendChild(dayElement);
    }
}

// Función para crear un elemento de día del calendario
function createDayElement(day, month, year, isOtherMonth, isToday = false) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayElement.classList.add('calendar-other-month');
    }
    
    if (isToday) {
        dayElement.classList.add('calendar-today');
    }
    
    // Ajustar mes y año si es de otro mes
    let actualMonth = month;
    let actualYear = year;
    
    if (month < 0) {
        actualMonth = 11;
        actualYear = year - 1;
    } else if (month > 11) {
        actualMonth = 0;
        actualYear = year + 1;
    }
    
    // Crear fecha para comparar
    const dateStr = `${actualYear}-${String(actualMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Agregar número del día
    const dayNumber = document.createElement('div');
    dayNumber.className = 'calendar-day-number';
    dayNumber.textContent = day;
    dayElement.appendChild(dayNumber);
    
    // Agregar eventos del día
    const dayEvents = document.createElement('div');
    dayEvents.className = 'calendar-day-events';
    
    const events = app.events.filter(event => event.date === dateStr);
    events.slice(0, 3).forEach(event => {
        const eventElement = document.createElement('div');
        eventElement.className = 'calendar-event';
        eventElement.textContent = event.title;
        eventElement.title = `${event.title}${event.time ? ` a las ${event.time}` : ''}`;
        dayEvents.appendChild(eventElement);
    });
    
    if (events.length > 3) {
        const moreElement = document.createElement('div');
        moreElement.className = 'calendar-event';
        moreElement.textContent = `+${events.length - 3} más`;
        moreElement.title = `Hay ${events.length} eventos en este día`;
        dayEvents.appendChild(moreElement);
    }
    
    dayElement.appendChild(dayEvents);
    
    // Agregar evento de clic para agregar un nuevo evento
    dayElement.addEventListener('click', function() {
        document.getElementById('eventDateInput').value = dateStr;
        openAddEventModal();
    });
    
    return dayElement;
}

// Función para navegar al mes actual
function goToToday() {
    app.currentDate = new Date();
    renderCalendar();
}

// Función para cambiar de mes
function changeMonth(direction) {
    app.currentDate.setMonth(app.currentDate.getMonth() + direction);
    renderCalendar();
}

// Función para actualizar el calendario desde los selectores
function updateCalendarFromSelects() {
    const month = parseInt(document.getElementById('monthSelect').value);
    const year = parseInt(document.getElementById('yearSelect').value);
    
    app.currentDate.setMonth(month);
    app.currentDate.setFullYear(year);
    renderCalendar();
}

// Función para crear eventos de ejemplo
function createSampleEvents() {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    
    // Crear algunos eventos de ejemplo
    const sampleEvents = [
        {
            id: Date.now() + 1,
            title: 'Reunión con cliente',
            description: 'Reunión para discutir nuevos proyectos',
            date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(today.getDate() + 2).padStart(2, '0')}`,
            time: '10:00',
            clientId: null,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        },
        {
            id: Date.now() + 2,
            title: 'Entrega de proyecto',
            description: 'Entrega del proyecto de rotulación',
            date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(today.getDate() + 5).padStart(2, '0')}`,
            time: '14:00',
            clientId: null,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        },
        {
            id: Date.now() + 3,
            title: 'Visita técnica',
            description: 'Visita técnica para medición',
            date: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(today.getDate() + 7).padStart(2, '0')}`,
            time: '09:00',
            clientId: null,
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        }
    ];
    
    app.events = [...app.events, ...sampleEvents];
}

// Función para renderizar los reportes
function renderReports() {
    // Reporte de clientes por estado
    renderClientsByStatusChart();
    
    // Reporte de trabajos por material
    renderJobsByMaterialChart();
    
    // Reporte de ingresos mensuales
    renderMonthlyIncomeChart();
    
    // Reporte de ganancias
    renderProfitsChart();
    
    // Actualizar estadísticas
    updateStatistics();
}

// Función para renderizar el gráfico de clientes por estado
function renderClientsByStatusChart() {
    const canvas = document.getElementById('clientsByStatusChart');
    const ctx = canvas.getContext('2d');
    
    // Contar clientes por estado
    const statusCounts = {
        seguimiento: 0,
        cerrado: 0,
        pendiente: 0
    };
    
    app.clients.forEach(client => {
        if (statusCounts.hasOwnProperty(client.status)) {
            statusCounts[client.status]++;
        }
    });
    
    // Configurar el gráfico
    const data = {
        labels: ['Seguimiento', 'Cerrado', 'Pendiente'],
        datasets: [{
            data: [statusCounts.seguimiento, statusCounts.cerrado, statusCounts.pendiente],
            backgroundColor: [
                'rgba(23, 162, 184, 0.7)',
                'rgba(40, 167, 69, 0.7)',
                'rgba(255, 193, 7, 0.7)'
            ],
            borderColor: [
                'rgba(23, 162, 184, 1)',
                'rgba(40, 167, 69, 1)',
                'rgba(255, 193, 7, 1)'
            ],
            borderWidth: 1
        }]
    };
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar gráfico de pastel simple
    const total = data.datasets[0].data.reduce((sum, value) => sum + value, 0);
    if (total === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    
    let currentAngle = -Math.PI / 2;
    
    data.datasets[0].data.forEach((value, index) => {
        const sliceAngle = (value / total) * 2 * Math.PI;
        
        // Dibujar segmento
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fillStyle = data.datasets[0].backgroundColor[index];
        ctx.fill();
        
        // Dibujar etiqueta
        const labelX = centerX + Math.cos(currentAngle + sliceAngle / 2) * (radius / 2);
        const labelY = centerY + Math.sin(currentAngle + sliceAngle / 2) * (radius / 2);
        
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText(`${value}`, labelX, labelY);
        
        currentAngle += sliceAngle;
    });
    
    // Dibujar leyenda
    let legendY = 20;
    data.labels.forEach((label, index) => {
        ctx.fillStyle = data.datasets[0].backgroundColor[index];
        ctx.fillRect(10, legendY, 15, 15);
        
        ctx.fillStyle = '#333';
        ctx.font = '12px Roboto';
        ctx.textAlign = 'left';
        ctx.fillText(`${label}: ${data.datasets[0].data[index]}`, 30, legendY + 12);
        
        legendY += 20;
    });
}

// Función para renderizar el gráfico de trabajos por material
function renderJobsByMaterialChart() {
    const canvas = document.getElementById('jobsByMaterialChart');
    const ctx = canvas.getContext('2d');
    
    // Contar trabajos por material
    const materialCounts = {};
    
    app.jobs.forEach(job => {
        if (job.material) {
            materialCounts[job.material] = (materialCounts[job.material] || 0) + 1;
        }
    });
    
    // Preparar datos para el gráfico
    const labels = Object.keys(materialCounts);
    const data = Object.values(materialCounts);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (labels.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Configurar el gráfico de barras
    const maxValue = Math.max(...data);
    const barWidth = (canvas.width - 40) / labels.length - 10;
    const chartHeight = canvas.height - 40;
    const scale = chartHeight / (maxValue * 1.2);
    
    // Dibujar barras
    labels.forEach((label, index) => {
        const barHeight = data[index] * scale;
        const x = 20 + index * (barWidth + 10);
        const y = canvas.height - 20 - barHeight;
        
        // Dibujar barra
        ctx.fillStyle = `hsl(${index * 360 / labels.length}, 70%, 60%)`;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Dibujar valor
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText(data[index], x + barWidth / 2, y - 5);
        
        // Dibujar etiqueta
        ctx.save();
        ctx.translate(x + barWidth / 2, canvas.height - 5);
        ctx.rotate(-Math.PI / 4);
        ctx.font = '10px Roboto';
        ctx.textAlign = 'right';
        ctx.fillText(label, 0, 0);
        ctx.restore();
    });
}

// Función para renderizar el gráfico de ingresos mensuales
function renderMonthlyIncomeChart() {
    const canvas = document.getElementById('monthlyIncomeChart');
    const ctx = canvas.getContext('2d');
    
    // Agrupar trabajos por mes y calcular ingresos
    const monthlyIncome = {};
    
    app.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
            const date = new Date(job.createdAt);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyIncome[monthKey]) {
                monthlyIncome[monthKey] = 0;
            }
            
            monthlyIncome[monthKey] += job.calculator.finalPrice;
        }
    });
    
    // Preparar datos para el gráfico
    const sortedMonths = Object.keys(monthlyIncome).sort();
    const labels = sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        return `${monthNames[parseInt(monthNum) - 1]} ${year}`;
    });
    const data = sortedMonths.map(month => monthlyIncome[month]);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (labels.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Configurar el gráfico de líneas
    const maxValue = Math.max(...data);
    const chartWidth = canvas.width - 40;
    const chartHeight = canvas.height - 40;
    const stepX = chartWidth / (labels.length - 1 || 1);
    const scale = chartHeight / (maxValue * 1.2);
    
    // Dibujar línea
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(74, 111, 220, 0.8)';
    ctx.lineWidth = 2;
    
    labels.forEach((label, index) => {
        const x = 20 + index * stepX;
        const y = canvas.height - 20 - (data[index] * scale);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.stroke();
    
    // Dibujar puntos y etiquetas
    labels.forEach((label, index) => {
        const x = 20 + index * stepX;
        const y = canvas.height - 20 - (data[index] * scale);
        
        // Dibujar punto
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(74, 111, 220, 1)';
        ctx.fill();
        
        // Dibujar valor
        ctx.fillStyle = '#333';
        ctx.font = 'bold 10px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText(`₡${data[index].toFixed(0)}`, x, y - 10);
        
        // Dibujar etiqueta
        ctx.save();
        ctx.translate(x, canvas.height - 5);
        ctx.rotate(-Math.PI / 4);
        ctx.font = '10px Roboto';
        ctx.textAlign = 'right';
        ctx.fillText(label, 0, 0);
        ctx.restore();
    });
}

// Función para renderizar el gráfico de ganancias
function renderProfitsChart() {
    const canvas = document.getElementById('profitsChart');
    const ctx = canvas.getContext('2d');
    
    // Calcular ganancias por trabajo
    const profits = [];
    
    app.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
            const totalCost = (job.calculator.providerCost || 0) + 
                             (job.calculator.packagingCost || 0) + 
                             (job.calculator.publicity || 0) + 
                             (job.calculator.services || 0) + 
                             (job.calculator.installationCost || 0) + 
                             (job.calculator.transport || 0);
            
            const profit = job.calculator.finalPrice - totalCost;
            profits.push(profit);
        }
    });
    
    // Agrupar ganancias por rango
    const profitRanges = {
        'Negativa': 0,
        '0-10%': 0,
        '10-25%': 0,
        '25-50%': 0,
        '50%+': 0
    };
    
    app.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
            const totalCost = (job.calculator.providerCost || 0) + 
                             (job.calculator.packagingCost || 0) + 
                             (job.calculator.publicity || 0) + 
                             (job.calculator.services || 0) + 
                             (job.calculator.installationCost || 0) + 
                             (job.calculator.transport || 0);
            
            const profit = job.calculator.finalPrice - totalCost;
            const profitPercentage = job.calculator.finalPrice > 0 ? (profit / job.calculator.finalPrice * 100) : 0;
            
            if (profit < 0) {
                profitRanges['Negativa']++;
            } else if (profitPercentage < 10) {
                profitRanges['0-10%']++;
            } else if (profitPercentage < 25) {
                profitRanges['10-25%']++;
            } else if (profitPercentage < 50) {
                profitRanges['25-50%']++;
            } else {
                profitRanges['50%+']++;
            }
        }
    });
    
    // Preparar datos para el gráfico
    const labels = Object.keys(profitRanges);
    const data = Object.values(profitRanges);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (labels.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.font = '14px Roboto';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos disponibles', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Configurar el gráfico de barras horizontales
    const maxValue = Math.max(...data);
    const barHeight = (canvas.height - 40) / labels.length - 10;
    const chartWidth = canvas.width - 40;
    const scale = chartWidth / (maxValue * 1.2);
    
    // Dibujar barras
    labels.forEach((label, index) => {
        const barWidth = data[index] * scale;
        const x = 20;
        const y = 20 + index * (barHeight + 10);
        
        // Dibujar barra
        ctx.fillStyle = `hsl(${120 - index * 30}, 70%, 60%)`;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Dibujar valor
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px Roboto';
        ctx.textAlign = 'left';
        ctx.fillText(data[index], x + barWidth + 5, y + barHeight / 2 + 4);
        
        // Dibujar etiqueta
        ctx.font = '12px Roboto';
        ctx.textAlign = 'right';
        ctx.fillText(label, x - 5, y + barHeight / 2 + 4);
    });
}

// Función para actualizar las estadísticas
function updateStatistics() {
    // Estadísticas de clientes
    const totalClients = app.clients.length;
    const activeClients = app.clients.filter(client => client.status === 'seguimiento').length;
    
    document.getElementById('totalClientsStat').textContent = totalClients;
    document.getElementById('activeClientsStat').textContent = activeClients;
    
    // Estadísticas de trabajos
    const totalJobs = app.jobs.length;
    const completedJobs = app.jobs.filter(job => job.status === 'completado').length;
    
    document.getElementById('totalJobsStat').textContent = totalJobs;
    document.getElementById('completedJobsStat').textContent = completedJobs;
    
    // Estadísticas de ingresos
    let totalIncome = 0;
    let totalProfit = 0;
    let totalCost = 0;
    
    app.jobs.forEach(job => {
        if (job.calculator && job.calculator.finalPrice) {
            totalIncome += job.calculator.finalPrice;
            
            const jobCost = (job.calculator.providerCost || 0) + 
                           (job.calculator.packagingCost || 0) + 
                           (job.calculator.publicity || 0) + 
                           (job.calculator.services || 0) + 
                           (job.calculator.installationCost || 0) + 
                           (job.calculator.transport || 0);
            
            totalCost += jobCost;
            totalProfit += (job.calculator.finalPrice - jobCost);
        }
    });
    
    const avgIncome = totalJobs > 0 ? totalIncome / totalJobs : 0;
    const profitMargin = totalIncome > 0 ? (totalProfit / totalIncome * 100) : 0;
    
    document.getElementById('totalIncomeStat').textContent = `₡${totalIncome.toFixed(2)}`;
    document.getElementById('avgIncomeStat').textContent = `₡${avgIncome.toFixed(2)}`;
    document.getElementById('totalProfitStat').textContent = `₡${totalProfit.toFixed(2)}`;
    document.getElementById('profitMarginStat').textContent = `${profitMargin.toFixed(2)}%`;
}

// Función para guardar en localStorage
function saveToLocalStorage() {
    const database = {
        clients: app.clients,
        jobs: app.jobs,
        events: app.events,
        filters: app.filters,
        lastSaved: new Date().toISOString()
    };
    
    localStorage.setItem('clientManagementDatabase', JSON.stringify(database));
}

// Función para cargar la base de datos
function loadDatabase() {
    // Intentar cargar desde localStorage primero
    const savedData = localStorage.getItem('clientManagementDatabase');
    
    if (savedData) {
        try {
            const database = JSON.parse(savedData);
            app.clients = database.clients || [];
            app.jobs = database.jobs || [];
            app.events = database.events || [];
            app.filters = database.filters || [];
            
            // Actualizar selectores
            updateFilterSelects();
            updateCompanyFilter();
            
            app.databaseLoaded = true;
            showToast('Base de datos cargada correctamente', 'success');
        } catch (error) {
            console.error('Error al cargar la base de datos:', error);
        }
    }
}

// Función para cargar un archivo de base de datos
function loadDatabaseFile(e) {
    const file = e.target.files[0];
    
    if (file) {
        const reader = new FileReader();
        
        reader.onload = function(event) {
            try {
                const database = JSON.parse(event.target.result);
                app.clients = database.clients || [];
                app.jobs = database.jobs || [];
                app.events = database.events || [];
                app.filters = database.filters || [];
                
                // Guardar en localStorage
                localStorage.setItem('clientManagementDatabase', JSON.stringify(database));
                
                // Actualizar selectores
                updateFilterSelects();
                updateCompanyFilter();
                
                // Actualizar vistas
                renderClients();
                renderCalendar();
                renderReports();
                
                app.databaseLoaded = true;
                showToast('Base de datos importada correctamente', 'success');
            } catch (error) {
                console.error('Error al cargar el archivo de base de datos:', error);
                showToast('Error al cargar el archivo de base de datos', 'error');
            }
        };
        
        reader.readAsText(file);
    }
}

// Función para actualizar el filtro de empresas
function updateCompanyFilter() {
    const companyFilter = document.getElementById('companyFilter');
    const companiesList = document.getElementById('companiesList');
    
    // Obtener todas las empresas únicas
    const companies = [...new Set(app.clients.map(client => client.company).filter(company => company))];
    
    // Limpiar selectores
    companyFilter.innerHTML = '<option value="">Todas las empresas</option>';
    companiesList.innerHTML = '';
    
    // Agregar opciones
    companies.forEach(company => {
        const option1 = document.createElement('option');
        option1.value = company;
        option1.textContent = company;
        companyFilter.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = company;
        companiesList.appendChild(option2);
    });
}

// Función para actualizar los selectores de filtros
function updateFilterSelects() {
    const materialFilter = document.getElementById('materialFilter');
    const jobMaterialInput = document.getElementById('jobMaterialInput');
    
    // Limpiar selectores
    materialFilter.innerHTML = '<option value="">Todos los materiales</option>';
    jobMaterialInput.innerHTML = '<option value="">Seleccionar material</option>';
    
    // Agregar opciones
    app.filters.forEach(filter => {
        if (filter.type === 'material') {
            const option1 = document.createElement('option');
            option1.value = filter.name;
            option1.textContent = filter.name;
            materialFilter.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = filter.name;
            option2.textContent = filter.name;
            jobMaterialInput.appendChild(option2);
        }
    });
}

// Función para filtrar clientes
function filterClients() {
    renderClients();
}

// Función para mostrar notificaciones toast
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    // Configurar mensaje
    toastMessage.textContent = message;
    
    // Configurar clase según tipo
    toast.className = 'toast';
    if (type === 'success') {
        toast.classList.add('toast-success');
        toast.innerHTML = '<i class="fas fa-check-circle"></i><span id="toastMessage">' + message + '</span>';
    } else if (type === 'error') {
        toast.classList.add('toast-error');
        toast.innerHTML = '<i class="fas fa-exclamation-circle"></i><span id="toastMessage">' + message + '</span>';
    } else if (type === 'warning') {
        toast.classList.add('toast-warning');
        toast.innerHTML = '<i class="fas fa-exclamation-triangle"></i><span id="toastMessage">' + message + '</span>';
    } else {
        toast.classList.add('toast-info');
        toast.innerHTML = '<i class="fas fa-info-circle"></i><span id="toastMessage">' + message + '</span>';
    }
    
    // Mostrar toast
    toast.classList.add('show');
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Funciones para gestionar filtros
function openFilterModal() {
    renderMaterials();
    document.getElementById('filterModal').classList.add('active');
}

function closeFilterModal() {
    document.getElementById('filterModal').classList.remove('active');
}

function renderMaterials() {
    const materialsList = document.getElementById('materialsList');
    const materials = app.filters.filter(filter => filter.type === 'material');
    
    if (materials.length === 0) {
        materialsList.innerHTML = '<p>No hay materiales configurados</p>';
        return;
    }
    
    materialsList.innerHTML = materials.map((material, index) => `
        <div class="filter-item">
            <input type="text" class="form-control" value="${material.name}" data-index="${index}">
            <button class="btn btn-danger btn-sm" onclick="removeMaterial(${index})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function addMaterial() {
    const materialsList = document.getElementById('materialsList');
    const newIndex = app.filters.length;
    
    const newMaterialItem = document.createElement('div');
    newMaterialItem.className = 'filter-item';
    newMaterialItem.innerHTML = `
        <input type="text" class="form-control" placeholder="Nombre del material" data-index="${newIndex}">
        <button class="btn btn-danger btn-sm" onclick="removeMaterial(${newIndex})">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    materialsList.appendChild(newMaterialItem);
    
    // Añadir filtro temporal
    app.filters.push({
        id: Date.now(),
        name: '',
        type: 'material'
    });
}

function removeMaterial(index) {
    app.filters = app.filters.filter((filter, i) => i !== index);
    renderMaterials();
}

function saveFilters() {
    const materialInputs = document.querySelectorAll('#materialsList input');
    
    materialInputs.forEach((input, index) => {
        const filterIndex = parseInt(input.getAttribute('data-index'));
        if (app.filters[filterIndex]) {
            app.filters[filterIndex].name = input.value.trim();
        }
    });
    
    // Eliminar filtros vacíos
    app.filters = app.filters.filter(filter => filter.name.trim() !== '');
    
    // Actualizar selectores
    updateFilterSelects();
    
    closeFilterModal();
    saveToLocalStorage();
    showToast('Filtros actualizados correctamente', 'success');
}

// Guardar datos automáticamente antes de cerrar la página
window.addEventListener('beforeunload', function() {
    if (app.databaseLoaded) {
        saveToLocalStorage();
    }
});