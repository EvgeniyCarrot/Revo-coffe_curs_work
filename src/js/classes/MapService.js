class MapService {
  constructor(containerId) {
    this.containerId = containerId;
    this.map = null;
    this.selector = document.getElementById('address-selector');
    
    this.mockLocations = [
      { id: 1, address: "Ленинградский проспект, д. 62", metro: "Аэропорт", phone: "+7 (495) 111-11-11", workHours: "08:00 – 22:00", coords: [55.800314, 37.531776], hasRevoCoffee: true },
      { id: 2, address: "Таганская улица, д. 1", metro: "Таганская", phone: "+7 (495) 222-22-22", workHours: "09:00 – 23:00", coords: [55.741213, 37.655955], hasRevoCoffee: false },
      { id: 3, address: "Проспект Мира, д. 40", metro: "Проспект Мира", phone: "+7 (495) 333-33-33", workHours: "10:00 – 22:00", coords: [55.780138, 37.632940], hasRevoCoffee: true },
      { id: 4, address: "Мичуринский проспект, д. 21", metro: "Раменки", phone: "+7 (495) 444-44-44", workHours: "09:00 – 21:00", coords: [55.700147, 37.502844], hasRevoCoffee: false },
      { id: 5, address: "Пресненская набережная, д. 2", metro: "Деловой центр", phone: "+7 (495) 555-55-55", workHours: "08:30 – 20:30", coords: [55.749511, 37.537083], hasRevoCoffee: true },
      { id: 6, address: "Пятницкая улица, д. 25", metro: "Новокузнецкая", phone: "+7 (495) 666-66-66", workHours: "08:00 – 22:00", coords: [55.741470, 37.628841], hasRevoCoffee: false }
    ];
  }

  init() {
    if (typeof ymaps === 'undefined') return;
    ymaps.ready(() => {
      this._initMap();
      this._initSelector();
    });
  }

  _initSelector() {
    if (!this.selector) return;

    this.mockLocations.forEach(loc => {
      const option = document.createElement('option');
      option.value = loc.id;
      option.textContent = loc.address;
      this.selector.appendChild(option);
    });

    this.selector.addEventListener('change', (e) => {
      const location = this.mockLocations.find(l => l.id == e.target.value);
      if (location) {
        this._updateUI(location);
        this.map.setCenter(location.coords, 15, { duration: 500 });
      }
    });
  }

  _initMap() {
    this.map = new ymaps.Map(this.containerId, {
      center: [55.755864, 37.617698],
      zoom: 11,
      controls: ['zoomControl']
    });

    this.mockLocations.forEach(location => {
      const placemark = new ymaps.Placemark(location.coords, {
        balloonContent: `<strong>${location.address}</strong>`
      }, {
        preset: location.hasRevoCoffee ? 'islands#orangeDotIcon' : 'islands#grayDotIcon'
      });

      placemark.events.add('click', () => {
        this._updateUI(location);
        if (this.selector) this.selector.value = location.id;
      });

      this.map.geoObjects.add(placemark);
    });
  }

  _updateUI(location) {
    const details = document.getElementById('location-details');
    details.style.opacity = '0';

    setTimeout(() => {
      document.getElementById('contact-address').textContent = location.address;
      document.getElementById('contact-metro').textContent = location.metro;
      document.getElementById('contact-hours').textContent = location.workHours;
      
      const statusEl = document.getElementById('contact-status');
      statusEl.textContent = location.hasRevoCoffee ? '✅ В НАЛИЧИИ' : '❌ НЕТ В ПРОДАЖЕ';
      statusEl.style.color = location.hasRevoCoffee ? '#2d8a4e' : '#888888';

      const phoneEl = document.getElementById('contact-phone');
      phoneEl.textContent = location.phone;
      phoneEl.href = `tel:${location.phone.replace(/\D/g, '')}`;

      details.style.opacity = '1';
    }, 200);
  }
}

export default MapService;