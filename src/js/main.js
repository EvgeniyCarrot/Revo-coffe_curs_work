import '../css/style.css';
import CoffeeAPI from './classes/CoffeeAPI.js';
import ProductCard from './classes/ProductCard.js';
import Cart from './classes/Cart.js';
import MobileMenu from './classes/MobileMenu.js';
import ScrollSpy from './classes/ScrollSpy.js';
import Carousel from './classes/Carousel.js';
import MapService from './classes/MapService.js';

class App {
  constructor() {
    this.cart = new Cart('cart-count');
    this.productCard = new ProductCard('catalog-grid');
    this.coffeeAPI = new CoffeeAPI('coffee-day-content');
    this.mobileMenu = new MobileMenu({
      buttonId: 'burger-button',
      navId: 'header-nav',
    });
    this.scrollSpy = new ScrollSpy({
      navLinksSelector: '.header__nav-link[href^="#"]',
      activeClass: 'header__nav-link--active'
    });
    this.carousel = new Carousel({
      trackSelector: '#coffee-day-content',
      prevSelector: '#carousel-prev',
      nextSelector: '#carousel-next'
    });
    this.mapService = new MapService('yandex-map');
  }

  async init() {
    console.log('[App] Инициализация Revo Coffee...');
    this.mobileMenu.init();
    this.productCard.setAddToCartHandler((product) => this.cart.addItem(product)).init();
    this._initHeaderScroll();
    this._initSmoothScroll();
    await this.coffeeAPI.init();
    this.scrollSpy.init();
    this._initComboButtons();
    this.mapService.init();
    console.log('[App] Все компоненты инициализированы');
  }

  _initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) {
      return;
    }

    const SCROLL_THRESHOLD = 50;

    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY > SCROLL_THRESHOLD) {
          header.classList.add('header--scrolled');
        } else {
          header.classList.remove('header--scrolled');
        }
      },
      { passive: true },
    );
  }

  _initSmoothScroll() {
    const navLinks = document.querySelectorAll('.header__nav-link[href^="#"]');

    navLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') {
          return;
        }

        const targetElement = document.querySelector(targetId);
        if (!targetElement) {
          return;
        }

        event.preventDefault();

        const headerHeight = document.getElementById('header')?.offsetHeight || 72;
        const targetPosition = targetElement.offsetTop - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });
      });
    });
  }

  _initComboButtons() {
    const comboContainer = document.getElementById('combo');
    if (!comboContainer) return;
    
    comboContainer.addEventListener('click', (event) => {
      const button = event.target.closest('.combo-card__button');
      if (!button) return;
      
      const card = button.closest('.combo-card');
      const name = card.querySelector('.combo-card__name')?.textContent || 'Комбо-набор';
      const price = card.querySelector('.combo-card__price')?.textContent || '0₽';
      
      this.cart.addItem({ name, price, weight: 'Набор' });
      
      button.textContent = 'В КОРЗИНЕ';
      button.style.backgroundColor = '#2d8a4e';
      setTimeout(() => {
        button.textContent = 'ЗАКАЗАТЬ КОМБО';
        button.style.backgroundColor = '';
      }, 1500);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
