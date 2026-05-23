// ==================== MAIN APPLICATION ====================

const App = {
    currentPage: 'home',
    
    init() {
        const hasSession = Auth.checkSession();
        
        if (hasSession) {
            const cashierStatus = Cashier.getStatus();
            
            if (cashierStatus.isOpen) {
                Utils.showToast(`Bienvenido de nuevo, ${Auth.currentUser.name}!`, 'success');
                this.showMainApp();
            } else {
                this.showIntroMonto();
            }
        } else {
            this.showLogin();
        }
        
        this.bindEvents();
    },
    
    showLogin() {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div class="login-wrapper">
                <div class="login-card">
                    <div class="login-header">
                        <div class="login-icon">
                            <i class="fas fa-utensils"></i>
                        </div>
                        <h1>FoodPOS</h1>
                        <p>Sistema de Punto de Venta para Restaurantes</p>
                    </div>
                    <div class="login-input">
                        <i class="fas fa-user"></i>
                        <input type="text" id="loginUser" placeholder="Usuario" value="admin">
                    </div>
                    <div class="login-input">
                        <i class="fas fa-lock"></i>
                        <input type="password" id="loginPass" placeholder="Contraseña" value="admin123">
                    </div>
                    <button class="login-btn" id="loginBtn">
                        <i class="fas fa-arrow-right-to-bracket"></i>
                        Ingresar al Sistema
                    </button>
                    <div class="login-footer">
                        <i class="fas fa-info-circle"></i> Demo: cualquier usuario/contraseña
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('loginBtn').addEventListener('click', async () => {
            const username = document.getElementById('loginUser').value;
            const password = document.getElementById('loginPass').value;
            
            if (!username || !password) {
                Utils.showToast('Ingresa usuario y contraseña', 'error');
                return;
            }
            
            try {
                await Auth.login(username, password);
                Utils.showToast(`Bienvenido, ${username}!`, 'success');
                
                const cashierStatus = Cashier.getStatus();
                if (cashierStatus.isOpen) {
                    this.showMainApp();
                } else {
                    this.showIntroMonto();
                }
            } catch (error) {
                Utils.showToast(error.message, 'error');
            }
        });
        
        const inputs = document.querySelectorAll('.login-input input');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    document.getElementById('loginBtn').click();
                }
            });
        });
    },
    
    showIntroMonto() {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div class="intro-modal-overlay">
                <div class="intro-modal-card">
                    <div class="intro-header">
                        <div class="welcome-icon">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <h2>¡Hola, ${Auth.currentUser.name}!</h2>
                        <p>Estamos listos para ayudarte a vender más</p>
                    </div>
                    <div class="intro-body">
                        <div class="monto-card">
                            <div class="monto-label">
                                <i class="fas fa-hand-holding-usd"></i>
                                <span>Monto inicial de apertura</span>
                            </div>
                            <div class="monto-input-wrapper">
                                <span class="monto-symbol">$</span>
                                <input type="number" id="introMonto" placeholder="0.00" value="1500" step="100">
                            </div>
                            <div class="monto-suggestions">
                                <span class="suggestion-chip" data-value="500">$500</span>
                                <span class="suggestion-chip" data-value="1000">$1,000</span>
                                <span class="suggestion-chip primary" data-value="1500">$1,500</span>
                                <span class="suggestion-chip" data-value="2000">$2,000</span>
                                <span class="suggestion-chip" data-value="5000">$5,000</span>
                            </div>
                        </div>
                        
                        <button class="btn-open-cashier" id="confirmIntroBtn">
                            <span>Abrir caja y empezar a vender</span>
                            <i class="fas fa-arrow-right"></i>
                        </button>
                        
                        <div class="intro-footer">
                            <i class="fas fa-shield-alt"></i> Este monto será el fondo inicial de tu caja
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const value = chip.dataset.value;
                const input = document.getElementById('introMonto');
                if (input) input.value = value;
            });
        });
        
        document.getElementById('confirmIntroBtn').addEventListener('click', () => {
            const amount = parseFloat(document.getElementById('introMonto').value);
            if (isNaN(amount) || amount <= 0) {
                Utils.showToast('Ingresa un monto válido para abrir la caja', 'error');
                return;
            }
            
            try {
                Cashier.openCashier(amount, Auth.currentUser.name);
                Utils.showToast(`✨ Caja abierta con ${Utils.formatMoney(amount)}. ¡Que tengas un excelente turno!`, 'success');
                this.showMainApp();
            } catch (error) {
                Utils.showToast(error.message, 'error');
            }
        });
    },
    
    showMainApp() {
        const appContainer = document.getElementById('app');
        appContainer.innerHTML = `
            <div class="app-container">
                <aside class="sidebar">
                    <div class="sidebar-header">
                        <div class="logo">
                            <div class="logo-icon">
                                <i class="fas fa-utensils"></i>
                            </div>
                            <div>
                                <h2>FoodPOS</h2>
                                <p>Punto de Venta</p>
                            </div>
                        </div>
                    </div>
                    <nav class="nav-menu">
                        <div class="nav-item" data-page="home">
                            <i class="fas fa-store"></i>
                            <span>Inicio</span>
                        </div>
                        <div class="nav-item" data-page="dashboard">
                            <i class="fas fa-chart-line"></i>
                            <span>Dashboard</span>
                        </div>
                        <div class="nav-item" data-page="cashier">
                            <i class="fas fa-cash-register"></i>
                            <span>Apertura de Caja</span>
                        </div>
                        <div class="nav-item" data-page="inventory">
                            <i class="fas fa-boxes"></i>
                            <span>Inventario</span>
                        </div>
                        <div class="nav-item" data-page="history">
                            <i class="fas fa-history"></i>
                            <span>Historial</span>
                        </div>
                        <div class="nav-item" data-page="admin">
                            <i class="fas fa-cog"></i>
                            <span>Administración</span>
                        </div>
                    </nav>
                    <div class="user-section">
                        <div class="user-info">
                            <div class="user-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <div class="user-details">
                                <h4>${Auth.currentUser.name}</h4>
                                <p>Administrador</p>
                            </div>
                        </div>
                        <button class="logout-btn" id="logoutBtn">
                            <i class="fas fa-sign-out-alt"></i> Cerrar sesión
                        </button>
                    </div>
                </aside>
                <main class="main-content">
                    <div class="top-bar">
                        <h1 class="page-title" id="pageTitle">Inicio</h1>
                        <div class="date-badge">
                            <i class="far fa-calendar-alt"></i> ${Utils.getTodayString()}
                        </div>
                    </div>
                    <div class="content-pane" id="contentPane"></div>
                </main>
            </div>
        `;
        
        this.bindMainEvents();
        this.loadPage('home');
    },
    
    loadPage(page) {
        this.currentPage = page;
        const titles = {
            home: 'Inicio - Punto de Venta',
            dashboard: 'Dashboard',
            cashier: 'Apertura de Caja',
            inventory: 'Reporte de Inventario',
            history: 'Historial de Ventas',
            admin: 'Administración'
        };
        
        const titleElement = document.getElementById('pageTitle');
        if (titleElement) titleElement.textContent = titles[page];
        
        switch(page) {
            case 'home':
                this.renderHome();
                break;
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'cashier':
                this.renderCashier();
                break;
            case 'inventory':
                this.renderInventory();
                break;
            case 'history':
                this.renderHistory();
                break;
            case 'admin':
                this.renderAdmin();
                break;
        }
    },
    
    // ==================== PÁGINA DE ADMINISTRACIÓN ====================
    renderAdmin() {
        const html = `
            <div class="admin-container">
                <div class="admin-header">
                    <div class="admin-header-icon">
                        <i class="fas fa-cog"></i>
                    </div>
                    <div class="admin-header-text">
                        <h2>Panel de Administración</h2>
                        <p>Gestiona y configura todos los aspectos del sistema</p>
                    </div>
                </div>
                
                <div class="admin-grid">
                    <div class="admin-card" data-module="registros">
                        <div class="admin-card-icon"><i class="fas fa-edit"></i></div>
                        <div class="admin-card-content">
                            <h3>Registros</h3>
                            <p>Gestión de registros del sistema, usuarios, productos y más</p>
                            <div class="admin-card-badge">Configuración</div>
                        </div>
                        <div class="admin-card-arrow"><i class="fas fa-chevron-right"></i></div>
                    </div>
                    <div class="admin-card" data-module="consultas">
                        <div class="admin-card-icon"><i class="fas fa-search"></i></div>
                        <div class="admin-card-content">
                            <h3>Consultas</h3>
                            <p>Consultas avanzadas, búsquedas personalizadas y filtros</p>
                            <div class="admin-card-badge">Información</div>
                        </div>
                        <div class="admin-card-arrow"><i class="fas fa-chevron-right"></i></div>
                    </div>
                    <div class="admin-card" data-module="gestion">
                        <div class="admin-card-icon"><i class="fas fa-chart-line"></i></div>
                        <div class="admin-card-content">
                            <h3>Gestión</h3>
                            <p>Gestión de ventas, inventario, usuarios y permisos</p>
                            <div class="admin-card-badge">Operaciones</div>
                        </div>
                        <div class="admin-card-arrow"><i class="fas fa-chevron-right"></i></div>
                    </div>
                    <div class="admin-card" data-module="reportes">
                        <div class="admin-card-icon"><i class="fas fa-file-alt"></i></div>
                        <div class="admin-card-content">
                            <h3>Reportes</h3>
                            <p>Generación de reportes, análisis de datos y estadísticas</p>
                            <div class="admin-card-badge">Analítica</div>
                        </div>
                        <div class="admin-card-arrow"><i class="fas fa-chevron-right"></i></div>
                    </div>
                    <div class="admin-card" data-module="herramientas">
                        <div class="admin-card-icon"><i class="fas fa-tools"></i></div>
                        <div class="admin-card-content">
                            <h3>Herramientas</h3>
                            <p>Herramientas de sistema, respaldos, configuraciones avanzadas</p>
                            <div class="admin-card-badge">Utilidades</div>
                        </div>
                        <div class="admin-card-arrow"><i class="fas fa-chevron-right"></i></div>
                    </div>
                </div>
                
                <div id="adminModuleContent" class="admin-module-content" style="display: none;">
                    <div class="admin-module-header">
                        <button class="btn-back-module" id="backToAdminMenu">
                            <i class="fas fa-arrow-left"></i> Volver al menú
                        </button>
                        <h3 id="moduleTitle"></h3>
                    </div>
                    <div id="moduleContent" class="module-content-placeholder">
                        <div class="admin-placeholder">
                            <i class="fas fa-cog fa-spin"></i>
                            <p>Cargando módulo...</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('contentPane').innerHTML = html;
        this.addAdminStyles();
        
        document.querySelectorAll('.admin-card').forEach(card => {
            card.addEventListener('click', () => {
                const module = card.dataset.module;
                this.showAdminModule(module);
            });
        });
        
        const backBtn = document.getElementById('backToAdminMenu');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showAdminMenu();
            });
        }
    },
    
    showAdminMenu() {
        const adminGrid = document.querySelector('.admin-grid');
        const adminHeader = document.querySelector('.admin-header');
        const moduleContent = document.getElementById('adminModuleContent');
        
        if (adminGrid) adminGrid.style.display = 'grid';
        if (adminHeader) adminHeader.style.display = 'flex';
        if (moduleContent) moduleContent.style.display = 'none';
    },
    
    showAdminModule(module) {
        const adminGrid = document.querySelector('.admin-grid');
        const adminHeader = document.querySelector('.admin-header');
        const moduleContent = document.getElementById('adminModuleContent');
        const moduleTitle = document.getElementById('moduleTitle');
        const contentDiv = document.getElementById('moduleContent');
        
        if (adminGrid) adminGrid.style.display = 'none';
        if (adminHeader) adminHeader.style.display = 'none';
        if (moduleContent) moduleContent.style.display = 'block';
        
        const titles = {
            registros: '📋 Registros del Sistema',
            consultas: '🔍 Consultas Avanzadas',
            gestion: '📊 Gestión Operativa',
            reportes: '📈 Reportes y Análisis',
            herramientas: '🛠️ Herramientas del Sistema'
        };
        
        if (moduleTitle) moduleTitle.innerHTML = titles[module] || module;
        
        let content = '';
        
        switch(module) {
            case 'registros':
                content = this.renderRegistrosModule();
                break;
            case 'consultas':
                content = this.renderConsultasModule();
                break;
            case 'gestion':
                content = this.renderGestionModule();
                break;
            case 'reportes':
                content = this.renderReportesModule();
                break;
            case 'herramientas':
                content = this.renderHerramientasModule();
                break;
            default:
                content = '<div class="admin-placeholder"><i class="fas fa-code"></i><p>Módulo en desarrollo</p></div>';
        }
        
        if (contentDiv) contentDiv.innerHTML = content;
        
        if (module === 'registros') {
    setTimeout(() => {
        this.initRegistrosTabs();
        this.initProductRegistro();
        this.initClientesRegistro();
        this.initProveedoresRegistro();
        this.initCategoriasRegistro();  // <-- Agregar esta línea
        this.initUsuariosRegistro();
    }, 150);
}
        
        this.bindModuleEvents(module);
    },
    
    // ==================== INICIALIZAR PESTAÑAS ====================
    initRegistrosTabs() {
        const tabs = document.querySelectorAll('.module-tab');
        const contents = document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            // Remover event listeners anteriores para evitar duplicados
            const newTab = tab.cloneNode(true);
            tab.parentNode.replaceChild(newTab, tab);
            
            newTab.addEventListener('click', () => {
                const tabName = newTab.dataset.tab;
                document.querySelectorAll('.module-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                newTab.classList.add('active');
                const activeContent = document.getElementById(`tab-${tabName}`);
                if (activeContent) activeContent.classList.add('active');
            });
        });
    },
    
    // ==================== MÓDULO REGISTROS ====================
    renderRegistrosModule() {
        const products = Inventory.getProducts();
        const users = JSON.parse(localStorage.getItem('pos_users')) || [
            { id: 1, name: 'Admin', email: 'admin@foodpos.com', role: 'Administrador', status: 'Activo' },
            { id: 2, name: 'Cajero1', email: 'cajero@foodpos.com', role: 'Cajero', status: 'Activo' }
        ];
        const suppliers = JSON.parse(localStorage.getItem('pos_suppliers')) || [
            { id: 1, name: 'Distribuidora Central', contact: 'Carlos López', phone: '555-0001', email: 'ventas@central.com' },
            { id: 2, name: 'Alimentos del Valle', contact: 'María García', phone: '555-0002', email: 'contacto@valle.com' }
        ];
        const categories = [...new Set(products.map(p => p.category))].filter(c => c);
        
        return `
            <div class="admin-module-inner">
                <div class="module-tabs">
                    <button class="module-tab active" data-tab="productos"><i class="fas fa-boxes"></i> Productos</button>
                    <button class="module-tab" data-tab="clientes"><i class="fas fa-users"></i> Clientes</button>
                    <button class="module-tab" data-tab="proveedores"><i class="fas fa-truck"></i> Proveedores</button>
                    <button class="module-tab" data-tab="categorias"><i class="fas fa-tags"></i> Categorías</button>
                    <button class="module-tab" data-tab="usuarios"><i class="fas fa-user-cog"></i> Usuarios</button>
                </div>
                
                <div id="tab-productos" class="tab-content active">
                    <div class="product-registro-container">
                        <div class="product-list-panel">
                            <div class="panel-header">
                                <h3><i class="fas fa-boxes"></i> Productos</h3>
                                <button class="btn-modern" id="newProductBtn" style="padding: 8px 16px;">
                                    <i class="fas fa-plus"></i> Nuevo
                                </button>
                            </div>
                            <div class="product-search">
                                <i class="fas fa-search"></i>
                                <input type="text" id="productSearchInput" placeholder="Buscar por nombre, código, categoría o proveedor">
                            </div>
                            <div class="product-list" id="productListContainer">
                                <div class="loading-products"><i class="fas fa-spinner fa-spin"></i> Cargando...</div>
                            </div>
                            <div class="product-list-footer">
                                <span><i class="fas fa-list"></i> Resultados: <strong id="productCount">0</strong></span>
                            </div>
                        </div>
                        
                        <div class="product-form-panel">
                            <div class="panel-header">
                                <h3><i class="fas fa-edit"></i> Registro de Productos</h3>
                                <button class="btn-outline-modern" id="closeProductPanelBtn"><i class="fas fa-times"></i> Cerrar</button>
                            </div>
                            <div class="product-form-scroll">
                                <form id="productForm" class="product-form">
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label><i class="fas fa-barcode"></i> Código de barra *</label>
                                            <input type="text" id="productBarcode" placeholder="Código único del producto">
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-tag"></i> Nombre *</label>
                                            <input type="text" id="productName" placeholder="Nombre del producto">
                                        </div>
                                    </div>
                                    
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label><i class="fas fa-folder"></i> Categoría</label>
                                            <select id="productCategory">
                                                <option value="">Seleccionar categoría</option>
                                                ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                                                <option value="Nueva">+ Crear nueva categoría</option>
                                            </select>
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-truck"></i> Proveedor</label>
                                            <select id="productSupplier">
                                                <option value="">Seleccionar proveedor</option>
                                                ${suppliers.map(sup => `<option value="${sup.name}">${sup.name}</option>`).join('')}
                                                <option value="Nuevo">+ Crear nuevo proveedor</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div class="form-row">
                                        <div class="form-group">
                                            <label><i class="fas fa-dollar-sign"></i> Costo</label>
                                            <input type="number" id="productCost" step="0.01" placeholder="Costo de compra">
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-tag"></i> Precio de venta *</label>
                                            <input type="number" id="productPrice" step="0.01" placeholder="Precio de venta">
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-cube"></i> Unidad</label>
                                            <select id="productUnit">
                                                <option value="unidad">Unidad</option><option value="kg">Kilogramo</option><option value="g">Gramo</option>
                                                <option value="l">Litro</option><option value="ml">Mililitro</option><option value="pieza">Pieza</option>
                                                <option value="docena">Docena</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div class="form-row">
                                        <div class="form-group checkbox-group">
                                            <label class="checkbox-label">
                                                <input type="checkbox" id="productInventariable">
                                                <span><i class="fas fa-cubes"></i> Inventariable</span>
                                            </label>
                                            <small>Desactivar para servicios o productos sin control de stock</small>
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-boxes"></i> Stock actual</label>
                                            <input type="number" id="productStock" step="0.01" placeholder="Cantidad en inventario">
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-exclamation-triangle"></i> Stock mínimo</label>
                                            <input type="number" id="productMinStock" step="1" placeholder="Alerta de stock bajo">
                                        </div>
                                    </div>
                                    
                                    <div class="form-group">
                                        <label><i class="fas fa-image"></i> URL/Ruta de imagen</label>
                                        <div class="image-input-group">
                                            <input type="text" id="productImageUrl" placeholder="https://ejemplo.com/imagen.jpg">
                                            <button type="button" class="btn-outline-modern" id="browseImageBtn"><i class="fas fa-folder-open"></i> Examinar...</button>
                                        </div>
                                        <div class="image-preview" id="imagePreviewContainer">
                                            <div class="image-preview-placeholder"><i class="fas fa-image"></i><span>Vista previa</span></div>
                                            <img id="imagePreview" style="display: none;" alt="Vista previa">
                                        </div>
                                        <small>Se actualiza con la URL/ruta ingresada</small>
                                    </div>
                                    
                                    <div class="form-row">
                                        <div class="form-group checkbox-group">
                                            <label class="checkbox-label">
                                                <input type="checkbox" id="productActive" checked>
                                                <span><i class="fas fa-check-circle"></i> Activo</span>
                                            </label>
                                            <small>Producto visible en el punto de venta</small>
                                        </div>
                                        <div class="form-group">
                                            <label><i class="fas fa-calendar-alt"></i> Fecha de creación</label>
                                            <input type="date" id="productCreationDate">
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <div class="form-actions">
                                <button class="btn-outline-modern" id="clearFormBtn"><i class="fas fa-eraser"></i> Limpiar</button>
                                <button class="btn-danger-modern" id="deleteProductBtn" style="display: none;"><i class="fas fa-trash-alt"></i> Eliminar</button>
                                <button class="btn-modern" id="saveProductBtn"><i class="fas fa-save"></i> Guardar</button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div id="tab-clientes" class="tab-content">
                    <div class="clientes-registro-container">
                        <div class="clientes-list-panel">
                            <div class="panel-header">
                                <h3><i class="fas fa-users"></i> Clientes</h3>
                                <button class="btn-modern" id="newClienteBtn" style="padding: 8px 16px;">
                                    <i class="fas fa-plus"></i> Nuevo
                                </button>
                            </div>
                            <div class="clientes-search">
                                <i class="fas fa-search"></i>
                                <input type="text" id="clienteSearchInput" placeholder="Buscar por nombre, teléfono o correo...">
                            </div>
                            <div class="clientes-list" id="clientesListContainer">
                                <div class="loading-products"><i class="fas fa-spinner fa-spin"></i> Cargando clientes...</div>
                            </div>
                            <div class="product-list-footer">
                                <span><i class="fas fa-list"></i> Resultados: <strong id="clientesCount">0</strong></span>
                            </div>
                        </div>
                        
                        <div class="clientes-form-panel">
                            <div class="panel-header">
                                <h3><i class="fas fa-user-edit"></i> Registro de Clientes</h3>
                                <button class="btn-outline-modern" id="closeClientesPanelBtn">
                                    <i class="fas fa-times"></i> Cerrar
                                </button>
                            </div>
                            <div class="clientes-form-scroll">
                                <form id="clientesForm" class="clientes-form">
                                    <div class="clientes-form-row">
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-user"></i> Nombre *</label>
                                            <input type="text" id="clienteNombre" placeholder="Nombre completo">
                                        </div>
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-phone"></i> Teléfono</label>
                                            <input type="text" id="clienteTelefono" placeholder="Teléfono de contacto">
                                        </div>
                                    </div>
                                    
                                    <div class="clientes-form-row">
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-envelope"></i> Correo</label>
                                            <input type="email" id="clienteCorreo" placeholder="correo@ejemplo.com">
                                        </div>
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-map-marker-alt"></i> Dirección</label>
                                            <input type="text" id="clienteDireccion" placeholder="Dirección completa">
                                        </div>
                                    </div>
                                    
                                    <div class="clientes-balance-row">
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-dollar-sign"></i> Límite de Crédito</label>
                                            <input type="number" id="clienteLimiteCredito" step="0.01" placeholder="0.00">
                                        </div>
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-chart-line"></i> Balance Pendiente</label>
                                            <input type="number" id="clienteBalancePendiente" step="0.01" placeholder="0.00" readonly style="background: var(--light);">
                                        </div>
                                        <div class="clientes-form-group">
                                            <label><i class="fas fa-toggle-on"></i> Estado</label>
                                            <select id="clienteEstado">
                                                <option value="Activo">Activo</option>
                                                <option value="Inactivo">Inactivo</option>
                                            </select>
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <div class="clientes-form-actions">
                                <button class="btn-outline-modern" id="clearClienteFormBtn">
                                    <i class="fas fa-eraser"></i> Limpiar
                                </button>
                                <button class="btn-danger-modern" id="deleteClienteBtn" style="display: none;">
                                    <i class="fas fa-trash-alt"></i> Eliminar
                                </button>
                                <button class="btn-modern" id="saveClienteBtn">
                                    <i class="fas fa-save"></i> Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div id="tab-proveedores" class="tab-content">
    <div class="proveedores-registro-container">
        <!-- Panel izquierdo: Lista de proveedores -->
        <div class="proveedores-list-panel">
            <div class="panel-header">
                <h3><i class="fas fa-truck"></i> Proveedores</h3>
                <button class="btn-modern" id="newProveedorBtn" style="padding: 8px 16px;">
                    <i class="fas fa-plus"></i> Nuevo
                </button>
            </div>
            
            <div class="proveedores-search">
                <i class="fas fa-search"></i>
                <input type="text" id="proveedorSearchInput" placeholder="Buscar por nombre, RNC, teléfono o correo...">
            </div>
            
            <div class="proveedores-list" id="proveedoresListContainer">
                <div class="loading-products"><i class="fas fa-spinner fa-spin"></i> Cargando proveedores...</div>
            </div>
            
            <div class="product-list-footer">
                <span><i class="fas fa-list"></i> Resultados: <strong id="proveedoresCount">0</strong></span>
            </div>
        </div>
        
        <!-- Panel derecho: Formulario de proveedor -->
        <div class="proveedores-form-panel">
            <div class="panel-header">
                <h3><i class="fas fa-edit"></i> Registro de Proveedores</h3>
                <button class="btn-outline-modern" id="closeProveedoresPanelBtn">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
            
            <div class="proveedores-form-scroll">
                <form id="proveedoresForm" class="proveedores-form">
                    <div class="proveedores-form-row">
                        <div class="proveedores-form-group">
                            <label><i class="fas fa-building"></i> Nombre *</label>
                            <input type="text" id="proveedorNombre" placeholder="Nombre del proveedor">
                        </div>
                        <div class="proveedores-form-group">
                            <label><i class="fas fa-id-card"></i> RNC</label>
                            <input type="text" id="proveedorRnc" placeholder="RNC o identificación fiscal">
                        </div>
                    </div>
                    
                    <div class="proveedores-form-row">
                        <div class="proveedores-form-group">
                            <label><i class="fas fa-phone"></i> Teléfono</label>
                            <input type="text" id="proveedorTelefono" placeholder="Teléfono de contacto">
                        </div>
                        <div class="proveedores-form-group">
                            <label><i class="fas fa-envelope"></i> Correo</label>
                            <input type="email" id="proveedorCorreo" placeholder="correo@proveedor.com">
                        </div>
                    </div>
                    
                    <div class="proveedores-form-group">
                        <label><i class="fas fa-map-marker-alt"></i> Dirección</label>
                        <input type="text" id="proveedorDireccion" placeholder="Dirección completa">
                    </div>
                    
                    <div class="proveedores-form-row">
                        <div class="proveedores-form-group">
                            <label><i class="fas fa-toggle-on"></i> Estado</label>
                            <select id="proveedorEstado">
                                <option value="Activo">Activo</option>
                                <option value="Inactivo">Inactivo</option>
                            </select>
                        </div>
                    </div>
                </form>
            </div>
            
            <div class="proveedores-form-actions">
                <button class="btn-outline-modern" id="clearProveedorFormBtn">
                    <i class="fas fa-eraser"></i> Limpiar
                </button>
                <button class="btn-danger-modern" id="deleteProveedorBtn" style="display: none;">
                    <i class="fas fa-trash-alt"></i> Eliminar
                </button>
                <button class="btn-modern" id="saveProveedorBtn">
                    <i class="fas fa-save"></i> Guardar
                </button>
            </div>
        </div>
    </div>
</div>
                
               <div id="tab-categorias" class="tab-content">
    <div class="categorias-registro-container">
        <!-- Panel izquierdo: Lista de categorías -->
        <div class="categorias-list-panel">
            <div class="panel-header">
                <h3><i class="fas fa-tags"></i> Categorías</h3>
                <button class="btn-modern" id="newCategoriaBtn" style="padding: 8px 16px;">
                    <i class="fas fa-plus"></i> Nuevo
                </button>
            </div>
            
            <div class="categorias-search">
                <i class="fas fa-search"></i>
                <input type="text" id="categoriaSearchInput" placeholder="Buscar por nombre o ID...">
            </div>
            
            <div class="categorias-list" id="categoriasListContainer">
                <div class="loading-products"><i class="fas fa-spinner fa-spin"></i> Cargando categorías...</div>
            </div>
            
            <div class="product-list-footer">
                <span><i class="fas fa-list"></i> Resultados: <strong id="categoriasCount">0</strong></span>
            </div>
        </div>
        
        <!-- Panel derecho: Formulario de categoría -->
        <div class="categorias-form-panel">
            <div class="panel-header">
                <h3><i class="fas fa-edit"></i> Registro de Categorías</h3>
                <button class="btn-outline-modern" id="closeCategoriasPanelBtn">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
            
            <div class="categorias-form-scroll">
                <form id="categoriasForm" class="categorias-form">
                    <div class="categorias-form-group">
                        <label><i class="fas fa-tag"></i> Nombre *</label>
                        <input type="text" id="categoriaNombre" placeholder="Nombre de la categoría">
                    </div>
                    
                    <div class="categorias-form-group">
                        <label><i class="fas fa-toggle-on"></i> Estado</label>
                        <select id="categoriaEstado">
                            <option value="Activo">Activo</option>
                            <option value="Inactivo">Inactivo</option>
                        </select>
                    </div>
                </form>
            </div>
            
            <div class="categorias-form-actions">
                <button class="btn-outline-modern" id="clearCategoriaFormBtn">
                    <i class="fas fa-eraser"></i> Limpiar
                </button>
                <button class="btn-danger-modern" id="deleteCategoriaBtn" style="display: none;">
                    <i class="fas fa-trash-alt"></i> Eliminar
                </button>
                <button class="btn-modern" id="saveCategoriaBtn">
                    <i class="fas fa-save"></i> Guardar
                </button>
            </div>
        </div>
    </div>
</div>
                
                <div id="tab-usuarios" class="tab-content">
    <div class="usuarios-registro-container">
        <!-- Panel izquierdo: Lista de usuarios -->
        <div class="usuarios-list-panel">
            <div class="panel-header">
                <h3><i class="fas fa-users"></i> Usuarios</h3>
                <button class="btn-modern" id="newUsuarioBtn" style="padding: 8px 16px;" onclick="App.clearUsuarioForm()">
                    <i class="fas fa-plus"></i> Nuevo
                </button>
            </div>
            
            <div class="usuarios-search">
                <i class="fas fa-search"></i>
                <input type="text" id="usuarioSearchInput" placeholder="Buscar por nombre, usuario o correo...">
            </div>
            
            <div class="usuarios-list" id="usuariosListContainer">
                <div class="loading-products"><i class="fas fa-spinner fa-spin"></i> Cargando usuarios...</div>
            </div>
            
            <div class="usuarios-refresh-btn">
                <button class="btn-outline-modern" id="refreshUsuariosBtn" style="padding: 6px 12px; font-size: 0.75rem;">
                    <i class="fas fa-sync-alt"></i> Refrescar
                </button>
            </div>
            
            <div class="product-list-footer">
                <span><i class="fas fa-list"></i> Resultados: <strong id="usuariosCount">0</strong></span>
            </div>
        </div>
        
        <!-- Panel derecho: Formulario de usuario -->
        <div class="usuarios-form-panel">
            <div class="panel-header">
                <h3><i class="fas fa-user-edit"></i> Registro de Usuarios</h3>
                <button class="btn-outline-modern" id="closeUsuariosPanelBtn">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
            
            <div class="usuarios-form-scroll">
                <form id="usuariosForm" class="usuarios-form">
                    <div class="usuarios-form-group">
                        <label><i class="fas fa-user"></i> Nombre completo</label>
                        <input type="text" id="usuarioNombreCompleto" placeholder="Nombre completo del usuario">
                    </div>
                    
                    <div class="usuarios-form-row">
                        <div class="usuarios-form-group">
                            <label><i class="fas fa-sign-in-alt"></i> Usuario/Login</label>
                            <input type="text" id="usuarioUsername" placeholder="Nombre de usuario para login">
                        </div>
                        <div class="usuarios-form-group">
                            <label><i class="fas fa-tag"></i> Rol</label>
                            <select id="usuarioRol">
                                <option value="Admin">Admin</option>
                                <option value="Cajero">Cajero</option>
                                <option value="Supervisor">Supervisor</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="usuarios-form-group">
                        <label><i class="fas fa-envelope"></i> Correo electrónico (opcional)</label>
                        <input type="email" id="usuarioEmail" placeholder="correo@ejemplo.com">
                    </div>
                    
                    <div class="usuarios-form-row">
                        <div class="usuarios-form-group">
                            <label><i class="fas fa-lock"></i> Contraseña</label>
                            <input type="password" id="usuarioPassword" placeholder="••••••••">
                            <small>Mínimo 4 caracteres. Dejar en blanco para mantener la actual</small>
                        </div>
                        <div class="usuarios-form-group">
                            <label><i class="fas fa-check-circle"></i> Confirmar contraseña</label>
                            <input type="password" id="usuarioConfirmPassword" placeholder="••••••••">
                        </div>
                    </div>
                    
                    <div class="usuarios-form-group usuarios-checkbox-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="usuarioActivo" checked>
                            <span><i class="fas fa-check-circle"></i> Usuario activo</span>
                        </label>
                    </div>
                </form>
            </div>
            
            <div class="usuarios-form-actions">
                <button class="btn-outline-modern" id="clearUsuarioFormBtn">
                    <i class="fas fa-eraser"></i> Limpiar
                </button>
                <button class="btn-danger-modern" id="deleteUsuarioBtn" style="display: none;">
                    <i class="fas fa-trash-alt"></i> Eliminar
                </button>
                <button class="btn-modern" id="saveUsuarioBtn">
                    <i class="fas fa-save"></i> Guardar
                </button>
            </div>
        </div>
    </div>
</div>
            </div>
            
            <div id="adminModal" class="admin-modal" style="display: none;">
                <div class="admin-modal-content">
                    <div class="admin-modal-header"><h3 id="modalTitle">Nuevo Registro</h3><button class="modal-close">&times;</button></div>
                    <div class="admin-modal-body" id="modalBody"></div>
                    <div class="admin-modal-footer"><button class="btn-outline-modern" id="modalCancelBtn">Cancelar</button><button class="btn-modern" id="modalSaveBtn">Guardar</button></div>
                </div>
            </div>
        `;
    },
    
    // ==================== MÉTODOS DEL REGISTRO DE PRODUCTOS ====================
    initProductRegistro() {
        const products = Inventory.getProducts();
        let currentSelectedId = null;
        let searchTerm = '';
        
        const updateProductList = () => {
            const listContainer = document.getElementById('productListContainer');
            const countSpan = document.getElementById('productCount');
            if (!listContainer) return;
            
            let filtered = products.filter(p => 
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.supplier && p.supplier.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            
            if (countSpan) countSpan.textContent = filtered.length;
            
            if (filtered.length === 0) {
                listContainer.innerHTML = `<div class="empty-products-list"><i class="fas fa-box-open"></i><p>No se encontraron productos</p><span>Haz clic en "Nuevo" para crear un producto</span></div>`;
                return;
            }
            
            listContainer.innerHTML = filtered.map(product => `
                <div class="product-list-item ${currentSelectedId === product.id ? 'active' : ''}" data-product-id="${product.id}">
                    <div class="product-list-icon"><i class="fas ${product.icon || 'fa-box'}"></i></div>
                    <div class="product-list-info">
                        <div class="product-list-name">${this.escapeHtml(product.name)}</div>
                        <div class="product-list-code">${product.id}</div>
                    </div>
                    <div class="product-list-price">${Utils.formatMoney(product.price)}</div>
                    <div class="product-list-stock ${product.stock <= (product.minStock || 5) ? 'stock-warning' : ''}">Stock: ${product.stock}</div>
                </div>
            `).join('');
            
            document.querySelectorAll('.product-list-item').forEach(item => {
                item.addEventListener('click', () => {
                    const productId = item.dataset.productId;
                    const product = products.find(p => p.id === productId);
                    if (product) {
                        currentSelectedId = product.id;
                        this.populateProductForm(product);
                        updateProductList();
                    }
                });
            });
        };
        
        this.populateProductForm = (product) => {
            document.getElementById('productBarcode').value = product.id || '';
            document.getElementById('productName').value = product.name || '';
            document.getElementById('productCategory').value = product.category || '';
            document.getElementById('productSupplier').value = product.supplier || '';
            document.getElementById('productCost').value = product.cost || '';
            document.getElementById('productPrice').value = product.price || '';
            document.getElementById('productUnit').value = product.unit || 'unidad';
            document.getElementById('productInventariable').checked = product.inventariable !== false;
            document.getElementById('productStock').value = product.stock || 0;
            document.getElementById('productMinStock').value = product.minStock || 5;
            document.getElementById('productImageUrl').value = product.imageUrl || '';
            document.getElementById('productActive').checked = product.active !== false;
            document.getElementById('productCreationDate').value = product.creationDate || new Date().toISOString().split('T')[0];
            
            const deleteBtn = document.getElementById('deleteProductBtn');
            if (deleteBtn) deleteBtn.style.display = 'flex';
            
            const previewImg = document.getElementById('imagePreview');
            const placeholder = document.querySelector('.image-preview-placeholder');
            if (product.imageUrl) {
                previewImg.src = product.imageUrl;
                previewImg.style.display = 'block';
                if (placeholder) placeholder.style.display = 'none';
            } else {
                previewImg.style.display = 'none';
                if (placeholder) placeholder.style.display = 'flex';
            }
        };
        
        this.clearProductForm = () => {
            currentSelectedId = null;
            document.getElementById('productBarcode').value = '';
            document.getElementById('productName').value = '';
            document.getElementById('productCategory').value = '';
            document.getElementById('productSupplier').value = '';
            document.getElementById('productCost').value = '';
            document.getElementById('productPrice').value = '';
            document.getElementById('productUnit').value = 'unidad';
            document.getElementById('productInventariable').checked = true;
            document.getElementById('productStock').value = 0;
            document.getElementById('productMinStock').value = 5;
            document.getElementById('productImageUrl').value = '';
            document.getElementById('productActive').checked = true;
            document.getElementById('productCreationDate').value = new Date().toISOString().split('T')[0];
            
            const previewImg = document.getElementById('imagePreview');
            const placeholder = document.querySelector('.image-preview-placeholder');
            previewImg.style.display = 'none';
            if (placeholder) placeholder.style.display = 'flex';
            
            const deleteBtn = document.getElementById('deleteProductBtn');
            if (deleteBtn) deleteBtn.style.display = 'none';
            
            updateProductList();
        };
        
        this.saveProduct = () => {
            const barcode = document.getElementById('productBarcode').value.trim();
            const name = document.getElementById('productName').value.trim();
            const category = document.getElementById('productCategory').value;
            const supplier = document.getElementById('productSupplier').value;
            const cost = parseFloat(document.getElementById('productCost').value) || 0;
            const price = parseFloat(document.getElementById('productPrice').value) || 0;
            const unit = document.getElementById('productUnit').value;
            const inventariable = document.getElementById('productInventariable').checked;
            const stock = parseFloat(document.getElementById('productStock').value) || 0;
            const minStock = parseInt(document.getElementById('productMinStock').value) || 5;
            const imageUrl = document.getElementById('productImageUrl').value.trim();
            const active = document.getElementById('productActive').checked;
            const creationDate = document.getElementById('productCreationDate').value;
            
            if (!barcode || !name) {
                Utils.showToast('El código de barra y nombre son requeridos', 'error');
                return;
            }
            if (price <= 0) {
                Utils.showToast('El precio de venta debe ser mayor a 0', 'error');
                return;
            }
            
            const allProducts = Inventory.getProducts();
            
            if (currentSelectedId) {
                const index = allProducts.findIndex(p => p.id === currentSelectedId);
                if (index !== -1) {
                    allProducts[index] = { ...allProducts[index], id: barcode, name, category: category !== 'Nueva' ? category : allProducts[index].category, supplier: supplier !== 'Nuevo' ? supplier : allProducts[index].supplier, cost, price, unit, inventariable, stock, minStock, imageUrl, active, creationDate };
                    Utils.showToast('Producto actualizado', 'success');
                }
            } else {
                if (allProducts.find(p => p.id === barcode)) {
                    Utils.showToast('El código de barra ya existe', 'error');
                    return;
                }
                allProducts.push({ id: barcode, name, category: category !== 'Nueva' ? category : 'General', supplier: supplier !== 'Nuevo' ? supplier : '', cost, price, unit, inventariable, stock, minStock, imageUrl, active, creationDate, icon: 'fa-box' });
                Utils.showToast('Producto creado', 'success');
            }
            
            Inventory.saveToStorage();
            this.clearProductForm();
            updateProductList();
        };
        
        this.deleteProduct = () => {
            if (!currentSelectedId) return;
            if (confirm('¿Estás seguro de eliminar este producto?')) {
                const allProducts = Inventory.getProducts();
                const index = allProducts.findIndex(p => p.id === currentSelectedId);
                if (index !== -1) {
                    allProducts.splice(index, 1);
                    Inventory.saveToStorage();
                    Utils.showToast('Producto eliminado', 'success');
                    this.clearProductForm();
                    updateProductList();
                }
            }
        };
        
        const searchInput = document.getElementById('productSearchInput');
        if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; updateProductList(); });
        
        const newBtn = document.getElementById('newProductBtn');
        if (newBtn) newBtn.addEventListener('click', () => this.clearProductForm());
        
        const clearBtn = document.getElementById('clearFormBtn');
        if (clearBtn) clearBtn.addEventListener('click', () => this.clearProductForm());
        
        const saveBtn = document.getElementById('saveProductBtn');
        if (saveBtn) saveBtn.addEventListener('click', () => this.saveProduct());
        
        const deleteBtn = document.getElementById('deleteProductBtn');
        if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteProduct());
        
        const closeBtn = document.getElementById('closeProductPanelBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('admin'));
        
        const browseBtn = document.getElementById('browseImageBtn');
        if (browseBtn) {
            browseBtn.addEventListener('click', () => {
                const url = prompt('Ingresa la URL de la imagen:', document.getElementById('productImageUrl').value);
                if (url) {
                    document.getElementById('productImageUrl').value = url;
                    const previewImg = document.getElementById('imagePreview');
                    const placeholder = document.querySelector('.image-preview-placeholder');
                    previewImg.src = url;
                    previewImg.style.display = 'block';
                    if (placeholder) placeholder.style.display = 'none';
                }
            });
        }
        
        const imageUrlInput = document.getElementById('productImageUrl');
        if (imageUrlInput) {
            imageUrlInput.addEventListener('input', (e) => {
                const url = e.target.value;
                const previewImg = document.getElementById('imagePreview');
                const placeholder = document.querySelector('.image-preview-placeholder');
                if (url) {
                    previewImg.src = url;
                    previewImg.style.display = 'block';
                    if (placeholder) placeholder.style.display = 'none';
                } else {
                    previewImg.style.display = 'none';
                    if (placeholder) placeholder.style.display = 'flex';
                }
            });
        }
        
        const categorySelect = document.getElementById('productCategory');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                if (e.target.value === 'Nueva') {
                    const newCat = prompt('Ingresa el nombre de la nueva categoría:');
                    if (newCat) {
                        const option = document.createElement('option');
                        option.value = newCat;
                        option.textContent = newCat;
                        categorySelect.insertBefore(option, categorySelect.querySelector('option[value="Nueva"]'));
                        categorySelect.value = newCat;
                    } else {
                        categorySelect.value = '';
                    }
                }
            });
        }
        
        const supplierSelect = document.getElementById('productSupplier');
        if (supplierSelect) {
            supplierSelect.addEventListener('change', (e) => {
                if (e.target.value === 'Nuevo') {
                    const newSup = prompt('Ingresa el nombre del nuevo proveedor:');
                    if (newSup) {
                        let suppliersList = JSON.parse(localStorage.getItem('pos_suppliers')) || [];
                        const newId = suppliersList.length > 0 ? Math.max(...suppliersList.map(s => s.id)) + 1 : 1;
                        suppliersList.push({ id: newId, name: newSup, contact: '' });
                        localStorage.setItem('pos_suppliers', JSON.stringify(suppliersList));
                        const option = document.createElement('option');
                        option.value = newSup;
                        option.textContent = newSup;
                        supplierSelect.insertBefore(option, supplierSelect.querySelector('option[value="Nuevo"]'));
                        supplierSelect.value = newSup;
                    } else {
                        supplierSelect.value = '';
                    }
                }
            });
        }
        
        updateProductList();
        if (products.length > 0 && !currentSelectedId) {
            currentSelectedId = products[0].id;
            this.populateProductForm(products[0]);
            updateProductList();
        }
    },
    
// ==================== MÉTODOS DEL REGISTRO DE USUARIOS ====================
initUsuariosRegistro() {
    let usuarios = JSON.parse(localStorage.getItem('pos_usuarios')) || [
        { id: 1, nombreCompleto: 'Administrador', username: 'admin', email: 'admin@foodpos.com', rol: 'Admin', activo: true, password: 'admin123' },
        { id: 2, nombreCompleto: 'Cajero Principal', username: 'cajero1', email: 'cajero@foodpos.com', rol: 'Cajero', activo: true, password: 'cajero123' },
        { id: 3, nombreCompleto: 'Supervisor General', username: 'supervisor1', email: 'supervisor@foodpos.com', rol: 'Supervisor', activo: true, password: 'super123' }
    ];
    
    let currentSelectedId = null;
    let searchTerm = '';
    
    const saveUsuariosToStorage = () => {
        localStorage.setItem('pos_usuarios', JSON.stringify(usuarios));
    };
    
    const updateUsuariosList = () => {
        const listContainer = document.getElementById('usuariosListContainer');
        const countSpan = document.getElementById('usuariosCount');
        if (!listContainer) return;
        
        let filtered = usuarios.filter(u => 
            u.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        
        if (countSpan) countSpan.textContent = filtered.length;
        
        if (filtered.length === 0) {
            listContainer.innerHTML = `<div class="empty-products-list"><i class="fas fa-users"></i><p>No se encontraron usuarios</p><span>Haz clic en "Nuevo" para crear un usuario</span></div>`;
            return;
        }
        
        listContainer.innerHTML = filtered.map(usuario => `
            <div class="usuario-list-item ${currentSelectedId === usuario.id ? 'active' : ''}" data-usuario-id="${usuario.id}">
                <div class="usuario-list-icon"><i class="fas fa-user-circle"></i></div>
                <div class="usuario-list-info">
                    <div class="usuario-list-name">${this.escapeHtml(usuario.nombreCompleto)}</div>
                    <div class="usuario-list-username">@${usuario.username}</div>
                </div>
                <div class="usuario-list-role ${usuario.rol === 'Admin' ? 'admin' : usuario.rol === 'Cajero' ? 'cajero' : 'supervisor'}">
                    ${usuario.rol}
                </div>
                <div class="usuario-list-status ${usuario.activo ? 'active' : 'inactive'}">
                    ${usuario.activo ? 'Activo' : 'Inactivo'}
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.usuario-list-item').forEach(item => {
            item.addEventListener('click', () => {
                const usuarioId = parseInt(item.dataset.usuarioId);
                const usuario = usuarios.find(u => u.id === usuarioId);
                if (usuario) {
                    currentSelectedId = usuario.id;
                    this.populateUsuarioForm(usuario);
                    updateUsuariosList();
                }
            });
        });
    };
    
    this.populateUsuarioForm = (usuario) => {
        document.getElementById('usuarioNombreCompleto').value = usuario.nombreCompleto || '';
        document.getElementById('usuarioUsername').value = usuario.username || '';
        document.getElementById('usuarioEmail').value = usuario.email || '';
        document.getElementById('usuarioRol').value = usuario.rol || 'Cajero';
        document.getElementById('usuarioPassword').value = '';
        document.getElementById('usuarioConfirmPassword').value = '';
        document.getElementById('usuarioActivo').checked = usuario.activo === true;
        
        const deleteBtn = document.getElementById('deleteUsuarioBtn');
        if (deleteBtn) deleteBtn.style.display = 'flex';
    };
    
    this.clearUsuarioForm = () => {
        currentSelectedId = null;
        document.getElementById('usuarioNombreCompleto').value = '';
        document.getElementById('usuarioUsername').value = '';
        document.getElementById('usuarioEmail').value = '';
        document.getElementById('usuarioRol').value = 'Cajero';
        document.getElementById('usuarioPassword').value = '';
        document.getElementById('usuarioConfirmPassword').value = '';
        document.getElementById('usuarioActivo').checked = true;
        
        const deleteBtn = document.getElementById('deleteUsuarioBtn');
        if (deleteBtn) deleteBtn.style.display = 'none';
        
        updateUsuariosList();
    };
    
    this.refreshUsuariosList = () => {
        updateUsuariosList();
        Utils.showToast('Lista de usuarios actualizada', 'success');
    };
    
    this.saveUsuario = () => {
        const nombreCompleto = document.getElementById('usuarioNombreCompleto').value.trim();
        const username = document.getElementById('usuarioUsername').value.trim();
        const email = document.getElementById('usuarioEmail').value.trim();
        const rol = document.getElementById('usuarioRol').value;
        const password = document.getElementById('usuarioPassword').value;
        const confirmPassword = document.getElementById('usuarioConfirmPassword').value;
        const activo = document.getElementById('usuarioActivo').checked;
        
        if (!nombreCompleto) {
            Utils.showToast('El nombre completo es requerido', 'error');
            return;
        }
        
        if (!username) {
            Utils.showToast('El nombre de usuario es requerido', 'error');
            return;
        }
        
        // Verificar username único
        const usernameExists = usuarios.find(u => u.username.toLowerCase() === username.toLowerCase() && u.id !== currentSelectedId);
        if (usernameExists) {
            Utils.showToast('El nombre de usuario ya existe', 'error');
            return;
        }
        
        if (currentSelectedId) {
            // Editar usuario existente
            const index = usuarios.findIndex(u => u.id === currentSelectedId);
            if (index !== -1) {
                const updatedUser = {
                    ...usuarios[index],
                    nombreCompleto: nombreCompleto,
                    username: username,
                    email: email,
                    rol: rol,
                    activo: activo
                };
                
                // Solo actualizar contraseña si se ingresó una nueva
                if (password) {
                    if (password !== confirmPassword) {
                        Utils.showToast('Las contraseñas no coinciden', 'error');
                        return;
                    }
                    if (password.length < 4) {
                        Utils.showToast('La contraseña debe tener al menos 4 caracteres', 'error');
                        return;
                    }
                    updatedUser.password = password;
                }
                
                usuarios[index] = updatedUser;
                Utils.showToast('Usuario actualizado', 'success');
            }
        } else {
            // Crear nuevo usuario
            if (!password) {
                Utils.showToast('La contraseña es requerida para un nuevo usuario', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                Utils.showToast('Las contraseñas no coinciden', 'error');
                return;
            }
            
            if (password.length < 4) {
                Utils.showToast('La contraseña debe tener al menos 4 caracteres', 'error');
                return;
            }
            
            const newId = usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
            usuarios.push({
                id: newId,
                nombreCompleto: nombreCompleto,
                username: username,
                email: email,
                rol: rol,
                activo: activo,
                password: password
            });
            Utils.showToast('Usuario creado', 'success');
        }
        
        saveUsuariosToStorage();
        this.clearUsuarioForm();
        updateUsuariosList();
    };
    
    this.deleteUsuario = () => {
        if (!currentSelectedId) return;
        
        const usuario = usuarios.find(u => u.id === currentSelectedId);
        if (usuario && usuario.username === 'admin') {
            Utils.showToast('No se puede eliminar el usuario administrador principal', 'error');
            return;
        }
        
        if (confirm(`¿Estás seguro de eliminar al usuario "${usuario.nombreCompleto}"?`)) {
            usuarios = usuarios.filter(u => u.id !== currentSelectedId);
            saveUsuariosToStorage();
            Utils.showToast('Usuario eliminado', 'success');
            this.clearUsuarioForm();
            updateUsuariosList();
        }
    };
    
    // Eventos
    const searchInput = document.getElementById('usuarioSearchInput');
    if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; updateUsuariosList(); });
    
    const refreshBtn = document.getElementById('refreshUsuariosBtn');
    if (refreshBtn) refreshBtn.addEventListener('click', () => this.refreshUsuariosList());
    
    const clearBtn = document.getElementById('clearUsuarioFormBtn');
    if (clearBtn) clearBtn.addEventListener('click', () => this.clearUsuarioForm());
    
    const saveBtn = document.getElementById('saveUsuarioBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => this.saveUsuario());
    
    const deleteBtn = document.getElementById('deleteUsuarioBtn');
    if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteUsuario());
    
    const closeBtn = document.getElementById('closeUsuariosPanelBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('admin'));
    
    updateUsuariosList();
    if (usuarios.length > 0 && !currentSelectedId) {
        currentSelectedId = usuarios[0].id;
        this.populateUsuarioForm(usuarios[0]);
        updateUsuariosList();
    }
},

    // ==================== MÉTODOS DEL REGISTRO DE CATEGORÍAS ====================
initCategoriasRegistro() {
    let categorias = JSON.parse(localStorage.getItem('pos_categorias')) || [
        { id: 1, nombre: 'Bebidas', estado: 'Activo' },
        { id: 2, nombre: 'Comidas', estado: 'Activo' },
        { id: 3, nombre: 'General', estado: 'Activo' }
    ];
    
    let currentSelectedId = null;
    let searchTerm = '';
    
    const saveCategoriasToStorage = () => {
        localStorage.setItem('pos_categorias', JSON.stringify(categorias));
        // También actualizar las categorías en los productos
        const products = Inventory.getProducts();
        const existingCategories = categorias.map(c => c.nombre);
        products.forEach(p => {
            if (p.category && !existingCategories.includes(p.category) && p.category !== 'General') {
                p.category = 'General';
            }
        });
        Inventory.saveToStorage();
    };
    
    const updateCategoriasList = () => {
        const listContainer = document.getElementById('categoriasListContainer');
        const countSpan = document.getElementById('categoriasCount');
        if (!listContainer) return;
        
        let filtered = categorias.filter(c => 
            c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.id.toString().includes(searchTerm)
        );
        
        if (countSpan) countSpan.textContent = filtered.length;
        
        if (filtered.length === 0) {
            listContainer.innerHTML = `<div class="empty-products-list"><i class="fas fa-tags"></i><p>No se encontraron categorías</p><span>Haz clic en "Nuevo" para crear una categoría</span></div>`;
            return;
        }
        
        listContainer.innerHTML = filtered.map(categoria => `
            <div class="categoria-list-item ${currentSelectedId === categoria.id ? 'active' : ''}" data-categoria-id="${categoria.id}">
                <div class="categoria-list-icon"><i class="fas fa-tag"></i></div>
                <div class="categoria-list-info">
                    <div class="categoria-list-name">${this.escapeHtml(categoria.nombre)}</div>
                    <div class="categoria-list-id">ID: ${categoria.id}</div>
                </div>
                <div class="categoria-list-status ${categoria.estado === 'Activo' ? 'active' : 'inactive'}">
                    ${categoria.estado}
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.categoria-list-item').forEach(item => {
            item.addEventListener('click', () => {
                const categoriaId = parseInt(item.dataset.categoriaId);
                const categoria = categorias.find(c => c.id === categoriaId);
                if (categoria) {
                    currentSelectedId = categoria.id;
                    this.populateCategoriaForm(categoria);
                    updateCategoriasList();
                }
            });
        });
    };
    
    this.populateCategoriaForm = (categoria) => {
        document.getElementById('categoriaNombre').value = categoria.nombre || '';
        document.getElementById('categoriaEstado').value = categoria.estado || 'Activo';
        
        const deleteBtn = document.getElementById('deleteCategoriaBtn');
        if (deleteBtn) deleteBtn.style.display = 'flex';
    };
    
    this.clearCategoriaForm = () => {
        currentSelectedId = null;
        document.getElementById('categoriaNombre').value = '';
        document.getElementById('categoriaEstado').value = 'Activo';
        
        const deleteBtn = document.getElementById('deleteCategoriaBtn');
        if (deleteBtn) deleteBtn.style.display = 'none';
        
        updateCategoriasList();
    };
    
    this.saveCategoria = () => {
        const nombre = document.getElementById('categoriaNombre').value.trim();
        const estado = document.getElementById('categoriaEstado').value;
        
        if (!nombre) {
            Utils.showToast('El nombre de la categoría es requerido', 'error');
            return;
        }
        
        // Verificar si ya existe una categoría con el mismo nombre
        const existing = categorias.find(c => c.nombre.toLowerCase() === nombre.toLowerCase() && c.id !== currentSelectedId);
        if (existing) {
            Utils.showToast('Ya existe una categoría con ese nombre', 'error');
            return;
        }
        
        if (currentSelectedId) {
            const index = categorias.findIndex(c => c.id === currentSelectedId);
            if (index !== -1) {
                const oldNombre = categorias[index].nombre;
                categorias[index] = {
                    ...categorias[index],
                    nombre: nombre,
                    estado: estado
                };
                // Actualizar productos que tenían la categoría antigua
                const products = Inventory.getProducts();
                products.forEach(p => {
                    if (p.category === oldNombre) p.category = nombre;
                });
                Inventory.saveToStorage();
                Utils.showToast('Categoría actualizada', 'success');
            }
        } else {
            const newId = categorias.length > 0 ? Math.max(...categorias.map(c => c.id)) + 1 : 1;
            categorias.push({
                id: newId,
                nombre: nombre,
                estado: estado
            });
            Utils.showToast('Categoría creada', 'success');
        }
        
        saveCategoriasToStorage();
        this.clearCategoriaForm();
        updateCategoriasList();
    };
    
    this.deleteCategoria = () => {
        if (!currentSelectedId) return;
        
        const categoria = categorias.find(c => c.id === currentSelectedId);
        if (categoria && categoria.nombre === 'General') {
            Utils.showToast('No se puede eliminar la categoría General', 'error');
            return;
        }
        
        if (confirm('¿Estás seguro de eliminar esta categoría? Los productos se moverán a "General"')) {
            // Mover productos a categoría General
            const products = Inventory.getProducts();
            products.forEach(p => {
                if (p.category === categoria.nombre) p.category = 'General';
            });
            Inventory.saveToStorage();
            
            // Eliminar categoría
            categorias = categorias.filter(c => c.id !== currentSelectedId);
            saveCategoriasToStorage();
            Utils.showToast('Categoría eliminada', 'success');
            this.clearCategoriaForm();
            updateCategoriasList();
        }
    };
    
    // Eventos
    const searchInput = document.getElementById('categoriaSearchInput');
    if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; updateCategoriasList(); });
    
    const newBtn = document.getElementById('newCategoriaBtn');
    if (newBtn) newBtn.addEventListener('click', () => this.clearCategoriaForm());
    
    const clearBtn = document.getElementById('clearCategoriaFormBtn');
    if (clearBtn) clearBtn.addEventListener('click', () => this.clearCategoriaForm());
    
    const saveBtn = document.getElementById('saveCategoriaBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => this.saveCategoria());
    
    const deleteBtn = document.getElementById('deleteCategoriaBtn');
    if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteCategoria());
    
    const closeBtn = document.getElementById('closeCategoriasPanelBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('admin'));
    
    updateCategoriasList();
    if (categorias.length > 0 && !currentSelectedId) {
        currentSelectedId = categorias[0].id;
        this.populateCategoriaForm(categorias[0]);
        updateCategoriasList();
    }
},
    // ==================== MÉTODOS DEL REGISTRO DE CLIENTES ====================
    initClientesRegistro() {
        let clientes = JSON.parse(localStorage.getItem('pos_clientes')) || [
            { id: 1, nombre: 'Cliente Genérico', telefono: '555-1234', correo: 'cliente@email.com', direccion: 'Centro', limiteCredito: 5000, balancePendiente: 0, estado: 'Activo' },
            { id: 2, nombre: 'Juan Pérez', telefono: '555-5678', correo: 'juan@email.com', direccion: 'Norte', limiteCredito: 10000, balancePendiente: 1500, estado: 'Activo' },
            { id: 3, nombre: 'María García', telefono: '555-9012', correo: 'maria@email.com', direccion: 'Sur', limiteCredito: 3000, balancePendiente: 0, estado: 'Activo' }
        ];
        
        let currentSelectedId = null;
        let searchTerm = '';
        
        const saveClientesToStorage = () => {
            localStorage.setItem('pos_clientes', JSON.stringify(clientes));
        };
        
        const updateClientesList = () => {
            const listContainer = document.getElementById('clientesListContainer');
            const countSpan = document.getElementById('clientesCount');
            if (!listContainer) return;
            
            let filtered = clientes.filter(c => 
                c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (c.telefono && c.telefono.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (c.correo && c.correo.toLowerCase().includes(searchTerm.toLowerCase()))
            );
            
            if (countSpan) countSpan.textContent = filtered.length;
            
            if (filtered.length === 0) {
                listContainer.innerHTML = `<div class="empty-products-list"><i class="fas fa-users-slash"></i><p>No se encontraron clientes</p><span>Haz clic en "Nuevo" para crear un cliente</span></div>`;
                return;
            }
            
            listContainer.innerHTML = filtered.map(cliente => `
                <div class="cliente-list-item ${currentSelectedId === cliente.id ? 'active' : ''}" data-cliente-id="${cliente.id}">
                    <div class="cliente-list-icon"><i class="fas fa-user-circle"></i></div>
                    <div class="cliente-list-info">
                        <div class="cliente-list-name">${this.escapeHtml(cliente.nombre)}</div>
                        <div class="cliente-list-phone">${cliente.telefono || 'Sin teléfono'}</div>
                    </div>
                    <div class="cliente-list-status ${cliente.estado === 'Activo' ? 'active' : 'inactive'}">
                        ${cliente.estado}
                    </div>
                </div>
            `).join('');
            
            document.querySelectorAll('.cliente-list-item').forEach(item => {
                item.addEventListener('click', () => {
                    const clienteId = parseInt(item.dataset.clienteId);
                    const cliente = clientes.find(c => c.id === clienteId);
                    if (cliente) {
                        currentSelectedId = cliente.id;
                        this.populateClienteForm(cliente);
                        updateClientesList();
                    }
                });
            });
        };
        
        this.populateClienteForm = (cliente) => {
            document.getElementById('clienteNombre').value = cliente.nombre || '';
            document.getElementById('clienteTelefono').value = cliente.telefono || '';
            document.getElementById('clienteCorreo').value = cliente.correo || '';
            document.getElementById('clienteDireccion').value = cliente.direccion || '';
            document.getElementById('clienteLimiteCredito').value = cliente.limiteCredito || 0;
            document.getElementById('clienteBalancePendiente').value = cliente.balancePendiente || 0;
            document.getElementById('clienteEstado').value = cliente.estado || 'Activo';
            
            const deleteBtn = document.getElementById('deleteClienteBtn');
            if (deleteBtn) deleteBtn.style.display = 'flex';
        };
        
        this.clearClienteForm = () => {
            currentSelectedId = null;
            document.getElementById('clienteNombre').value = '';
            document.getElementById('clienteTelefono').value = '';
            document.getElementById('clienteCorreo').value = '';
            document.getElementById('clienteDireccion').value = '';
            document.getElementById('clienteLimiteCredito').value = '';
            document.getElementById('clienteBalancePendiente').value = '';
            document.getElementById('clienteEstado').value = 'Activo';
            
            const deleteBtn = document.getElementById('deleteClienteBtn');
            if (deleteBtn) deleteBtn.style.display = 'none';
            
            updateClientesList();
        };
        
        this.saveCliente = () => {
            const nombre = document.getElementById('clienteNombre').value.trim();
            const telefono = document.getElementById('clienteTelefono').value.trim();
            const correo = document.getElementById('clienteCorreo').value.trim();
            const direccion = document.getElementById('clienteDireccion').value.trim();
            const limiteCredito = parseFloat(document.getElementById('clienteLimiteCredito').value) || 0;
            const balancePendiente = parseFloat(document.getElementById('clienteBalancePendiente').value) || 0;
            const estado = document.getElementById('clienteEstado').value;
            
            if (!nombre) {
                Utils.showToast('El nombre del cliente es requerido', 'error');
                return;
            }
            
            if (currentSelectedId) {
                const index = clientes.findIndex(c => c.id === currentSelectedId);
                if (index !== -1) {
                    clientes[index] = {
                        ...clientes[index],
                        nombre: nombre,
                        telefono: telefono,
                        correo: correo,
                        direccion: direccion,
                        limiteCredito: limiteCredito,
                        balancePendiente: balancePendiente,
                        estado: estado
                    };
                    Utils.showToast('Cliente actualizado', 'success');
                }
            } else {
                const newId = clientes.length > 0 ? Math.max(...clientes.map(c => c.id)) + 1 : 1;
                clientes.push({
                    id: newId,
                    nombre: nombre,
                    telefono: telefono,
                    correo: correo,
                    direccion: direccion,
                    limiteCredito: limiteCredito,
                    balancePendiente: balancePendiente,
                    estado: estado
                });
                Utils.showToast('Cliente creado', 'success');
            }
            
            saveClientesToStorage();
            this.clearClienteForm();
            updateClientesList();
        };
        
        this.deleteCliente = () => {
            if (!currentSelectedId) return;
            if (confirm('¿Estás seguro de eliminar este cliente?')) {
                clientes = clientes.filter(c => c.id !== currentSelectedId);
                saveClientesToStorage();
                Utils.showToast('Cliente eliminado', 'success');
                this.clearClienteForm();
                updateClientesList();
            }
        };
        
        const searchInput = document.getElementById('clienteSearchInput');
        if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; updateClientesList(); });
        
        const newBtn = document.getElementById('newClienteBtn');
        if (newBtn) newBtn.addEventListener('click', () => this.clearClienteForm());
        
        const clearBtn = document.getElementById('clearClienteFormBtn');
        if (clearBtn) clearBtn.addEventListener('click', () => this.clearClienteForm());
        
        const saveBtn = document.getElementById('saveClienteBtn');
        if (saveBtn) saveBtn.addEventListener('click', () => this.saveCliente());
        
        const deleteBtn = document.getElementById('deleteClienteBtn');
        if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteCliente());
        
        const closeBtn = document.getElementById('closeClientesPanelBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('admin'));
        
        updateClientesList();
        if (clientes.length > 0 && !currentSelectedId) {
            currentSelectedId = clientes[0].id;
            this.populateClienteForm(clientes[0]);
            updateClientesList();
        }
    },

    // ==================== MÉTODOS DEL REGISTRO DE PROVEEDORES ====================
initProveedoresRegistro() {
    let proveedores = JSON.parse(localStorage.getItem('pos_proveedores')) || [
        { id: 1, nombre: 'Proveedor Genérico', rnc: '', telefono: '', correo: '', direccion: '', estado: 'Activo' },
        { id: 2, nombre: 'Distribuidora Central', rnc: '123456789', telefono: '809-555-0001', correo: 'ventas@central.com', direccion: 'Av. Principal #123', estado: 'Activo' },
        { id: 3, nombre: 'Alimentos del Valle', rnc: '987654321', telefono: '809-555-0002', correo: 'contacto@valle.com', direccion: 'Calle Secundaria #456', estado: 'Activo' }
    ];
    
    let currentSelectedId = null;
    let searchTerm = '';
    
    const saveProveedoresToStorage = () => {
        localStorage.setItem('pos_proveedores', JSON.stringify(proveedores));
    };
    
    const updateProveedoresList = () => {
        const listContainer = document.getElementById('proveedoresListContainer');
        const countSpan = document.getElementById('proveedoresCount');
        if (!listContainer) return;
        
        let filtered = proveedores.filter(p => 
            p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (p.rnc && p.rnc.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (p.telefono && p.telefono.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (p.correo && p.correo.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        
        if (countSpan) countSpan.textContent = filtered.length;
        
        if (filtered.length === 0) {
            listContainer.innerHTML = `<div class="empty-products-list"><i class="fas fa-truck"></i><p>No se encontraron proveedores</p><span>Haz clic en "Nuevo" para crear un proveedor</span></div>`;
            return;
        }
        
        listContainer.innerHTML = filtered.map(proveedor => `
            <div class="proveedor-list-item ${currentSelectedId === proveedor.id ? 'active' : ''}" data-proveedor-id="${proveedor.id}">
                <div class="proveedor-list-icon"><i class="fas fa-building"></i></div>
                <div class="proveedor-list-info">
                    <div class="proveedor-list-name">${this.escapeHtml(proveedor.nombre)}</div>
                    <div class="proveedor-list-rnc">${proveedor.rnc || 'Sin RNC'}</div>
                </div>
                <div class="proveedor-list-status ${proveedor.estado === 'Activo' ? 'active' : 'inactive'}">
                    ${proveedor.estado}
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.proveedor-list-item').forEach(item => {
            item.addEventListener('click', () => {
                const proveedorId = parseInt(item.dataset.proveedorId);
                const proveedor = proveedores.find(p => p.id === proveedorId);
                if (proveedor) {
                    currentSelectedId = proveedor.id;
                    this.populateProveedorForm(proveedor);
                    updateProveedoresList();
                }
            });
        });
    };
    
    this.populateProveedorForm = (proveedor) => {
        document.getElementById('proveedorNombre').value = proveedor.nombre || '';
        document.getElementById('proveedorRnc').value = proveedor.rnc || '';
        document.getElementById('proveedorTelefono').value = proveedor.telefono || '';
        document.getElementById('proveedorCorreo').value = proveedor.correo || '';
        document.getElementById('proveedorDireccion').value = proveedor.direccion || '';
        document.getElementById('proveedorEstado').value = proveedor.estado || 'Activo';
        
        const deleteBtn = document.getElementById('deleteProveedorBtn');
        if (deleteBtn) deleteBtn.style.display = 'flex';
    };
    
    this.clearProveedorForm = () => {
        currentSelectedId = null;
        document.getElementById('proveedorNombre').value = '';
        document.getElementById('proveedorRnc').value = '';
        document.getElementById('proveedorTelefono').value = '';
        document.getElementById('proveedorCorreo').value = '';
        document.getElementById('proveedorDireccion').value = '';
        document.getElementById('proveedorEstado').value = 'Activo';
        
        const deleteBtn = document.getElementById('deleteProveedorBtn');
        if (deleteBtn) deleteBtn.style.display = 'none';
        
        updateProveedoresList();
    };
    
    this.saveProveedor = () => {
        const nombre = document.getElementById('proveedorNombre').value.trim();
        const rnc = document.getElementById('proveedorRnc').value.trim();
        const telefono = document.getElementById('proveedorTelefono').value.trim();
        const correo = document.getElementById('proveedorCorreo').value.trim();
        const direccion = document.getElementById('proveedorDireccion').value.trim();
        const estado = document.getElementById('proveedorEstado').value;
        
        if (!nombre) {
            Utils.showToast('El nombre del proveedor es requerido', 'error');
            return;
        }
        
        if (currentSelectedId) {
            const index = proveedores.findIndex(p => p.id === currentSelectedId);
            if (index !== -1) {
                proveedores[index] = {
                    ...proveedores[index],
                    nombre: nombre,
                    rnc: rnc,
                    telefono: telefono,
                    correo: correo,
                    direccion: direccion,
                    estado: estado
                };
                Utils.showToast('Proveedor actualizado', 'success');
            }
        } else {
            const newId = proveedores.length > 0 ? Math.max(...proveedores.map(p => p.id)) + 1 : 1;
            proveedores.push({
                id: newId,
                nombre: nombre,
                rnc: rnc,
                telefono: telefono,
                correo: correo,
                direccion: direccion,
                estado: estado
            });
            Utils.showToast('Proveedor creado', 'success');
        }
        
        saveProveedoresToStorage();
        this.clearProveedorForm();
        updateProveedoresList();
    };
    
    this.deleteProveedor = () => {
        if (!currentSelectedId) return;
        if (confirm('¿Estás seguro de eliminar este proveedor?')) {
            proveedores = proveedores.filter(p => p.id !== currentSelectedId);
            saveProveedoresToStorage();
            Utils.showToast('Proveedor eliminado', 'success');
            this.clearProveedorForm();
            updateProveedoresList();
        }
    };
    
    // Eventos
    const searchInput = document.getElementById('proveedorSearchInput');
    if (searchInput) searchInput.addEventListener('input', (e) => { searchTerm = e.target.value; updateProveedoresList(); });
    
    const newBtn = document.getElementById('newProveedorBtn');
    if (newBtn) newBtn.addEventListener('click', () => this.clearProveedorForm());
    
    const clearBtn = document.getElementById('clearProveedorFormBtn');
    if (clearBtn) clearBtn.addEventListener('click', () => this.clearProveedorForm());
    
    const saveBtn = document.getElementById('saveProveedorBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => this.saveProveedor());
    
    const deleteBtn = document.getElementById('deleteProveedorBtn');
    if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteProveedor());
    
    const closeBtn = document.getElementById('closeProveedoresPanelBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('admin'));
    
    updateProveedoresList();
    if (proveedores.length > 0 && !currentSelectedId) {
        currentSelectedId = proveedores[0].id;
        this.populateProveedorForm(proveedores[0]);
        updateProveedoresList();
    }
},
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    renderConsultasModule() {
        return `<div class="admin-module-inner"><div class="module-info"><h4><i class="fas fa-search"></i> Consultas Avanzadas</h4><p>Realiza búsquedas personalizadas y consultas específicas en la base de datos.</p></div><div class="module-search-area"><div class="search-bar-large"><i class="fas fa-search"></i><input type="text" id="advancedSearch" placeholder="Buscar en todo el sistema..."><button class="btn-modern" id="executeSearchBtn">Buscar</button></div><div class="query-templates"><h5>Consultas rápidas</h5><div class="query-buttons"><button class="query-chip" data-query="ventas_hoy">Ventas de hoy</button><button class="query-chip" data-query="productos_bajostock">Productos bajo stock</button><button class="query-chip" data-query="clientes_frecuentes">Clientes frecuentes</button><button class="query-chip" data-query="productos_mas_vendidos">Productos más vendidos</button></div></div></div><div id="queryResults" class="query-results" style="display: none;"><h5><i class="fas fa-chart-bar"></i> Resultados de la consulta</h5><div class="results-table-container"><table class="results-table"><thead><tr><th>Resultados aparecerán aquí</th></tr></thead><tbody><tr><td>Selecciona una consulta rápida o realiza una búsqueda personalizada</td></tr></tbody></table></div></div></div>`;
    },
    
    renderGestionModule() {
        return `<div class="admin-module-inner"><div class="module-info"><h4><i class="fas fa-chart-line"></i> Gestión Operativa</h4><p>Control y seguimiento de operaciones diarias del negocio.</p></div><div class="module-stats-grid"><div class="module-stat-card"><div class="stat-number">${Cashier.getStats().totalTransactions || 0}</div><div class="stat-label">Ventas realizadas</div></div><div class="module-stat-card"><div class="stat-number">${Utils.formatMoney(Cashier.getStats().totalSales || 0)}</div><div class="stat-label">Ingresos totales</div></div><div class="module-stat-card"><div class="stat-number">${Inventory.getProducts().filter(p => p.stock <= 5).length}</div><div class="stat-label">Productos bajo stock</div></div></div><div class="module-actions-grid"><div class="module-action-card"><i class="fas fa-sync-alt"></i><h5>Sincronización</h5><p>Sincronizar datos con servidor</p><button class="btn-outline-modern" id="syncDataBtn">Sincronizar</button></div><div class="module-action-card"><i class="fas fa-undo-alt"></i><h5>Restaurar</h5><p>Restaurar datos de backup</p><button class="btn-outline-modern" id="restoreDataBtn">Restaurar</button></div><div class="module-action-card"><i class="fas fa-chart-line"></i><h5>Análisis</h5><p>Generar análisis de rendimiento</p><button class="btn-outline-modern" id="analyticsBtn">Analizar</button></div></div></div>`;
    },
    
    renderReportesModule() {
        return `<div class="admin-module-inner"><div class="module-info"><h4><i class="fas fa-file-alt"></i> Reportes y Análisis</h4><p>Genera reportes detallados para la toma de decisiones.</p></div><div class="report-types"><div class="report-card"><i class="fas fa-chart-line"></i><h5>Reporte de Ventas</h5><p>Resumen de ventas diarias, semanales y mensuales</p><button class="btn-modern" id="ventasReportBtn">Generar</button></div><div class="report-card"><i class="fas fa-boxes"></i><h5>Reporte de Inventario</h5><p>Estado actual del inventario y productos</p><button class="btn-modern" id="inventarioReportBtn">Generar</button></div><div class="report-card"><i class="fas fa-chart-pie"></i><h5>Análisis de Productos</h5><p>Productos más vendidos y rentabilidad</p><button class="btn-modern" id="productosReportBtn">Generar</button></div><div class="report-card"><i class="fas fa-users"></i><h5>Reporte de Usuarios</h5><p>Actividad y rendimiento de usuarios</p><button class="btn-modern" id="usuariosReportBtn">Generar</button></div></div><div id="reportPreview" class="report-preview" style="display: none;"><h5><i class="fas fa-print"></i> Vista Previa del Reporte</h5><div class="preview-content"></div><div class="preview-actions"><button class="btn-outline-modern" id="exportPdfBtn">Exportar PDF</button><button class="btn-outline-modern" id="exportExcelBtn">Exportar Excel</button></div></div></div>`;
    },
    
    renderHerramientasModule() {
        return `<div class="admin-module-inner"><div class="module-info"><h4><i class="fas fa-tools"></i> Herramientas del Sistema</h4><p>Utilidades y configuraciones avanzadas del sistema.</p></div><div class="tools-grid"><div class="tool-card"><i class="fas fa-database"></i><h5>Respaldo de Datos</h5><p>Crear copia de seguridad de toda la información</p><button class="btn-outline-modern" id="backupBtn">Crear respaldo</button></div><div class="tool-card"><i class="fas fa-upload"></i><h5>Importar Datos</h5><p>Importar productos, clientes o ventas desde CSV</p><button class="btn-outline-modern" id="importBtn">Importar</button></div><div class="tool-card"><i class="fas fa-download"></i><h5>Exportar Datos</h5><p>Exportar datos a CSV, Excel o PDF</p><button class="btn-outline-modern" id="exportDataBtn">Exportar</button></div><div class="tool-card"><i class="fas fa-trash-alt"></i><h5>Limpiar Datos</h5><p>Eliminar datos temporales y registros antiguos</p><button class="btn-outline-modern" id="cleanDataBtn">Limpiar</button></div><div class="tool-card"><i class="fas fa-cog"></i><h5>Configuración General</h5><p>Ajustes del sistema, impresión, notificaciones</p><button class="btn-outline-modern" id="settingsBtn">Configurar</button></div><div class="tool-card"><i class="fas fa-chart-simple"></i><h5>Logs del Sistema</h5><p>Ver historial de actividades y errores</p><button class="btn-outline-modern" id="logsBtn">Ver logs</button></div></div></div>`;
    },
    
    bindModuleEvents(module) {
        switch(module) {
            case 'gestion':
                document.getElementById('syncDataBtn')?.addEventListener('click', () => Utils.showToast('Datos sincronizados correctamente', 'success'));
                document.getElementById('restoreDataBtn')?.addEventListener('click', () => Utils.showToast('Restauración completada', 'success'));
                document.getElementById('analyticsBtn')?.addEventListener('click', () => Utils.showToast('Análisis generado (demo)', 'info'));
                break;
            case 'reportes':
                document.getElementById('ventasReportBtn')?.addEventListener('click', () => { Utils.showToast('Generando reporte de ventas...', 'info'); document.getElementById('reportPreview') && (document.getElementById('reportPreview').style.display = 'block'); });
                break;
            case 'herramientas':
                document.getElementById('backupBtn')?.addEventListener('click', () => Utils.showToast('Respaldo creado exitosamente', 'success'));
                break;
            case 'consultas':
                document.getElementById('executeSearchBtn')?.addEventListener('click', () => { const query = document.getElementById('advancedSearch')?.value; if(query) { Utils.showToast(`Buscando: ${query}`, 'info'); document.getElementById('queryResults') && (document.getElementById('queryResults').style.display = 'block'); } });
                document.querySelectorAll('.query-chip').forEach(chip => { chip.addEventListener('click', () => { Utils.showToast(`Ejecutando consulta: ${chip.textContent}`, 'info'); document.getElementById('queryResults') && (document.getElementById('queryResults').style.display = 'block'); }); });
                break;
            case 'registros':
                this.bindRegistrosEvents();
                break;
        }
    },
    
    bindRegistrosEvents() {
        const modal = document.getElementById('adminModal');
        const closeModal = () => { if (modal) modal.style.display = 'none'; };
        document.querySelector('.modal-close')?.addEventListener('click', closeModal);
        document.getElementById('modalCancelBtn')?.addEventListener('click', closeModal);
        if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    },
    
    addAdminStyles() {
        if (document.getElementById('adminStyles')) return;
        const style = document.createElement('style');
        style.id = 'adminStyles';
        style.textContent = `
            .admin-container { animation: fadeIn 0.3s ease; }
            .admin-header { display: flex; align-items: center; gap: 20px; margin-bottom: 32px; padding: 24px; background: linear-gradient(135deg, var(--white), var(--light)); border-radius: var(--radius-lg); border: 1px solid rgba(99,102,241,0.1); }
            .admin-header-icon { width: 60px; height: 60px; background: linear-gradient(135deg, var(--primary), var(--secondary)); border-radius: 20px; display: flex; align-items: center; justify-content: center; }
            .admin-header-icon i { font-size: 1.8rem; color: white; }
            .admin-header-text h2 { font-size: 1.5rem; margin-bottom: 4px; }
            .admin-header-text p { color: var(--gray); }
            .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px; }
            .admin-card { background: var(--white); border-radius: var(--radius-lg); padding: 24px; display: flex; align-items: center; gap: 16px; cursor: pointer; transition: var(--transition); border: 1px solid rgba(0,0,0,0.05); box-shadow: var(--shadow-sm); }
            .admin-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--primary); }
            .admin-card-icon { width: 56px; height: 56px; background: linear-gradient(135deg, rgba(99,102,241,0.1), rgba(236,72,153,0.1)); border-radius: 18px; display: flex; align-items: center; justify-content: center; }
            .admin-card-icon i { font-size: 1.6rem; color: var(--primary); }
            .admin-card-content { flex: 1; }
            .admin-card-content h3 { font-size: 1.1rem; margin-bottom: 4px; }
            .admin-card-content p { font-size: 0.8rem; color: var(--gray); margin-bottom: 8px; }
            .admin-card-badge { display: inline-block; background: var(--light); padding: 4px 10px; border-radius: 20px; font-size: 0.7rem; font-weight: 500; color: var(--primary); }
            .admin-card-arrow { color: var(--gray-light); }
            .admin-module-content { animation: fadeIn 0.3s ease; }
            .admin-module-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid var(--light); }
            .btn-back-module { background: var(--light); border: none; padding: 8px 16px; border-radius: 40px; cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 8px; font-weight: 500; }
            .btn-back-module:hover { background: var(--primary); color: white; }
            .admin-module-header h3 { font-size: 1.3rem; }
            .admin-module-inner { background: var(--white); border-radius: var(--radius-lg); padding: 24px; }
            .module-info { background: var(--light); padding: 16px 20px; border-radius: var(--radius-md); margin-bottom: 24px; }
            .module-info h4 { margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
            .module-tabs { display: flex; gap: 8px; margin-bottom: 28px; border-bottom: 2px solid var(--light); padding-bottom: 12px; flex-wrap: wrap; }
            .module-tab { background: transparent; border: none; padding: 10px 24px; border-radius: 40px; font-weight: 600; font-size: 0.9rem; color: var(--gray); cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 10px; }
            .module-tab:hover { background: var(--light); color: var(--primary); }
            .module-tab.active { background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: white; box-shadow: 0 4px 12px rgba(99,102,241,0.3); }
            .tab-content { display: none; animation: fadeIn 0.3s ease; }
            .tab-content.active { display: block; }
            .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px; }
            .tab-header h3 { font-size: 1.2rem; display: flex; align-items: center; gap: 10px; }
            .admin-table { width: 100%; border-collapse: collapse; }
            .admin-table th { text-align: left; padding: 14px 12px; background: var(--light); font-weight: 600; color: var(--gray-dark); font-size: 0.85rem; }
            .admin-table td { padding: 12px; border-bottom: 1px solid rgba(0,0,0,0.05); color: var(--gray); }
            .admin-table tr:hover td { background: var(--light); }
            .table-actions { display: flex; gap: 8px; }
            .action-btn { background: transparent; border: none; padding: 6px 10px; border-radius: 8px; cursor: pointer; transition: var(--transition); color: var(--gray); }
            .action-btn:hover { background: var(--light); }
            .action-btn.edit-product:hover, .action-btn.edit-client:hover, .action-btn.edit-supplier:hover, .action-btn.edit-category:hover, .action-btn.edit-user:hover { color: var(--primary); }
            .action-btn.delete-product:hover, .action-btn.delete-client:hover, .action-btn.delete-supplier:hover, .action-btn.delete-category:hover, .action-btn.delete-user:hover { color: var(--danger); background: rgba(239,68,68,0.1); }
            .categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
            .category-card { background: var(--light); border-radius: var(--radius-md); padding: 20px; display: flex; align-items: center; gap: 16px; transition: var(--transition); border: 1px solid transparent; }
            .category-card:hover { background: var(--white); border-color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow-sm); }
            .category-icon { width: 48px; height: 48px; background: linear-gradient(135deg, rgba(99,102,241,0.1), rgba(236,72,153,0.1)); border-radius: 16px; display: flex; align-items: center; justify-content: center; }
            .category-icon i { font-size: 1.4rem; color: var(--primary); }
            .category-info { flex: 1; }
            .category-info h4 { font-size: 1rem; margin-bottom: 4px; }
            .category-info p { font-size: 0.75rem; color: var(--gray); }
            .category-actions { display: flex; gap: 8px; }
            .admin-modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s ease; }
            .admin-modal-content { background: var(--white); border-radius: var(--radius-lg); width: 90%; max-width: 550px; max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease; }
            .admin-modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid var(--light); }
            .admin-modal-header h3 { font-size: 1.2rem; }
            .modal-close { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--gray); transition: var(--transition); }
            .modal-close:hover { color: var(--danger); }
            .admin-modal-body { padding: 24px; }
            .admin-modal-footer { display: flex; justify-content: flex-end; gap: 12px; padding: 20px 24px; border-top: 1px solid var(--light); }
            .modal-form { display: flex; flex-direction: column; gap: 20px; }
            .module-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
            .module-stat-card { background: linear-gradient(135deg, var(--primary), var(--secondary)); padding: 20px; border-radius: var(--radius-md); text-align: center; color: white; }
            .module-stat-card .stat-number { font-size: 2rem; font-weight: 800; }
            .module-actions-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 24px; }
            .module-action-card { background: var(--light); padding: 20px; border-radius: var(--radius-md); text-align: center; transition: var(--transition); }
            .module-action-card i { font-size: 2rem; color: var(--primary); margin-bottom: 12px; }
            .report-types { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 24px; }
            .report-card { background: var(--light); padding: 20px; border-radius: var(--radius-md); text-align: center; }
            .report-card i { font-size: 2rem; color: var(--primary); margin-bottom: 12px; }
            .tools-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
            .tool-card { background: var(--light); padding: 20px; border-radius: var(--radius-md); text-align: center; }
            .tool-card i { font-size: 2rem; color: var(--primary); margin-bottom: 12px; }
            .search-bar-large { display: flex; gap: 12px; margin-bottom: 20px; }
            .search-bar-large input { flex: 1; padding: 14px 16px; border: 2px solid #e2e8f0; border-radius: 60px; font-size: 1rem; }
            .query-buttons { display: flex; flex-wrap: wrap; gap: 12px; }
            .query-chip { background: var(--light); border: none; padding: 8px 20px; border-radius: 40px; cursor: pointer; transition: var(--transition); }
            .query-chip:hover { background: var(--primary); color: white; }
            .admin-placeholder { text-align: center; padding: 60px; color: var(--gray); }
            .admin-placeholder i { font-size: 3rem; margin-bottom: 16px; opacity: 0.5; }
        `;
        document.head.appendChild(style);
    },
    
    // ==================== PÁGINA DE INICIO (POS) ====================
    renderHome() {
        const cashierStatus = Cashier.getStatus();
        
        if (!cashierStatus.isOpen) {
            document.getElementById('contentPane').innerHTML = `
                <div class="card" style="text-align: center; max-width: 500px; margin: 0 auto;">
                    <i class="fas fa-ban" style="font-size: 4rem; color: var(--danger); margin-bottom: 16px;"></i>
                    <h3 style="margin-bottom: 12px;">Caja Cerrada</h3>
                    <p style="color: var(--gray); margin-bottom: 24px;">Debes abrir la caja para comenzar a vender.</p>
                    <button class="btn-modern" id="goToCashierBtn"><i class="fas fa-cash-register"></i> Ir a Apertura de Caja</button>
                </div>
            `;
            document.getElementById('goToCashierBtn')?.addEventListener('click', () => this.loadPage('cashier'));
            return;
        }
        
        const products = Inventory.getProducts();
        const categories = ['Todos', ...new Set(products.map(p => p.category))];
        
        const html = `
            <div class="pos-container">
                <div class="pos-products-panel">
                    <div class="pos-search-bar"><i class="fas fa-search"></i><input type="text" id="searchProduct" placeholder="Código / Nombre (Enter)" autocomplete="off"></div>
                    <div class="pos-categories" id="categoriesContainer">${categories.map(cat => `<span class="category-chip ${cat === 'Todos' ? 'active' : ''}" data-category="${cat}">${cat}</span>`).join('')}</div>
                    <div class="pos-products-grid" id="productsGrid"></div>
                </div>
                <div class="pos-cart-panel">
                    <div class="pos-cart-header"><h3><i class="fas fa-shopping-cart"></i> Carrito</h3><span id="cartItemCount" style="background: var(--primary); color: white; padding: 4px 10px; border-radius: 30px; font-size: 0.75rem;">0 items</span></div>
                    <div class="pos-cart-actions"><button class="btn-outline-modern" id="applyDiscountBtn" style="padding: 6px 12px;"><i class="fas fa-percent"></i> Aplicar descuento</button><button class="btn-outline-modern" id="reprintInvoiceBtn" style="padding: 6px 12px;"><i class="fas fa-print"></i> Reimprimir factura</button><button class="btn-outline-modern" id="reprintLastBtn" style="padding: 6px 12px;"><i class="fas fa-print"></i> Reimprimir última</button><button class="btn-danger-modern" id="clearCartBtn" style="padding: 6px 12px;"><i class="fas fa-trash-alt"></i> Eliminar seleccionado</button></div>
                    <div class="pos-cart-items" id="cartItemsList"></div>
                    <div class="pos-discount" id="discountSection" style="display: none;"><input type="number" id="discountAmount" placeholder="Monto o porcentaje" step="0.01"><button id="confirmDiscountBtn">Aplicar</button><button id="cancelDiscountBtn">Cancelar</button></div>
                    <div class="pos-totals"><div class="pos-total-row"><span>Subtotal</span><span id="cartSubtotal">$0.00</span></div><div class="pos-total-row" id="discountRow" style="display: none;"><span>Descuento</span><span id="cartDiscount">-$0.00</span></div><div class="pos-total-row"><span>Total</span><span id="cartTotal">$0.00</span></div></div>
                    <div class="pos-payment-section"><div class="pos-payment-title">Tipo de venta</div><div class="pos-sale-type"><div class="pos-sale-type-option active" data-saletype="counter">Contado</div><div class="pos-sale-type-option" data-saletype="credit">Crédito</div><div class="pos-sale-type-option" data-saletype="delivery">Delivery</div></div><div class="pos-payment-title">Forma de pago</div><div class="pos-payment-methods"><div class="pos-payment-option cash active" data-method="cash"><i class="fas fa-money-bill-wave"></i><span>Efectivo</span></div><div class="pos-payment-option card" data-method="card"><i class="fas fa-credit-card"></i><span>Tarjeta</span></div><div class="pos-payment-option transfer" data-method="transfer"><i class="fas fa-university"></i><span>Transferencia</span></div></div></div>
                    <button class="pos-checkout-btn" id="checkoutBtn"><i class="fas fa-cash-register"></i> Cobrar (F2)</button>
                    <div class="pos-shortcuts"><i class="fas fa-keyboard"></i> Atajos: Enter para buscar | F2 para cobrar | F5 para reimprimir</div>
                </div>
            </div>
        `;
        
        document.getElementById('contentPane').innerHTML = html;
        
        let currentCategory = 'Todos';
        let searchTerm = '';
        let currentDiscount = 0;
        let selectedSaleType = 'counter';
        let selectedPaymentMethod = 'cash';
        
        const renderProducts = () => {
            const grid = document.getElementById('productsGrid');
            let filtered = products.filter(p => p.active !== false);
            if (currentCategory !== 'Todos') filtered = filtered.filter(p => p.category === currentCategory);
            if (searchTerm) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()));
            if (grid) {
                grid.innerHTML = filtered.map(product => `<div class="pos-product-item" data-product='${JSON.stringify(product)}'><div class="pos-product-icon"><i class="fas ${product.icon}"></i></div><div class="pos-product-name">${product.name}</div><div class="pos-product-price">${Utils.formatMoney(product.price)}</div>${product.stock <= 5 ? `<div class="product-stock-warning" style="font-size: 0.65rem; color: var(--warning);">⚠️ Stock bajo</div>` : ''}</div>`).join('');
                document.querySelectorAll('.pos-product-item').forEach(item => { item.addEventListener('click', () => { const product = JSON.parse(item.dataset.product); if (product.stock > 0) { this.addToCart(product); } else { Utils.showToast('Producto sin stock', 'error'); } }); });
            }
        };
        
        const searchInput = document.getElementById('searchProduct');
        if (searchInput) searchInput.addEventListener('keyup', (e) => { searchTerm = e.target.value; renderProducts(); });
        
        document.querySelectorAll('.category-chip').forEach(chip => { chip.addEventListener('click', () => { document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active')); chip.classList.add('active'); currentCategory = chip.dataset.category; renderProducts(); }); });
        document.querySelectorAll('.pos-sale-type-option').forEach(opt => { opt.addEventListener('click', () => { document.querySelectorAll('.pos-sale-type-option').forEach(o => o.classList.remove('active')); opt.classList.add('active'); selectedSaleType = opt.dataset.saletype; }); });
        document.querySelectorAll('.pos-payment-option').forEach(opt => { opt.addEventListener('click', () => { document.querySelectorAll('.pos-payment-option').forEach(o => o.classList.remove('active')); opt.classList.add('active'); selectedPaymentMethod = opt.dataset.method; }); });
        
        const applyDiscountBtn = document.getElementById('applyDiscountBtn');
        const discountSection = document.getElementById('discountSection');
        const discountRow = document.getElementById('discountRow');
        if (applyDiscountBtn) applyDiscountBtn.addEventListener('click', () => { discountSection.style.display = 'flex'; });
        
        const confirmDiscountBtn = document.getElementById('confirmDiscountBtn');
        const cancelDiscountBtn = document.getElementById('cancelDiscountBtn');
        const discountAmountInput = document.getElementById('discountAmount');
        if (confirmDiscountBtn) confirmDiscountBtn.addEventListener('click', () => { const value = parseFloat(discountAmountInput.value); if (!isNaN(value) && value > 0) { currentDiscount = value; discountRow.style.display = 'flex'; discountSection.style.display = 'none'; this.updateCartTotals(currentDiscount); } else { Utils.showToast('Ingresa un monto válido', 'error'); } });
        if (cancelDiscountBtn) cancelDiscountBtn.addEventListener('click', () => { discountSection.style.display = 'none'; discountAmountInput.value = ''; });
        
        const reprintLastBtn = document.getElementById('reprintLastBtn');
        if (reprintLastBtn) reprintLastBtn.addEventListener('click', () => { const lastTransaction = Cashier.getTransactions(1)[0]; if (lastTransaction) { this.printReceipt(lastTransaction); } else { Utils.showToast('No hay facturas para reimprimir', 'error'); } });
        
        const clearCartBtn = document.getElementById('clearCartBtn');
        if (clearCartBtn) clearCartBtn.addEventListener('click', () => { if (confirm('¿Eliminar todos los productos del carrito?')) { Sales.clearCart(); currentDiscount = 0; discountRow.style.display = 'none'; this.updateCartTotals(0); this.renderCartItems(); } });
        
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) checkoutBtn.addEventListener('click', () => { this.processCheckout(selectedPaymentMethod, selectedSaleType, currentDiscount); });
        
        document.addEventListener('keydown', (e) => { if (e.key === 'F2') { e.preventDefault(); this.processCheckout(selectedPaymentMethod, selectedSaleType, currentDiscount); } });
        
        renderProducts();
        this.renderCartItems();
        this.updateCartTotals(0);
    },
    
    addToCart(product) { Sales.addToCart(product); this.renderCartItems(); this.updateCartTotals(window.currentDiscount || 0); Utils.showToast(`${product.name} agregado`, 'success'); },
    
    renderCartItems() {
        const cartContainer = document.getElementById('cartItemsList');
        const itemCountSpan = document.getElementById('cartItemCount');
        if (cartContainer) {
            if (Sales.cart.length === 0) { cartContainer.innerHTML = `<div style="text-align: center; padding: 40px; color: var(--gray);"><i class="fas fa-shopping-cart" style="font-size: 3rem; opacity: 0.3; margin-bottom: 12px; display: block;"></i><p>Carrito vacío</p><span style="font-size: 0.75rem;">Agrega productos para comenzar</span></div>`; if (itemCountSpan) itemCountSpan.textContent = '0 items'; return; }
            cartContainer.innerHTML = Sales.cart.map((item, idx) => `<div class="pos-cart-item" data-index="${idx}"><div class="pos-cart-item-info"><div class="pos-cart-item-name">${item.name}</div><div class="pos-cart-item-price">${Utils.formatMoney(item.price)} c/u</div></div><div class="pos-cart-item-quantity"><button class="cart-qty-decrease" data-idx="${idx}">-</button><span>${item.quantity}</span><button class="cart-qty-increase" data-idx="${idx}">+</button></div><div class="pos-cart-item-subtotal">${Utils.formatMoney(item.subtotal)}<button class="pos-cart-item-remove" data-idx="${idx}"><i class="fas fa-trash-alt"></i></button></div></div>`).join('');
            if (itemCountSpan) itemCountSpan.textContent = `${Sales.getItemCount()} items`;
            document.querySelectorAll('.cart-qty-decrease').forEach(btn => { btn.addEventListener('click', () => { const idx = parseInt(btn.dataset.idx); const item = Sales.cart[idx]; if (item.quantity > 1) { Sales.updateQuantity(idx, item.quantity - 1); } else { Sales.removeFromCart(idx); } this.renderCartItems(); this.updateCartTotals(window.currentDiscount || 0); }); });
            document.querySelectorAll('.cart-qty-increase').forEach(btn => { btn.addEventListener('click', () => { const idx = parseInt(btn.dataset.idx); const item = Sales.cart[idx]; Sales.updateQuantity(idx, item.quantity + 1); this.renderCartItems(); this.updateCartTotals(window.currentDiscount || 0); }); });
            document.querySelectorAll('.pos-cart-item-remove').forEach(btn => { btn.addEventListener('click', () => { const idx = parseInt(btn.dataset.idx); Sales.removeFromCart(idx); this.renderCartItems(); this.updateCartTotals(window.currentDiscount || 0); }); });
        }
    },
    
    updateCartTotals(discount = 0) {
        const subtotal = Sales.getTotal();
        const total = Math.max(0, subtotal - discount);
        const subtotalSpan = document.getElementById('cartSubtotal');
        const totalSpan = document.getElementById('cartTotal');
        const discountSpan = document.getElementById('cartDiscount');
        if (subtotalSpan) subtotalSpan.textContent = Utils.formatMoney(subtotal);
        if (totalSpan) totalSpan.textContent = Utils.formatMoney(total);
        if (discountSpan) discountSpan.textContent = `-${Utils.formatMoney(discount)}`;
        window.currentDiscount = discount;
    },
    
    processCheckout(paymentMethod, saleType, discount) {
        if (Sales.cart.length === 0) { Utils.showToast('El carrito está vacío', 'error'); return; }
        const subtotal = Sales.getTotal();
        const total = Math.max(0, subtotal - discount);
        if (paymentMethod === 'cash') {
            const received = prompt(`Total a pagar: ${Utils.formatMoney(total)}\nIngresa el monto recibido:`, total);
            if (received) {
                const amount = parseFloat(received);
                if (isNaN(amount)) { Utils.showToast('Monto inválido', 'error'); return; }
                if (amount < total) { Utils.showToast('Monto insuficiente', 'error'); return; }
                try {
                    const result = Sales.processSale('cash', amount);
                    if (discount > 0) { const transaction = Cashier.getTransactions(1)[0]; if (transaction) transaction.discount = discount; }
                    Utils.showToast(`✅ Venta realizada. Cambio: ${Utils.formatMoney(result.change)}`, 'success');
                    this.printReceipt(result.sale, discount, saleType);
                    window.currentDiscount = 0;
                    this.renderHome();
                } catch (error) { Utils.showToast(error.message, 'error'); }
            }
        } else {
            const methodName = paymentMethod === 'card' ? 'Tarjeta' : 'Transferencia';
            if (confirm(`Procesar venta por ${Utils.formatMoney(total)} con ${methodName}?`)) {
                try {
                    const result = Sales.processSale(paymentMethod);
                    if (discount > 0) { const transaction = Cashier.getTransactions(1)[0]; if (transaction) transaction.discount = discount; }
                    Utils.showToast('✅ Venta procesada exitosamente', 'success');
                    this.printReceipt(result.sale, discount, saleType);
                    window.currentDiscount = 0;
                    this.renderHome();
                } catch (error) { Utils.showToast(error.message, 'error'); }
            }
        }
    },
    
    printReceipt(sale, discount = 0, saleType = 'counter') {
        console.log(`
            ================================
                FOODPOS - FACTURA
            ================================
            Fecha: ${Utils.formatDate(sale.timestamp)}
            Tipo: ${saleType === 'counter' ? 'Contado' : saleType === 'credit' ? 'Crédito' : 'Delivery'}
            Pago: ${sale.paymentMethod === 'cash' ? 'Efectivo' : sale.paymentMethod === 'card' ? 'Tarjeta' : 'Transferencia'}
            ================================
            ${sale.items.map(i => `${i.name} x${i.quantity}     ${Utils.formatMoney(i.price * i.quantity)}`).join('\n')}
            ================================
            Subtotal: ${Utils.formatMoney(sale.total + discount)}
            ${discount > 0 ? `Descuento: -${Utils.formatMoney(discount)}` : ''}
            TOTAL: ${Utils.formatMoney(sale.total)}
            ================================
            ¡Gracias por su compra!
        `);
        Utils.showToast('Factura generada (ver consola)', 'info');
    },
    
    renderDashboard() {
        const stats = Cashier.getStats();
        const status = Cashier.getStatus();
        const recentSales = Cashier.getTransactions(5);
        const html = `<div class="grid-3"><div class="stat-card"><div class="stat-icon"><i class="fas fa-chart-line"></i></div><div class="stat-value">${Utils.formatMoney(stats.totalSales)}</div><div class="stat-label">Ventas Totales</div></div><div class="stat-card"><div class="stat-icon"><i class="fas fa-receipt"></i></div><div class="stat-value">${stats.totalTransactions}</div><div class="stat-label">Transacciones</div></div><div class="stat-card"><div class="stat-icon"><i class="fas fa-chart-simple"></i></div><div class="stat-value">${Utils.formatMoney(stats.averageTicket)}</div><div class="stat-label">Ticket Promedio</div></div></div><div class="card"><div class="card-header"><h3>Estado de Caja</h3><span class="badge ${status.isOpen ? 'badge-success' : 'badge-danger'}"><i class="fas ${status.isOpen ? 'fa-check-circle' : 'fa-lock'}"></i>${status.isOpen ? 'Caja Abierta' : 'Caja Cerrada'}</span></div>${status.isOpen ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;"><div><strong>Monto Apertura:</strong><br>${Utils.formatMoney(status.openingAmount)}</div><div><strong>Fondo Actual:</strong><br>${Utils.formatMoney(stats.currentFunds)}</div><div><strong>Usuario:</strong><br>${status.openingUser || 'N/A'}</div></div>` : '<p style="color: var(--gray);">No hay una caja abierta.</p>'}</div><div class="card"><div class="card-header"><h3>Últimas Ventas</h3></div><div class="table-container"></table><thead><tr><th>Hora</th><th>Productos</th><th>Total</th><th>Pago</th></tr></thead><tbody>${recentSales.length > 0 ? recentSales.map(sale => `<tr><td>${Utils.formatTime(sale.timestamp)}</td><td>${sale.items.map(i => i.name).join(', ').slice(0, 40)}</td><td>${Utils.formatMoney(sale.total)}</td><td>${sale.paymentMethod === 'cash' ? '💵 Efectivo' : sale.paymentMethod === 'card' ? '💳 Tarjeta' : '🏦 Transferencia'}</td></tr>`).join('') : '<tr><td colspan="4">No hay ventas registradas</td></tr>'}</tbody> </table></div></div>`;
        document.getElementById('contentPane').innerHTML = html;
    },
    
    renderCashier() {
        const status = Cashier.getStatus();
        if (status.isOpen) {
            const stats = Cashier.getStats();
            const html = `<div class="card"><div class="card-header"><h2><i class="fas fa-cash-register"></i> Estado de Caja</h2><button class="btn-danger-modern" id="closeCashierBtn"><i class="fas fa-lock"></i> Cerrar Caja</button></div><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;"><div><strong>Monto Apertura:</strong><br>${Utils.formatMoney(status.openingAmount)}</div><div><strong>Fecha Apertura:</strong><br>${Utils.formatDate(status.openingDate)}</div><div><strong>Usuario:</strong><br>${status.openingUser || 'N/A'}</div><div><strong>Ventas Acumuladas:</strong><br>${Utils.formatMoney(stats.totalSales)}</div><div><strong>Total en Caja:</strong><br>${Utils.formatMoney(stats.currentFunds)}</div></div></div>`;
            document.getElementById('contentPane').innerHTML = html;
            document.getElementById('closeCashierBtn').addEventListener('click', () => { if (confirm('¿Estás seguro de cerrar la caja?')) { try { const closing = Cashier.closeCashier(); Utils.showToast(`✅ Caja cerrada. Total ventas: ${Utils.formatMoney(closing.totalSales)}`, 'success'); this.renderCashier(); } catch (error) { Utils.showToast(error.message, 'error'); } } });
        } else {
            const html = `<div class="card" style="text-align: center; max-width: 550px; margin: 0 auto;"><div style="margin-bottom: 24px;"><i class="fas fa-door-open" style="font-size: 4rem; color: var(--warning);"></i></div><h2 style="margin-bottom: 12px;">Apertura de Caja</h2><p style="color: var(--gray); margin-bottom: 28px;">No hay una caja abierta. Ingresa el monto inicial para comenzar a operar.</p><div class="monto-card" style="margin-bottom: 28px;"><div class="monto-label"><i class="fas fa-dollar-sign"></i><span>Monto inicial</span></div><div class="monto-input-wrapper"><span class="monto-symbol">$</span><input type="number" id="openingAmount" placeholder="0.00" value="1500" step="100"></div><div class="monto-suggestions" style="margin-top: 16px;"><span class="suggestion-chip" data-value="500">$500</span><span class="suggestion-chip" data-value="1000">$1,000</span><span class="suggestion-chip primary" data-value="1500">$1,500</span><span class="suggestion-chip" data-value="2000">$2,000</span><span class="suggestion-chip" data-value="5000">$5,000</span></div></div><button class="btn-open-cashier" id="openCashierBtn" style="width: 100%;"><i class="fas fa-cash-register"></i><span>Abrir caja y comenzar</span><i class="fas fa-arrow-right"></i></button></div>`;
            document.getElementById('contentPane').innerHTML = html;
            document.querySelectorAll('.suggestion-chip').forEach(chip => { chip.addEventListener('click', () => { const value = chip.dataset.value; const input = document.getElementById('openingAmount'); if (input) input.value = value; }); });
            document.getElementById('openCashierBtn').addEventListener('click', () => { const amount = parseFloat(document.getElementById('openingAmount').value); if (isNaN(amount) || amount <= 0) { Utils.showToast('Ingresa un monto válido', 'error'); return; } try { Cashier.openCashier(amount, Auth.currentUser.name); Utils.showToast(`✨ Caja abierta con ${Utils.formatMoney(amount)}`, 'success'); this.renderCashier(); } catch (error) { Utils.showToast(error.message, 'error'); } });
        }
    },
    
    renderInventory() {
        const products = Inventory.getProducts();
        let searchTerm = '';
        let onlyActive = true;
        let onlyInventory = false;
        let lowStockThreshold = null;
        const applyFilters = () => { let filtered = [...products]; if (searchTerm) filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase())); if (onlyActive) filtered = filtered.filter(p => p.active !== false); if (onlyInventory) filtered = filtered.filter(p => p.inventariable !== false); if (lowStockThreshold !== null && lowStockThreshold > 0) filtered = filtered.filter(p => p.stock <= lowStockThreshold); return filtered; };
        const renderTable = () => { const filtered = applyFilters(); const tbody = document.getElementById('inventoryTableBody'); const resultsCount = document.getElementById('resultsCount'); const totalUnits = document.getElementById('totalUnits'); const totalValue = document.getElementById('totalValue'); if (tbody) { if (filtered.length === 0) { tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 48px;"><i class="fas fa-box-open" style="font-size: 2rem; color: var(--gray-light); margin-bottom: 12px; display: block;"></i>No se encontraron productos</td></tr>`; } else { tbody.innerHTML = filtered.map(product => `<tr><td><code>${product.id}</code></td><td><strong>${product.name}</strong></td><td>${Utils.formatMoney(product.price)}</td><td class="${product.stock <= 5 ? 'stock-low' : product.stock === 0 ? 'stock-zero' : ''}">${product.stock.toFixed(2)}</td><td>${Utils.formatMoney(product.price * product.stock)}</td><td><span class="badge ${product.active !== false ? 'badge-success' : 'badge-danger'}">${product.active !== false ? 'Activo' : 'Inactivo'}</span></td></tr>`).join(''); } } const totalUnitsValue = filtered.reduce((sum, p) => sum + (p.stock || 0), 0); const totalValueValue = filtered.reduce((sum, p) => sum + ((p.price || 0) * (p.stock || 0)), 0); if (resultsCount) resultsCount.textContent = `${filtered.length} items`; if (totalUnits) totalUnits.textContent = totalUnitsValue.toFixed(2); if (totalValue) totalValue.textContent = Utils.formatMoney(totalValueValue); };
        const html = `<div class="card"><div class="card-header"><h2><i class="fas fa-boxes"></i> Reporte de Inventario</h2><button class="btn-outline-modern" id="closeInventoryBtn" style="padding: 8px 20px;"><i class="fas fa-times"></i> Cerrar</button></div><div class="inventory-filters"><div class="filter-row"><div class="filter-search"><i class="fas fa-search"></i><input type="text" id="inventorySearch" placeholder="Buscar por nombre o código" autocomplete="off"></div><div class="filter-buttons"><label class="filter-checkbox"><input type="checkbox" id="onlyActive" checked> Solo activos</label><label class="filter-checkbox"><input type="checkbox" id="onlyInventory"> Solo inventariables</label><div class="filter-lowstock"><span>Bajo stock ≤</span><input type="number" id="lowStockThreshold" placeholder="Umbral" step="1" min="0" style="width: 80px;"></div><button class="btn-outline-modern" id="clearFiltersBtn" style="padding: 6px 16px;"><i class="fas fa-eraser"></i> Limpiar</button><button class="btn-modern" id="applyFiltersBtn" style="padding: 6px 20px;"><i class="fas fa-check"></i> Aplicar</button></div></div></div><div class="table-container"><table class="inventory-table"><thead><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Stock</th><th>Valorizado</th><th>Estado</th></tr></thead><tbody id="inventoryTableBody"><tr><td colspan="6" style="text-align: center;">Cargando...</td></tr></tbody></table></div><div class="inventory-footer"><div class="footer-stats"><span><i class="fas fa-list"></i> Resultados: <strong id="resultsCount">0 items</strong></span><span><i class="fas fa-cubes"></i> Unidades: <strong id="totalUnits">0.00</strong></span><span><i class="fas fa-dollar-sign"></i> Total valorizado: <strong id="totalValue">$0.00</strong></span></div></div></div>`;
        document.getElementById('contentPane').innerHTML = html;
        const searchInput = document.getElementById('inventorySearch'); const onlyActiveCheck = document.getElementById('onlyActive'); const onlyInventoryCheck = document.getElementById('onlyInventory'); const lowStockInput = document.getElementById('lowStockThreshold'); const clearBtn = document.getElementById('clearFiltersBtn'); const applyBtn = document.getElementById('applyFiltersBtn'); const closeBtn = document.getElementById('closeInventoryBtn');
        const updateFiltersAndRender = () => { searchTerm = searchInput?.value || ''; onlyActive = onlyActiveCheck?.checked || false; onlyInventory = onlyInventoryCheck?.checked || false; const threshold = parseFloat(lowStockInput?.value); lowStockThreshold = (!isNaN(threshold) && threshold > 0) ? threshold : null; renderTable(); };
        if (applyBtn) applyBtn.addEventListener('click', updateFiltersAndRender);
        if (clearBtn) clearBtn.addEventListener('click', () => { if (searchInput) searchInput.value = ''; if (onlyActiveCheck) onlyActiveCheck.checked = true; if (onlyInventoryCheck) onlyInventoryCheck.checked = false; if (lowStockInput) lowStockInput.value = ''; searchTerm = ''; onlyActive = true; onlyInventory = false; lowStockThreshold = null; renderTable(); });
        if (closeBtn) closeBtn.addEventListener('click', () => this.loadPage('home'));
        if (searchInput) searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') updateFiltersAndRender(); });
        renderTable();
        this.addInventoryStyles();
    },
    
    addInventoryStyles() {
        if (document.getElementById('inventoryStyles')) return;
        const style = document.createElement('style');
        style.id = 'inventoryStyles';
        style.textContent = `.inventory-filters{margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid var(--light);}.filter-row{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end;}.filter-search{flex:2;min-width:200px;position:relative;}.filter-search i{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--gray);}.filter-search input{width:100%;padding:12px 16px 12px 44px;border:2px solid #e2e8f0;border-radius:40px;font-size:.9rem;transition:var(--transition);}.filter-search input:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 3px rgba(99,102,241,0.1);}.filter-buttons{display:flex;flex-wrap:wrap;gap:16px;align-items:center;}.filter-checkbox{display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.85rem;color:var(--gray);}.filter-checkbox input{width:18px;height:18px;cursor:pointer;accent-color:var(--primary);}.filter-lowstock{display:flex;align-items:center;gap:8px;background:var(--light);padding:6px 12px;border-radius:40px;font-size:.85rem;}.filter-lowstock input{width:70px;padding:6px 8px;border:1px solid #e2e8f0;border-radius:30px;text-align:center;}.inventory-table{width:100%;border-collapse:collapse;}.inventory-table th{text-align:left;padding:14px 12px;background:var(--light);font-weight:600;color:var(--gray-dark);font-size:.85rem;}.inventory-table td{padding:14px 12px;border-bottom:1px solid rgba(0,0,0,0.05);color:var(--gray);}.inventory-table tr:hover td{background:var(--light);}.stock-low{color:var(--warning);font-weight:600;}.stock-zero{color:var(--danger);font-weight:700;}.inventory-footer{margin-top:24px;padding-top:20px;border-top:1px solid var(--light);}.footer-stats{display:flex;flex-wrap:wrap;gap:32px;justify-content:flex-end;font-size:.9rem;}.footer-stats span{display:flex;align-items:center;gap:8px;color:var(--gray);}.footer-stats strong{color:var(--dark);font-size:1.1rem;}@media (max-width:768px){.filter-row{flex-direction:column;align-items:stretch;}.filter-buttons{flex-wrap:wrap;}.footer-stats{flex-direction:column;gap:12px;align-items:flex-start;}}`;
        document.head.appendChild(style);
    },
    
    renderHistory() {
        const transactions = Cashier.getTransactions();
        const stats = Cashier.getStats();
        const html = `<div class="grid-2" style="margin-bottom: 28px;"><div class="stat-card"><div class="stat-icon"><i class="fas fa-chart-line"></i></div><div class="stat-value">${Utils.formatMoney(stats.totalSales)}</div><div class="stat-label">Total Ventas</div></div><div class="stat-card"><div class="stat-icon"><i class="fas fa-receipt"></i></div><div class="stat-value">${stats.totalTransactions}</div><div class="stat-label">Transacciones</div></div></div><div class="card"><div class="card-header"><h3><i class="fas fa-history"></i> Historial de Ventas</h3></div><div class="table-container"> </table> <thead> <tr><th>Fecha/Hora</th><th>Productos</th><th>Cantidad</th><th>Total</th><th>Método</th> </thead> <tbody>${transactions.length > 0 ? transactions.map(sale => `<tr><td>${Utils.formatDate(sale.timestamp)}</td><td>${sale.items.map(i => i.name).join(', ')}</td><td>${sale.items.reduce((sum, i) => sum + i.quantity, 0)}</td><td>${Utils.formatMoney(sale.total)}</td><td>${sale.paymentMethod === 'cash' ? 'Efectivo' : sale.paymentMethod === 'card' ? 'Tarjeta' : 'Transferencia'}</td></tr>`).join('') : '<tr><td colspan="5">No hay ventas registradas</td></table>'}</tbody> </table> </div></div>`;
        document.getElementById('contentPane').innerHTML = html;
    },
    
    bindMainEvents() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
                this.loadPage(item.dataset.page);
            });
        });
        document.getElementById('logoutBtn').addEventListener('click', () => { if (confirm('¿Cerrar sesión?')) { Auth.logout(); this.init(); } });
    },
    
    bindEvents() {}
};

App.init();