export default class ScrollSpy {

  constructor(options) {
    this.navLinks = document.querySelectorAll(options.navLinksSelector);
    this.activeClass = options.activeClass || 'active';
    this.sections = [];
    this.observer = null;
  }

  init() {
    if (!this.navLinks.length) return;

    this.navLinks.forEach(link => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#') {
        const section = document.querySelector(targetId);
        if (section) {
          this.sections.push({ link, section });
        }
      }
    });

    const options = {
      root: null,
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this._updateActiveLink(entry.target);
        }
      });
    }, options);

    this.sections.forEach(({ section }) => {
      this.observer.observe(section);
    });
  }

  _updateActiveLink(activeSection) {
    this.navLinks.forEach(link => link.classList.remove(this.activeClass));
    const activeObj = this.sections.find(({ section }) => section === activeSection);
    if (activeObj) {
      activeObj.link.classList.add(this.activeClass);
    }
  }
}
