// ==================== SALES MODULE ====================

const Inventory = {
    products: [
        { id: 'AGUA500', name: 'Agua 500ml', price: 35, stock: 48, icon: 'fa-bottle-water', category: 'Bebidas', active: true, inventariable: true },
        { id: 'PLATO01', name: 'Plato del día', price: 250, stock: 0, icon: 'fa-utensils', category: 'Platos', active: true, inventariable: true },
        { id: 'REF355', name: 'Refresco 355ml', price: 60, stock: 24, icon: 'fa-cola', category: 'Bebidas', active: true, inventariable: true },
        { id: 'CAFE001', name: 'Café Americano', price: 45, stock: 30, icon: 'fa-mug-hot', category: 'Bebidas', active: true, inventariable: true },
        { id: 'ENSAL01', name: 'Ensalada César', price: 120, stock: 15, icon: 'fa-leaf', category: 'Platos', active: true, inventariable: true },
        { id: 'PIZZA01', name: 'Pizza Margarita', price: 180, stock: 10, icon: 'fa-pizza-slice', category: 'Platos', active: true, inventariable: true },
        { id: 'POSTRE1', name: 'Postre del día', price: 65, stock: 12, icon: 'fa-cake-candles', category: 'Postres', active: true, inventariable: true },
        { id: 'CERVEZA', name: 'Cerveza', price: 55, stock: 35, icon: 'fa-beer', category: 'Bebidas', active: true, inventariable: true },
        { id: 'HAMBURG', name: 'Hamburguesa', price: 95, stock: 18, icon: 'fa-hamburger', category: 'Platos', active: true, inventariable: true },
        { id: 'PAPAS01', name: 'Papas fritas', price: 45, stock: 25, icon: 'fa-french-fries', category: 'Acompañamientos', active: true, inventariable: true },
        { id: 'COMBO01', name: 'Combo Familiar', price: 350, stock: 5, icon: 'fa-box', category: 'Combos', active: true, inventariable: true },
        { id: 'SERVICIO', name: 'Servicio de Mesa', price: 0, stock: 0, icon: 'fa-chair', category: 'Servicios', active: true, inventariable: false }
    ],

    getProducts() {
        return [...this.products];
    },

    getProduct(id) {
        return this.products.find(p => p.id === id);
    },

    updateStock(productId, quantity) {
        const product = this.getProduct(productId);
        if (product && product.inventariable !== false) {
            product.stock = Math.max(0, product.stock - quantity);
            this.saveToStorage();
        }
    },

    saveToStorage() {
        localStorage.setItem('pos_inventory', JSON.stringify(this.products));
    },

    loadFromStorage() {
        const saved = localStorage.getItem('pos_inventory');
        if (saved) {
            try {
                this.products = JSON.parse(saved);
            } catch (e) {
                console.error('Error loading inventory');
            }
        }
    }
};

const Sales = {
    cart: [],

    addToCart(product, quantity = 1) {
        const existing = this.cart.find(item => item.id === product.id);
        
        if (existing) {
            existing.quantity += quantity;
            existing.subtotal = existing.quantity * existing.price;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                subtotal: product.price * quantity,
                icon: product.icon
            });
        }
        
        return this.cart;
    },

    removeFromCart(index) {
        this.cart.splice(index, 1);
        return this.cart;
    },

    updateQuantity(index, quantity) {
        if (quantity <= 0) {
            this.removeFromCart(index);
        } else {
            const item = this.cart[index];
            item.quantity = quantity;
            item.subtotal = item.price * quantity;
        }
        return this.cart;
    },

    getTotal() {
        return this.cart.reduce((sum, item) => sum + item.subtotal, 0);
    },

    getItemCount() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },

    clearCart() {
        this.cart = [];
    },

    processSale(paymentMethod, receivedAmount = null) {
        if (this.cart.length === 0) {
            throw new Error('El carrito está vacío');
        }
        
        const total = this.getTotal();
        
        if (paymentMethod === 'cash' && receivedAmount && receivedAmount < total) {
            throw new Error('El monto recibido es insuficiente');
        }
        
        const change = paymentMethod === 'cash' && receivedAmount ? receivedAmount - total : 0;
        
        const sale = {
            items: this.cart.map(item => ({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            total: total,
            paymentMethod: paymentMethod,
            receivedAmount: paymentMethod === 'cash' ? receivedAmount : total,
            change: change
        };
        
        // Update inventory
        this.cart.forEach(item => {
            Inventory.updateStock(item.id, item.quantity);
        });
        
        // Add to cashier
        Cashier.addTransaction(sale);
        
        this.clearCart();
        
        return { sale, change };
    }
};

// Inicializar
Inventory.loadFromStorage();