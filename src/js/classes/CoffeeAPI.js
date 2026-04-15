import fallbackData from '../../data/products.json';
class CoffeeAPI {
  static API_URL = 'https://api.sampleapis.com/coffee/hot';
  static REQUEST_TIMEOUT = 5000;
  static DISPLAY_COUNT = 6;
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.isLoading = false;
    this.coffees = [];
  }
  async fetchCoffees() {
    this.isLoading = true;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CoffeeAPI.REQUEST_TIMEOUT);

      const response = await fetch(CoffeeAPI.API_URL, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      this.coffees = this._normalizeAPIData(data);
      console.log('[CoffeeAPI] Данные успешно загружены из внешнего API');
    } catch (error) {
      console.warn(`[CoffeeAPI] Ошибка загрузки из API: ${error.message}`);
      console.log('[CoffeeAPI] Загрузка fallback данных из локального JSON...');
      this.coffees = this._loadFallbackData();
    } finally {
      this.isLoading = false;
    }

    return this.coffees;
  }

  _normalizeAPIData(rawData) {
    if (!Array.isArray(rawData)) {
      console.warn('[CoffeeAPI] Получены некорректные данные, используем fallback');
      return this._loadFallbackData();
    }

    return rawData.slice(0, CoffeeAPI.DISPLAY_COUNT).map((item) => ({
      id: item.id || Math.random(),
      title: item.title || 'Unknown Coffee',
      description: item.description || 'Описание отсутствует',
      ingredients: item.ingredients || [],
      image: item.image || null,
    }));
  }

  _loadFallbackData() {
    console.log('[CoffeeAPI] Используются локальные моковые данные');
    return fallbackData.slice(0, CoffeeAPI.DISPLAY_COUNT);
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
          Не удалось загрузить данные. Проверьте подключение к интернету.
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
