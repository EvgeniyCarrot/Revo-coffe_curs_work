import '../css/style.css';
import CoffeeAPI from './classes/CoffeeAPI.js';
import ProductCard from './classes/ProductCard.js';
import Cart from './classes/Cart.js';
import MobileMenu from './classes/MobileMenu.js';
import ScrollSpy from './classes/ScrollSpy.js';
import Carousel from './classes/Carousel.js';
import MapService from './classes/MapService.js';
import QuickView from './classes/QuickView.js';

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
    this.quickView = new QuickView((product) => this.cart.addItem(product));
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
    this._initGiftsetModal();
    this._initCatalogModals();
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

  _initGiftsetModal() {
    const giftsetBtn = document.querySelector('.giftset__button');
    if (!giftsetBtn) return;

    const giftsetData = {
      image: 'public/cards-images/Best-of-all.png',
      title: 'Подарочный набор Premium',
      description: 'Роскошный подарочный набор для особых случаев. Деревянная шкатулка ручной работы с 4 видами отборного кофе, фином для заваривания и керамической чашкой — всё в изысканном дизайне.',
      origin: 'Провинция Даклак, Вьетнам',
      weight: '1000 г (4 уп. по 250 г)',
      prep: 'Заваривание через традиционный вьетнамский фин (идет в комплекте).',
      storage: 'Хранить в сухом месте при температуре до 25°C. Избегать попадания прямых солнечных лучей.',
      price: '2500₽'
    };

    giftsetBtn.addEventListener('click', () => {
      this.quickView.open(giftsetData);
    });
  }

  _initCatalogModals() {
    const catalogGrid = document.getElementById('catalog-grid');
    if (!catalogGrid) return;

    const extendedData = {
      'REVO Morning': {
        description: 'Пробуждающий бленд с приятной горчинкой и сладким послевкусием. Цветочный аромат делает его идеальным выбором для начала дня.',
        origin: 'Провинция Ламдонг, Вьетнам',
        prep: 'Подходит для френч-пресса, капельной кофеварки и заваривания прямо в чашке.',
        storage: 'Хранить в сухом прохладном месте, в плотно закрытой упаковке.'
      },
      'REVO Origin': {
        description: 'Фирменный кофе оригинальной тёмной обжарки. Раскрывается плотным, насыщенным вкусом с благородным ароматом тёмного шоколада.',
        origin: 'Провинция Даклак, Вьетнам',
        prep: 'Идеален для эспрессо-машины и традиционного вьетнамского фина.',
        storage: 'Хранить при температуре до 25°C, избегать попадания воздуха и прямых лучей.'
      },
      'REVO Natural': {
        description: 'Ультра-крепкий кофе натуральной обработки. Ярко выраженные древесно-карамельные ноты подарят мощный заряд энергии.',
        origin: 'Провинция Шонла, Вьетнам',
        prep: 'Традиционный вьетнамский фин или гейзерная кофеварка (мока).',
        storage: 'Хранить в защищенном от света месте в герметичной таре.'
      },
      'REVO Honey': {
        description: '100% Арабика медовой обработки (Honey process). Отличается исключительно мягким вкусом, фруктовым ароматом и естественной сладостью.',
        origin: 'Далат, Вьетнам',
        prep: 'Рекомендуется для пуровера (V60), аэропресса или кемекса.',
        storage: 'Хранить в герметичной таре, беречь от влаги.'
      }
    };

    catalogGrid.addEventListener('click', (event) => {
      const detailButton = event.target.closest('.product-card__button--detail');
      if (!detailButton) return;

      const card = detailButton.closest('.product-card');
      const title = card.querySelector('.product-card__name').textContent;
      const price = card.querySelector('.product-card__price').textContent;
      const weight = card.querySelector('.product-card__weight').textContent;
      const image = card.querySelector('.product-card__image').src;
      const extra = extendedData[title] || {
        description: card.querySelector('.product-card__flavor').textContent,
        origin: 'Вьетнам',
        prep: 'Любой удобный способ заваривания.',
        storage: 'Хранить в сухом прохладном месте.'
      };
      const productData = {
        title: title,
        price: price, 
        weight: weight,
        image: image,
        description: extra.description,
        origin: extra.origin,
        prep: extra.prep,
        storage: extra.storage
      };

      this.quickView.open(productData);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
