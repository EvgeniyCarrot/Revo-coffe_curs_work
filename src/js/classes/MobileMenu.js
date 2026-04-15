class MobileMenu {
  constructor({ buttonId, navId }) {
    this.button = document.getElementById(buttonId);
    this.nav = document.getElementById(navId);
    this.isOpen = false;
    this._boundHandleKeydown = this._handleKeydown.bind(this);
  }

  init() {
    if (!this.button || !this.nav) {
      console.error('[MobileMenu] Элементы меню не найдены');
      return;
    }

    this._attachEventListeners();
    console.log('[MobileMenu] Бургер-меню инициализировано');
  }

  toggle() {
    this.isOpen ? this.close() : this.open();
  }

  open() {
    this.isOpen = true;
    this.button.classList.add('header__burger--active');
    this.button.setAttribute('aria-expanded', 'true');
    this.nav.classList.add('header__nav--open');
    document.body.classList.add('body--locked');
    document.addEventListener('keydown', this._boundHandleKeydown);
  }

  close() {
    this.isOpen = false;
    this.button.classList.remove('header__burger--active');
    this.button.setAttribute('aria-expanded', 'false');
    this.nav.classList.remove('header__nav--open');
    document.body.classList.remove('body--locked');
    document.removeEventListener('keydown', this._boundHandleKeydown);
  }

  _attachEventListeners() {
    this.button.addEventListener('click', () => this.toggle());

    const navLinks = this.nav.querySelectorAll('.header__nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (this.isOpen) {
          this.close();
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (
        this.isOpen &&
        !this.nav.contains(event.target) &&
        !this.button.contains(event.target)
      ) {
        this.close();
      }
    });
  }

  _handleKeydown(event) {
    if (event.key === 'Escape' && this.isOpen) {
      this.close();
      this.button.focus();
    }
  }
}

export default MobileMenu;
