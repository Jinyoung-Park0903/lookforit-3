
const API_KEY = '3d8ef40e04874af7ab731235242210';
const API_BASE_URL = 'https://api.weatherapi.com/v1';

class WeatherApp {
    constructor() {
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.weatherCard = document.getElementById('weatherCard');
        
        this.init();
    }

    init() {
        this.searchBtn.addEventListener('click', () => this.searchWeather());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchWeather();
            }
        });

        // 페이지 로드 시 서울 날씨 자동 검색
        this.searchWeather();
    }

    async searchWeather() {
        const city = this.cityInput.value.trim();
        
        if (!city) {
            this.showError('도시명을 입력해주세요.');
            return;
        }

        this.showLoading();
        this.hideError();
        this.hideWeatherCard();

        try {
            const weatherData = await this.fetchWeatherData(city);
            this.displayWeatherData(weatherData);
        } catch (error) {
            console.error('날씨 데이터 가져오기 실패:', error);
            this.showError('날씨 정보를 가져올 수 없습니다. 도시명을 확인해주세요.');
        } finally {
            this.hideLoading();
        }
    }

    async fetchWeatherData(city) {
        const url = `${API_BASE_URL}/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}&aqi=no&lang=ko`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 400) {
                throw new Error('잘못된 도시명입니다.');
            } else if (response.status === 401) {
                throw new Error('API 키가 유효하지 않습니다.');
            } else if (response.status === 403) {
                throw new Error('API 사용 한도를 초과했습니다.');
            } else {
                throw new Error('서버 오류가 발생했습니다.');
            }
        }

        return await response.json();
    }

    displayWeatherData(data) {
        const { location, current } = data;

        // 기본 정보
        document.getElementById('cityName').textContent = location.name;
        document.getElementById('country').textContent = location.country;
        document.getElementById('localTime').textContent = `현지 시간: ${new Date(location.localtime).toLocaleString('ko-KR')}`;
        
        // 날씨 아이콘
        const iconUrl = `https:${current.condition.icon}`;
        document.getElementById('weatherIcon').src = iconUrl;
        document.getElementById('weatherIcon').alt = current.condition.text;
        
        // 온도 및 상태
        document.getElementById('temperature').textContent = `${Math.round(current.temp_c)}°C`;
        document.getElementById('condition').textContent = current.condition.text;
        
        // 상세 정보
        document.getElementById('visibility').textContent = `${current.vis_km} km`;
        document.getElementById('humidity').textContent = `${current.humidity}%`;
        document.getElementById('windSpeed').textContent = `${current.wind_kph} km/h`;
        document.getElementById('feelsLike').textContent = `${Math.round(current.feelslike_c)}°C`;
        document.getElementById('pressure').textContent = `${current.pressure_mb} hPa`;
        document.getElementById('uvIndex').textContent = this.getUVIndexText(current.uv);

        this.showWeatherCard();
    }

    getUVIndexText(uvIndex) {
        if (uvIndex <= 2) return `${uvIndex} (낮음)`;
        if (uvIndex <= 5) return `${uvIndex} (보통)`;
        if (uvIndex <= 7) return `${uvIndex} (높음)`;
        if (uvIndex <= 10) return `${uvIndex} (매우 높음)`;
        return `${uvIndex} (위험)`;
    }

    showLoading() {
        this.loadingSpinner.classList.remove('d-none');
        this.searchBtn.disabled = true;
        this.searchBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>검색중...';
    }

    hideLoading() {
        this.loadingSpinner.classList.add('d-none');
        this.searchBtn.disabled = false;
        this.searchBtn.innerHTML = '<i class="fas fa-search"></i> 검색';
    }

    showError(message) {
        document.getElementById('errorText').textContent = message;
        this.errorMessage.classList.remove('d-none');
        this.errorMessage.classList.add('fade-in');
    }

    hideError() {
        this.errorMessage.classList.add('d-none');
        this.errorMessage.classList.remove('fade-in');
    }

    showWeatherCard() {
        this.weatherCard.classList.remove('d-none');
        this.weatherCard.classList.add('slide-up');
        
        // 애니메이션 클래스 제거 (재사용을 위해)
        setTimeout(() => {
            this.weatherCard.classList.remove('slide-up');
        }, 600);
    }

    hideWeatherCard() {
        this.weatherCard.classList.add('d-none');
    }
}

// DOM이 로드되면 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});

// 서비스 워커 등록 (오프라인 지원을 위해)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
