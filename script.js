// Estado global da aplicação
let cart = [];
let isCartOpen = false;

// Aguarda o carregamento completo da página
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Inicialização da aplicação
function initializeApp() {
    setupEventListeners();
    loadCartFromStorage();
    updateCartDisplay();
    setupFormValidation();
}

// Configuração dos event listeners
function setupEventListeners() {
    // Filtros do menu
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => filterMenu(btn.dataset.category));
    });

    // Formulário de checkout
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    }

    // Opções de pagamento
    const paymentOptions = document.querySelectorAll('input[name="paymentMethod"]');
    paymentOptions.forEach(option => {
        option.addEventListener('change', handlePaymentMethodChange);
    });

    // CEP lookup
    const cepInput = document.getElementById('cep');
    if (cepInput) {
        cepInput.addEventListener('blur', lookupCEP);
    }

    // Overlay para fechar modais
    const overlay = document.getElementById('overlay');
    if (overlay) {
        overlay.addEventListener('click', closeAllModals);
    }
}

// Filtrar itens do menu
function filterMenu(category) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    // Atualizar botões ativos
    filterBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-category="${category}"]`).classList.add('active');

    // Filtrar itens
    menuItems.forEach(item => {
        const itemCategory = item.dataset.category;
        if (category === 'all' || itemCategory === category) {
            item.style.display = 'block';
            item.style.animation = 'fadeIn 0.5s ease-out';
        } else {
            item.style.display = 'none';
        }
    });
}

// Adicionar item ao carrinho
function addToCart(id, name, price, image) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
    }

    updateCartDisplay();
    saveCartToStorage();
    showNotification(`${name} adicionado ao carrinho!`, 'success');
    
    // Efeito visual no botão
    const button = event.target;
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 150);
}

// Remover item do carrinho
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartDisplay();
    saveCartToStorage();
    showNotification('Item removido do carrinho', 'info');
}

// Atualizar quantidade do item
function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            updateCartDisplay();
            saveCartToStorage();
        }
    }
}

// Atualizar exibição do carrinho
function updateCartDisplay() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartFooter = document.getElementById('cartFooter');

    // Contar total de itens
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Calcular total
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        cartFooter.style.display = 'none';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button class="remove-item" onclick="removeFromCart(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        cartFooter.style.display = 'block';
    }

    cartTotal.textContent = totalPrice.toFixed(2);
}

// Toggle do carrinho
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');

    isCartOpen = !isCartOpen;

    if (isCartOpen) {
        cartSidebar.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    } else {
        cartSidebar.classList.remove('active');
        overlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

// Prosseguir para checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Adicione itens ao carrinho primeiro!', 'warning');
        return;
    }

    const modal = document.getElementById('checkoutModal');
    const overlay = document.getElementById('overlay');
    
    modal.classList.add('active');
    overlay.classList.add('active');
    
    updateOrderSummary();
    
    // Fechar carrinho
    toggleCart();
}

// Atualizar resumo do pedido
function updateOrderSummary() {
    const orderSummary = document.getElementById('orderSummary');
    const modalTotal = document.getElementById('modalTotal');

    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    orderSummary.innerHTML = cart.map(item => `
        <div class="summary-item">
            <span>${item.quantity}x ${item.name}</span>
            <span>R$ ${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');

    modalTotal.textContent = totalPrice.toFixed(2);
}

// Fechar checkout
function closeCheckout() {
    const modal = document.getElementById('checkoutModal');
    const overlay = document.getElementById('overlay');
    
    modal.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Fechar todos os modais
function closeAllModals() {
    closeCheckout();
    if (isCartOpen) {
        toggleCart();
    }
}

// Manipular mudança de método de pagamento
function handlePaymentMethodChange(event) {
    const changeGroup = document.getElementById('changeGroup');
    
    if (event.target.value === 'dinheiro') {
        changeGroup.style.display = 'block';
    } else {
        changeGroup.style.display = 'none';
    }
}

// Buscar CEP
async function lookupCEP(event) {
    const cep = event.target.value.replace(/\D/g, '');
    
    if (cep.length !== 8) return;

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (!data.erro) {
            document.getElementById('street').value = data.logradouro;
            document.getElementById('neighborhood').value = data.bairro;
            document.getElementById('city').value = data.localidade;
        } else {
            showNotification('CEP não encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        showNotification('Erro ao buscar CEP', 'error');
    }
}

// Validação do formulário
function setupFormValidation() {
    const inputs = document.querySelectorAll('input[required], textarea[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();

    clearFieldError(event);

    if (!value) {
        showFieldError(field, 'Este campo é obrigatório');
        return false;
    }

    // Validações específicas
    switch (field.type) {
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                showFieldError(field, 'Email inválido');
                return false;
            }
            break;
        
        case 'tel':
            const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
            if (!phoneRegex.test(value)) {
                showFieldError(field, 'Telefone inválido. Use o formato (11) 99999-9999');
                return false;
            }
            break;
    }

    return true;
}

function showFieldError(field, message) {
    field.style.borderColor = 'var(--danger-color)';
    
    let errorDiv = field.parentNode.querySelector('.field-error');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.style.color = 'var(--danger-color)';
        errorDiv.style.fontSize = '0.8rem';
        errorDiv.style.marginTop = '0.25rem';
        field.parentNode.appendChild(errorDiv);
    }
    
    errorDiv.textContent = message;
}

function clearFieldError(event) {
    const field = event.target;
    field.style.borderColor = 'var(--border-color)';
    
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// Submissão do formulário de checkout
function handleCheckoutSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
        showNotification('Por favor, corrija os erros no formulário', 'error');
        return;
    }

    const formData = new FormData(event.target);
    const paymentMethod = formData.get('paymentMethod');
    
    const orderData = {
        customer: {
            name: formData.get('customerName'),
            phone: formData.get('customerPhone')
        },
        address: {
            cep: formData.get('cep'),
            street: formData.get('street'),
            number: formData.get('number'),
            complement: formData.get('complement'),
            neighborhood: formData.get('neighborhood'),
            city: formData.get('city')
        },
        payment: {
            method: paymentMethod,
            changeFor: formData.get('changeFor')
        },
        observations: formData.get('observations'),
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    };

    // Se for PIX Agora, mostrar modal do QR Code
    if (paymentMethod === 'pix-agora') {
        showPixModal(orderData);
    } else {
        // Para outros métodos, enviar direto para WhatsApp
        sendToWhatsApp(orderData);
    }
}

// Validar formulário completo
function validateForm() {
    const requiredFields = document.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });

    // Verificar se método de pagamento foi selecionado
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
    if (!paymentMethod) {
        showNotification('Selecione uma forma de pagamento', 'error');
        isValid = false;
    }

    return isValid;
}

// Enviar pedido para WhatsApp
function sendToWhatsApp(orderData) {
    const whatsappNumber = '5511999998888'; // Número do restaurante
    
    let message = `🍽️ *NOVO PEDIDO - Delícia Express*\n\n`;
    
    // Dados do cliente
    message += `👤 *Cliente:* ${orderData.customer.name}\n`;
    message += `📱 *Telefone:* ${orderData.customer.phone}\n\n`;
    
    // Endereço de entrega
    message += `📍 *Endereço de Entrega:*\n`;
    message += `${orderData.address.street}, ${orderData.address.number}`;
    if (orderData.address.complement) {
        message += ` - ${orderData.address.complement}`;
    }
    message += `\n${orderData.address.neighborhood} - ${orderData.address.city}\n`;
    message += `CEP: ${orderData.address.cep}\n\n`;
    
    // Itens do pedido
    message += `🛒 *Itens do Pedido:*\n`;
    orderData.items.forEach(item => {
        message += `• ${item.quantity}x ${item.name} - R$ ${(item.price * item.quantity).toFixed(2)}\n`;
    });
    
    // Total
    message += `\n💰 *Total: R$ ${orderData.total.toFixed(2)}*\n\n`;
    
    // Forma de pagamento
    message += `💳 *Pagamento:* `;
    switch (orderData.payment.method) {
        case 'dinheiro':
            message += 'Dinheiro';
            if (orderData.payment.changeFor) {
                message += ` (Troco para R$ ${parseFloat(orderData.payment.changeFor).toFixed(2)})`;
            }
            break;
        case 'cartao':
            message += 'Cartão';
            break;
        case 'pix-agora':
            message += 'PIX (Pago na hora)';
            break;
        case 'pix-entrega':
            message += 'PIX na entrega';
            break;
    }
    message += '\n\n';
    
    // Observações
    if (orderData.observations) {
        message += `📝 *Observações:* ${orderData.observations}\n\n`;
    }
    
    message += `⏰ *Pedido realizado em:* ${new Date().toLocaleString('pt-BR')}\n\n`;
    message += `Obrigado pela preferência! 😊`;

    // Codificar mensagem para URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

    // Abrir WhatsApp
    window.open(whatsappURL, '_blank');

    // Limpar carrinho e fechar modal
    cart = [];
    updateCartDisplay();
    saveCartToStorage();
    closeCheckout();
    
    showNotification('Pedido enviado para o WhatsApp!', 'success');
    
    // Reset do formulário
    document.getElementById('checkoutForm').reset();
}

// Sistema de notificações
function showNotification(message, type = 'info') {
    // Remove notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Cria nova notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db'
    };

    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;

    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 1rem;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 4000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        font-weight: 500;
    `;

    document.body.appendChild(notification);

    // Event listener para fechar
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    });

    // Remove automaticamente após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Salvar carrinho no localStorage
function saveCartToStorage() {
    localStorage.setItem('deliciaExpressCart', JSON.stringify(cart));
}

// Carregar carrinho do localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('deliciaExpressCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Scroll suave para o menu
function scrollToMenu() {
    document.getElementById('menu').scrollIntoView({
        behavior: 'smooth'
    });
}

// Formatação de campos
document.addEventListener('DOMContentLoaded', function() {
    // Máscara para CEP
    const cepInput = document.getElementById('cep');
    if (cepInput) {
        cepInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
            e.target.value = value;
        });
    }

    // Máscara para telefone
    const phoneInput = document.getElementById('customerPhone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{4})(\d)/, '$1-$2');
            value = value.replace(/(\d{4})-(\d)(\d{4})/, '$1$2-$3');
            e.target.value = value;
        });
    }
});

// Adicionar estilos CSS dinâmicos
const dynamicStyles = document.createElement('style');
dynamicStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    }

    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .field-error {
        color: var(--danger-color);
        font-size: 0.8rem;
        margin-top: 0.25rem;
    }
`;

document.head.appendChild(dynamicStyles);

console.log('🍽️ Delícia Express - Sistema de Pedidos carregado com sucesso!');



// ===== FUNCIONALIDADES PIX =====

// Variáveis globais para PIX
let pixTimer = null;
let pixTimeRemaining = 900; // 15 minutos em segundos
let currentOrderData = null;

// Mostrar modal do PIX
function showPixModal(orderData) {
    currentOrderData = orderData;
    const modal = document.getElementById('pixModal');
    const overlay = document.getElementById('overlay');
    
    modal.classList.add('active');
    overlay.classList.add('active');
    
    // Fechar modal de checkout
    closeCheckout();
    
    // Gerar QR Code
    generatePixQRCode(orderData);
    
    // Iniciar timer
    startPixTimer();
    
    showNotification('QR Code PIX gerado! Escaneie para pagar.', 'info');
}

// Fechar modal do PIX
function closePixModal() {
    const modal = document.getElementById('pixModal');
    const overlay = document.getElementById('overlay');
    
    modal.classList.remove('active');
    overlay.classList.remove('active');
    
    // Parar timer
    if (pixTimer) {
        clearInterval(pixTimer);
        pixTimer = null;
    }
    
    // Reset timer
    pixTimeRemaining = 900;
    
    // Limpar QR Code
    document.getElementById('qrcode').innerHTML = '';
}

// Gerar QR Code do PIX
function generatePixQRCode(orderData) {
    const pixAmount = document.getElementById('pixAmount');
    const pixKey = document.getElementById('pixKey');
    const pixCopyPaste = document.getElementById('pixCopyPaste');
    const qrCodeContainer = document.getElementById('qrcode');
    
    // Atualizar informações
    pixAmount.textContent = orderData.total.toFixed(2);
    
    // Gerar código PIX (simulado - em produção usar API real)
    const pixCode = generatePixCode(orderData);
    pixCopyPaste.value = pixCode;
    
    // Limpar container anterior
    qrCodeContainer.innerHTML = '';
    
    // Gerar QR Code
    QRCode.toCanvas(qrCodeContainer, pixCode, {
        width: 200,
        height: 200,
        color: {
            dark: '#2c3e50',
            light: '#ffffff'
        },
        margin: 2
    }, function (error) {
        if (error) {
            console.error('Erro ao gerar QR Code:', error);
            showNotification('Erro ao gerar QR Code', 'error');
        } else {
            // Adicionar animação
            const container = document.querySelector('.qr-code-container');
            container.classList.add('generated');
        }
    });
}

// Gerar código PIX (simulado)
function generatePixCode(orderData) {
    // Em produção, isso seria gerado por uma API real do banco
    // Este é apenas um exemplo para demonstração
    const pixKey = 'delicia.express@email.com';
    const amount = orderData.total.toFixed(2);
    const merchantName = 'DELICIA EXPRESS';
    const merchantCity = 'SAO PAULO';
    const txId = generateTxId();
    
    // Formato simplificado do PIX (em produção usar biblioteca oficial)
    const pixData = {
        pixKey: pixKey,
        amount: amount,
        merchantName: merchantName,
        merchantCity: merchantCity,
        txId: txId,
        description: `Pedido Delicia Express - ${orderData.customer.name}`
    };
    
    // Simular código PIX (em produção seria o BR Code real)
    return `00020126580014br.gov.bcb.pix0136${pixKey}0208${txId}5204000053039865802BR5913${merchantName}6009${merchantCity}62070503***6304`;
}

// Gerar ID da transação
function generateTxId() {
    return 'DE' + Date.now().toString().slice(-8) + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// Iniciar timer do PIX
function startPixTimer() {
    const timerElement = document.getElementById('pixTimer');
    
    pixTimer = setInterval(() => {
        pixTimeRemaining--;
        
        const minutes = Math.floor(pixTimeRemaining / 60);
        const seconds = pixTimeRemaining % 60;
        
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (pixTimeRemaining <= 0) {
            clearInterval(pixTimer);
            expirePixCode();
        }
    }, 1000);
}

// Expirar código PIX
function expirePixCode() {
    const modalBody = document.querySelector('.pix-modal-body');
    modalBody.innerHTML = `
        <div class="pix-expired">
            <i class="fas fa-clock" style="font-size: 4rem; color: var(--warning-color); margin-bottom: 1rem;"></i>
            <h4 style="color: var(--warning-color); margin-bottom: 1rem;">QR Code Expirado</h4>
            <p style="margin-bottom: 2rem;">O tempo para pagamento expirou. Gere um novo QR Code para continuar.</p>
            <button class="btn-primary" onclick="regeneratePixCode()">
                <i class="fas fa-refresh"></i> Gerar Novo QR Code
            </button>
        </div>
    `;
    
    showNotification('QR Code PIX expirado. Gere um novo código.', 'warning');
}

// Regenerar código PIX
function regeneratePixCode() {
    if (currentOrderData) {
        pixTimeRemaining = 900; // Reset para 15 minutos
        
        // Restaurar conteúdo original do modal
        location.reload(); // Simplificado - em produção, restaurar o HTML original
    }
}

// Copiar código PIX
function copyPixCode() {
    const pixCopyPaste = document.getElementById('pixCopyPaste');
    const copyBtn = document.querySelector('.btn-copy');
    
    pixCopyPaste.select();
    pixCopyPaste.setSelectionRange(0, 99999); // Para mobile
    
    try {
        document.execCommand('copy');
        
        // Feedback visual
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copiado!';
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copiar';
        }, 2000);
        
        showNotification('Código PIX copiado!', 'success');
    } catch (err) {
        console.error('Erro ao copiar:', err);
        showNotification('Erro ao copiar código', 'error');
    }
}

// Confirmar pagamento PIX
function confirmPixPayment() {
    if (!currentOrderData) return;
    
    // Mostrar estado de sucesso
    const modalBody = document.querySelector('.pix-modal-body');
    modalBody.innerHTML = `
        <div class="pix-success">
            <i class="fas fa-check-circle success-icon"></i>
            <h4>Pagamento Confirmado!</h4>
            <p>Seu pedido foi recebido e será preparado em breve.</p>
            <button class="btn-primary" onclick="finalizePix()">
                <i class="fas fa-check"></i> Finalizar
            </button>
        </div>
    `;
    
    // Parar timer
    if (pixTimer) {
        clearInterval(pixTimer);
        pixTimer = null;
    }
    
    showNotification('Pagamento PIX confirmado!', 'success');
}

// Finalizar processo PIX
function finalizePix() {
    if (currentOrderData) {
        // Enviar para WhatsApp com status de pago
        currentOrderData.payment.status = 'paid';
        sendToWhatsApp(currentOrderData);
    }
    
    // Fechar modal
    closePixModal();
    
    // Limpar carrinho
    cart = [];
    updateCartDisplay();
    saveCartToStorage();
    
    // Reset formulário
    document.getElementById('checkoutForm').reset();
}

// Atualizar função closeAllModals para incluir PIX
const originalCloseAllModals = closeAllModals;
closeAllModals = function() {
    originalCloseAllModals();
    
    // Verificar se modal PIX está aberto
    const pixModal = document.getElementById('pixModal');
    if (pixModal && pixModal.classList.contains('active')) {
        closePixModal();
    }
};

console.log('🔄 Funcionalidades PIX carregadas com sucesso!');

