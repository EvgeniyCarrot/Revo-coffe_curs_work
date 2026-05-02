export default class QuickView {
  constructor(onAddToCart) {
    this.modal = document.getElementById('quick-view-modal');
    this.onAddToCart = onAddToCart; 
    this.currentProduct = null;
    if (!this.modal) return;

    this.elements = {
      image: document.getElementById('qv-image'),
      title: document.getElementById('qv-title'),
      description: document.getElementById('qv-description'),
      origin: document.getElementById('qv-origin'),
      weight: document.getElementById('qv-weight'),
      prep: document.getElementById('qv-prep'),
      storage: document.getElementById('qv-storage'),
      price: document.getElementById('qv-price'),
      addToCartBtn: document.getElementById('qv-add-to-cart')
    };
    this._initEvents();
  }

  _initEvents() {
    const closeButtons = this.modal.querySelectorAll('[data-close]');
    closeButtons.forEach(btn => btn.addEventListener('click', () => this.close()));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal.classList.contains('is-open')) {
        this.close();
      }
    });

    if (this.elements.addToCartBtn) {
      this.elements.addToCartBtn.addEventListener('click', () => {
        if (this.currentProduct && this.onAddToCart) {
          this.onAddToCart(this.currentProduct);
          const btn = this.elements.addToCartBtn;
          const originalText = btn.textContent;
          btn.textContent = 'В КОРЗИНЕ';
          btn.style.backgroundColor = '#2d8a4e';
          setTimeout(() => {
            btn.textContent = originalText;
            btn.style.backgroundColor = '';
            this.close();
          }, 1000);
        }
      });
    }
  }

  open(data) {
    this.currentProduct = {
      name: data.title,
      price: data.price,
      weight: data.weight || '1 шт'
    };
    this.elements.image.src = data.image;
    this.elements.image.alt = data.title;
    this.elements.title.textContent = data.title;
    this.elements.description.textContent = data.description;
    this.elements.origin.textContent = data.origin;
    this.elements.weight.textContent = data.weight;
    this.elements.prep.textContent = data.prep;
    this.elements.storage.textContent = data.storage;
    this.elements.price.textContent = data.price;
    this.modal.classList.add('is-open');
    document.body.style.overflow = 'hidden'; 
  }

  close() {
    this.modal.classList.remove('is-open');
    document.body.style.overflow = ''; 
  }
}