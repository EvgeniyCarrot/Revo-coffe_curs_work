export default class Carousel {
  constructor(options) {
    this.track = document.querySelector(options.trackSelector);
    this.prevBtn = document.querySelector(options.prevSelector);
    this.nextBtn = document.querySelector(options.nextSelector);
    this.itemsCount = 0;
    this.currentIndex = 0;
    this.visibleItems = 3;

    this._init();
  }

  _init() {
    if (!this.track || !this.prevBtn || !this.nextBtn) return;

    this.prevBtn.innerHTML = '&#8592;';
    this.nextBtn.innerHTML = '&#8594;';

    this.updateConfig();
    window.addEventListener('resize', () => {
      this.updateConfig();
      this.updatePosition();
    });

    this.prevBtn.addEventListener('click', () => this.slide(-1));
    this.nextBtn.addEventListener('click', () => this.slide(1));
    
    const observer = new MutationObserver(() => {
      this.updateConfig();
      this.updatePosition();
    });
    observer.observe(this.track, { childList: true });
  }

  updateConfig() {
    const width = window.innerWidth;
    if (width <= 640) {
      this.visibleItems = 1;
    } else if (width <= 1024) {
      this.visibleItems = 2;
    } else {
      this.visibleItems = 3;
    }
  }

  slide(direction) {
    this.currentIndex += direction;
    this.updatePosition();
  }

  updatePosition() {
    const items = this.track.querySelectorAll('.coffee-day-card');
    this.itemsCount = items.length;
    if (this.itemsCount === 0) return;

    const maxIndex = Math.max(0, this.itemsCount - this.visibleItems);
    if (this.currentIndex < 0) this.currentIndex = 0;
    if (this.currentIndex > maxIndex) this.currentIndex = maxIndex;

    this.prevBtn.disabled = this.currentIndex === 0;
    this.nextBtn.disabled = this.currentIndex === maxIndex || maxIndex === 0;

    const item = items[0];
    const itemWidth = item.offsetWidth;
    const gap = parseFloat(window.getComputedStyle(this.track).gap) || 0;
    
    const offset = -(itemWidth + gap) * this.currentIndex;
    this.track.style.transform = `translateX(${offset}px)`;
  }
}
