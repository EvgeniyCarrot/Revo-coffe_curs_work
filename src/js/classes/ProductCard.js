class ProductCard {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.onAddToCart = null;
  }

  init() {
    if (!this.container) {
      console.error('[ProductCard] Контейнер каталога не найден');
      return;
    }

    this._attachEventListeners();
    this._initScrollAnimations();
    console.log('[ProductCard] Карточки товаров инициализированы');
  }

  setAddToCartHandler(callback) {
    this.onAddToCart = callback;
    return this;
  }

  _attachEventListeners() {
    this.container.addEventListener('click', (event) => {
      const buyButton = event.target.closest('.product-card__button--buy');
      const detailButton = event.target.closest('.product-card__button--detail');

      if (buyButton) {
        this._handleBuy(buyButton);
      }

      if (detailButton) {
        this._handleDetail(detailButton);
      }
    });
  }

  _handleBuy(button) {
    const card = button.closest('.product-card');
    if (!card) {
      return;
    }

    const productData = this._extractProductData(card);
    button.textContent = 'В КОРЗИНЕ';
    button.style.backgroundColor = '#2d8a4e';
    setTimeout(() => {
      button.textContent = 'КУПИТЬ';
      button.style.backgroundColor = '';
    }, 1500);

    console.log('[ProductCard] Товар добавлен в корзину:', productData.name);

    if (typeof this.onAddToCart === 'function') {
      this.onAddToCart(productData);
    }
  }

  _handleDetail(button) {
    const card = button.closest('.product-card');
    if (!card) {
      return;
    }

    const productData = this._extractProductData(card);
    console.log('[ProductCard] 📋 Просмотр деталей товара:', productData);
    card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
    card.style.transform = 'scale(1.02)';
    card.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.18)';
    setTimeout(() => {
      card.style.transform = '';
      card.style.boxShadow = '';
    }, 600);
  }

  _extractProductData(card) {
    return {
      name: card.querySelector('.product-card__name')?.textContent || 'Unknown',
      price: card.querySelector('.product-card__price')?.textContent || '0₽',
      flavor: card.querySelector('.product-card__flavor')?.textContent || '',
      weight: card.querySelector('.product-card__weight')?.textContent || '',
    };
  }

  _initScrollAnimations() {
    const cards = this.container.querySelectorAll('.product-card');

    if (!('IntersectionObserver' in window)) {
      cards.forEach((card) => {
        card.style.opacity = '1';
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      },
    );

    cards.forEach((card, index) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
      card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
      observer.observe(card);
    });
  }
}

export default ProductCard;
