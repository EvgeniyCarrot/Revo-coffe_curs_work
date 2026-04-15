class Cart {
  static STORAGE_KEY = 'revo_coffee_cart';
  constructor(countElementId) {
    this.countElement = document.getElementById(countElementId);
    this.items = this._loadFromStorage();

    this.modal = document.getElementById('cart-modal');
    this.modalOverlay = document.getElementById('cart-modal-overlay');
    this.modalClose = document.getElementById('cart-modal-close');
    this.itemsList = document.getElementById('cart-items-list');
    this.totalValue = document.getElementById('cart-total-value');
    this.clearButton = document.getElementById('cart-clear-button');
    this.cartButton = document.getElementById('cart-button');

    this._initModal();
    this._updateUI();
  }

  _initModal() {
    if (this.cartButton) {
      this.cartButton.addEventListener('click', () => this.openModal());
    }
    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => this.closeModal());
    }
    if (this.modalOverlay) {
      this.modalOverlay.addEventListener('click', () => this.closeModal());
    }
    if (this.clearButton) {
      this.clearButton.addEventListener('click', () => this.clear());
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal?.classList.contains('modal--active')) {
        this.closeModal();
      }
    });
  }

  openModal() {
    if (this.modal) {
      this.modal.classList.add('modal--active');
      this.modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('body--locked');
      this.renderCartItems();
    }
  }

  closeModal() {
    if (this.modal) {
      this.modal.classList.remove('modal--active');
      this.modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('body--locked');
    }
  }

  addItem(product) {
    const existingItem = this.items.find((item) => item.name === product.name);

    if (existingItem) {
      existingItem.quantity = (existingItem.quantity || 1) + 1;
      console.log(`[Cart] Увеличено количество: ${product.name} (${existingItem.quantity})`);
    } else {
      this.items.push({ ...product, quantity: 1 });
      console.log(`[Cart] Добавлен новый товар: ${product.name}`);
    }

    this._saveToStorage();
    this._updateUI();
    this._animateCounter();
    if (this.modal?.classList.contains('modal--active')) {
      this.renderCartItems();
    }
  }

  removeItem(productName) {
    const index = this.items.findIndex((item) => item.name === productName);

    if (index === -1) {
      console.warn(`[Cart] Товар "${productName}" не найден в корзине`);
      return false;
    }

    this.items.splice(index, 1);
    this._saveToStorage();
    this._updateUI();
    if (this.modal?.classList.contains('modal--active')) {
      this.renderCartItems();
    }
    console.log(`[Cart] Удалён товар: ${productName}`);
    return true;
  }

  updateQuantity(productName, delta) {
    const item = this.items.find(i => i.name === productName);
    if (item) {
      item.quantity = (item.quantity || 1) + delta;
      if (item.quantity <= 0) {
        this.removeItem(productName);
      } else {
        this._saveToStorage();
        this._updateUI();
        this.renderCartItems();
      }
    }
  }

  getTotalCount() {
    return this.items.reduce((total, item) => total + (item.quantity || 1), 0);
  }

  clear() {
    this.items = [];
    this._saveToStorage();
    this._updateUI();
    if (this.modal?.classList.contains('modal--active')) {
      this.renderCartItems();
    }
    console.log('[Cart] Корзина очищена');
  }

  renderCartItems() {
    if (!this.itemsList || !this.totalValue) return;

    if (this.items.length === 0) {
      this.itemsList.innerHTML = '<p class=\"cart-modal__empty\">Ваша корзина пуста</p>';
      this.totalValue.textContent = '0₽';
      return;
    }

    let total = 0;
    this.itemsList.innerHTML = this.items.map(item => {
      const priceVal = parseInt(item.price.replace(/[^\d]/g, ''), 10) || 0;
      total += priceVal * item.quantity;
      return `
        <div class="cart-item">
          <div class="cart-item__info">
            <span class="cart-item__name">${item.name}</span>
            <span class="cart-item__price">${item.price}</span>
            <span class="cart-item__meta">${item.weight || item.flavor || ''}</span>
          </div>
          <div class="cart-item__controls">
            <button class="cart-item__btn" data-action="decrease" data-name="${item.name}">-</button>
            <span class="cart-item__quantity">${item.quantity}</span>
            <button class="cart-item__btn" data-action="increase" data-name="${item.name}">+</button>
          </div>
        </div>
      `;
    }).join('');
    this.totalValue.textContent = `${total.toLocaleString('ru-RU')}₽`;
    this.itemsList.querySelectorAll('.cart-item__btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        const name = e.target.getAttribute('data-name');
        if (action === 'increase') {
          this.updateQuantity(name, 1);
        } else if (action === 'decrease') {
          this.updateQuantity(name, -1);
        }
      });
    });
  }

  _loadFromStorage() {
    try {
      const data = localStorage.getItem(Cart.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.warn('[Cart] Ошибка чтения localStorage:', error.message);
      return [];
    }
  }

  _saveToStorage() {
    try {
      localStorage.setItem(Cart.STORAGE_KEY, JSON.stringify(this.items));
    } catch (error) {
      console.warn('[Cart] Ошибка записи в localStorage:', error.message);
    }
  }

  _updateUI() {
    if (!this.countElement) {
      return;
    }

    const count = this.getTotalCount();
    this.countElement.textContent = count;
    this.countElement.style.display = count > 0 ? 'flex' : 'none';
  }
  _animateCounter() {
    if (!this.countElement) {
      return;
    }

    this.countElement.style.transform = 'translate(25%, -25%) scale(1.4)';
    setTimeout(() => {
      this.countElement.style.transition = 'transform 0.3s ease';
      this.countElement.style.transform = 'translate(25%, -25%) scale(1)';
    }, 200);
  }
}

export default Cart;
