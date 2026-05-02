import coffeesData from '../../data/products.json';

class CoffeeAPI {
  static DISPLAY_COUNT = 6;

  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.isLoading = false;
    this.coffees = [];
  }
  async fetchCoffees() {
    this.isLoading = true;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      this.coffees = coffeesData.slice(0, CoffeeAPI.DISPLAY_COUNT);
      console.log('[CoffeeAPI] Данные успешно загружены из локального JSON');
      return this.coffees;
    } catch (error) {
      console.error(`[CoffeeAPI] Ошибка обработки данных: ${error.message}`);
      throw error;
    } finally {
      this.isLoading = false;
    }
  }

  async init() {
    if (!this.container) {
      console.error('[CoffeeAPI] Контейнер для рендеринга не найден');
      return;
    }

    try {
      const coffees = await this.fetchCoffees();
      this._render(coffees);
    } catch (error) {
      console.error('[CoffeeAPI] Критическая ошибка:', error);
      this._renderError();
    }
  }

  _render(coffees) {
    const loader = document.getElementById('coffee-day-loader');
    if (loader) {
      loader.remove();
    }

    const html = coffees
      .map(
        (coffee) => `
      <article class="coffee-day-card">
        <div class="coffee-day-card__image-wrapper">
          ${
            coffee.image
              ? `<img
                  src="${coffee.image}"
                  alt="${coffee.title}"
                  class="coffee-day-card__image"
                  loading="lazy"
                  onerror="this.parentElement.innerHTML='<span class=\\'coffee-day-card__placeholder-icon\\'>☕</span>'"
                />`
              : '<span class="coffee-day-card__placeholder-icon">☕</span>'
          }
        </div>
        <div class="coffee-day-card__body">
          <h3 class="coffee-day-card__title">${coffee.title}</h3>
          <p class="coffee-day-card__description">${coffee.description}</p>
          ${
            coffee.ingredients && coffee.ingredients.length > 0
              ? `<div class="coffee-day-card__ingredients">
                  ${coffee.ingredients.map((ing) => `<span class="coffee-day-card__tag">${ing}</span>`).join('')}
                </div>`
              : ''
          }
        </div>
      </article>
    `,
      )
      .join('');

    this.container.insertAdjacentHTML('beforeend', html);
    const cards = this.container.querySelectorAll('.coffee-day-card');
    cards.forEach((card, index) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      setTimeout(() => {
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 150);
    });
  }

  _renderError() {
    const loader = document.getElementById('coffee-day-loader');
    if (loader) {
      loader.remove();
    }

    this.container.innerHTML = `
      <div class="coffee-day__error">
        <p class="coffee-day__error-icon">☕</p>
        <p class="coffee-day__error-text">
          Произошла ошибка при загрузке ассортимента.
        </p>
        <button class="coffee-day__error-button" id="retry-button" type="button">
          Попробовать снова
        </button>
      </div>
    `;

    const retryButton = document.getElementById('retry-button');
    if (retryButton) {
      retryButton.addEventListener('click', () => this.init());
    }
  }
}

export default CoffeeAPI;
