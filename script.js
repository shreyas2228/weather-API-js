document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("city-input");
  const getWeatherBtn = document.getElementById("get-weather-btn");
  const locationBtn = document.getElementById("location-btn");
  const weatherInfo = document.getElementById("weather-info");
  const cityNameDisplay = document.getElementById("city-name");
  const temperatureDisplay = document.getElementById("temperature");
  const descriptionDisplay = document.getElementById("description");
  const errorMessage = document.getElementById("error-message");
  const loadingElement = document.getElementById("loading");
  const weatherIcon = document.getElementById("weather-icon");
  const countryDisplay = document.getElementById("country");
  const humidityDisplay = document.getElementById("humidity");
  const windSpeedDisplay = document.getElementById("wind-speed");
  const pressureDisplay = document.getElementById("pressure");
  const feelsLikeDisplay = document.getElementById("feels-like");
  const unitToggle = document.getElementById("unit-toggle");
  const unitSymbol = document.getElementById("unit-symbol");
  const favoriteBtn = document.getElementById("favorite-btn");
  const sunriseDisplay = document.getElementById("sunrise");
  const sunsetDisplay = document.getElementById("sunset");
  const forecastContainer = document.getElementById("forecast-container");
  const recentSearchesDiv = document.getElementById("recent-searches");
  const recentList = document.getElementById("recent-list");

  const API_KEY = "5f56d525d1619d0a2cd2eac4ce55588e"; //env variables
  
  let currentUnit = 'C';
  let currentWeatherData = null;
  let currentCity = '';
  let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
  let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];

  // Weather icon mapping
  const weatherIcons = {
    "clear sky": "fa-sun",
    "few clouds": "fa-cloud-sun",
    "scattered clouds": "fa-cloud",
    "broken clouds": "fa-cloud",
    "overcast clouds": "fa-cloud",
    "shower rain": "fa-cloud-showers-heavy",
    "rain": "fa-cloud-rain",
    "light rain": "fa-cloud-sun-rain",
    "moderate rain": "fa-cloud-rain",
    "heavy intensity rain": "fa-cloud-showers-heavy",
    "thunderstorm": "fa-cloud-bolt",
    "snow": "fa-snowflake",
    "mist": "fa-smog",
    "smoke": "fa-smog",
    "haze": "fa-smog",
    "fog": "fa-smog",
    "default": "fa-cloud-sun"
  };
  
  // Weather backgrounds
  const weatherBackgrounds = {
    "clear": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "clouds": "linear-gradient(135deg, #757f9a 0%, #d7dde8 100%)",
    "rain": "linear-gradient(135deg, #3a7bd5 0%, #3a6073 100%)",
    "thunderstorm": "linear-gradient(135deg, #283048 0%, #859398 100%)",
    "snow": "linear-gradient(135deg, #e6e9f0 0%, #eef1f5 100%)",
    "mist": "linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)",
    "default": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
  };
  
  // Initialize
  displayRecentSearches();
  updateFavoriteButton();

  // Enable search on Enter key
  cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      getWeatherBtn.click();
    }
  });

  getWeatherBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) {
      cityInput.focus();
      return;
    }
    await fetchAndDisplayWeather(city);
  });
  
  // Geolocation button
  locationBtn.addEventListener("click", async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    
    loadingElement.classList.remove("hidden");
    weatherInfo.classList.add("hidden");
    errorMessage.classList.add("hidden");
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetchWeatherByCoords(latitude, longitude);
      },
      (error) => {
        loadingElement.classList.add("hidden");
        showError("Unable to retrieve your location");
      }
    );
  });
  
  // Unit toggle
  unitToggle.addEventListener("click", () => {
    currentUnit = currentUnit === 'C' ? 'F' : 'C';
    unitToggle.textContent = currentUnit === 'C' ? '°F' : '°C';
    unitSymbol.textContent = `°${currentUnit}`;
    
    if (currentWeatherData) {
      updateTemperatureDisplay();
    }
  });
  
  // Favorite button
  favoriteBtn.addEventListener("click", () => {
    if (!currentCity) return;
    
    const index = favorites.indexOf(currentCity);
    if (index > -1) {
      favorites.splice(index, 1);
    } else {
      favorites.push(currentCity);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoriteButton();
    displayRecentSearches();
  });

  async function fetchWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("City Not found");
    }
    const data = await response.json();
    return data;
  }
  
  async function fetchForecastData(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Forecast not found");
    }
    const data = await response.json();
    return data;
  }
  
  async function fetchAndDisplayWeather(city) {
    // Hide previous results
    weatherInfo.classList.add("hidden");
    errorMessage.classList.add("hidden");
    loadingElement.classList.remove("hidden");

    try {
      const weatherData = await fetchWeatherData(city);
      currentCity = weatherData.name;
      addToRecentSearches(currentCity);
      
      // Fetch forecast
      const forecastData = await fetchForecastData(city);
      
      displayWeatherData(weatherData);
      displayForecast(forecastData);
      updateFavoriteButton();
      updateBackground(weatherData.weather[0].main.toLowerCase());
    } catch (error) {
      showError("City not found. Please try again.");
    } finally {
      loadingElement.classList.add("hidden");
    }
  }
  
  async function fetchWeatherByCoords(lat, lon) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error("Location not found");
      }
      
      const weatherData = await response.json();
      currentCity = weatherData.name;
      cityInput.value = currentCity;
      addToRecentSearches(currentCity);
      
      // Fetch forecast
      const forecastData = await fetchForecastData(currentCity);
      
      displayWeatherData(weatherData);
      displayForecast(forecastData);
      updateFavoriteButton();
      updateBackground(weatherData.weather[0].main.toLowerCase());
    } catch (error) {
      showError("Unable to fetch weather data");
    } finally {
      loadingElement.classList.add("hidden");
    }
  }

  function displayWeatherData(data) {
    console.log(data);
    currentWeatherData = data;
    const { name, main, weather, wind, sys } = data;
    
    // Update city and country
    cityNameDisplay.textContent = name;
    countryDisplay.textContent = sys.country;
    
    // Update temperature
    updateTemperatureDisplay();
    
    // Update description
    const weatherDescription = weather[0].description;
    descriptionDisplay.textContent = weatherDescription;
    
    // Update weather icon
    updateWeatherIcon(weatherDescription);
    
    // Update additional details
    humidityDisplay.textContent = `${main.humidity}%`;
    windSpeedDisplay.textContent = `${wind.speed} m/s`;
    pressureDisplay.textContent = `${main.pressure} hPa`;
    feelsLikeDisplay.textContent = `${Math.round(main.feels_like)}°C`;
    
    // Update sunrise/sunset
    const sunriseTime = new Date(sys.sunrise * 1000).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    const sunsetTime = new Date(sys.sunset * 1000).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    sunriseDisplay.textContent = sunriseTime;
    sunsetDisplay.textContent = sunsetTime;

    // Show weather info
    weatherInfo.classList.remove("hidden");
    errorMessage.classList.add("hidden");
  }
  
  function updateTemperatureDisplay() {
    if (!currentWeatherData) return;
    
    const tempCelsius = currentWeatherData.main.temp;
    const feelsLikeCelsius = currentWeatherData.main.feels_like;
    
    if (currentUnit === 'C') {
      temperatureDisplay.textContent = Math.round(tempCelsius);
      feelsLikeDisplay.textContent = `${Math.round(feelsLikeCelsius)}°C`;
    } else {
      const tempF = (tempCelsius * 9/5) + 32;
      const feelsLikeF = (feelsLikeCelsius * 9/5) + 32;
      temperatureDisplay.textContent = Math.round(tempF);
      feelsLikeDisplay.textContent = `${Math.round(feelsLikeF)}°F`;
    }
  }
  
  function displayForecast(data) {
    forecastContainer.innerHTML = '';
    
    // Get one forecast per day (every 8th item = 24 hours)
    const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    
    dailyForecasts.forEach(forecast => {
      const date = new Date(forecast.dt * 1000);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const temp = Math.round(forecast.main.temp);
      const description = forecast.weather[0].description;
      const iconClass = weatherIcons[description.toLowerCase()] || weatherIcons.default;
      
      const forecastCard = document.createElement('div');
      forecastCard.className = 'forecast-card';
      forecastCard.innerHTML = `
        <div class="forecast-day">${dayName}</div>
        <i class="fas ${iconClass} forecast-icon"></i>
        <div class="forecast-temp">${temp}°</div>
        <div class="forecast-desc">${description}</div>
      `;
      
      forecastContainer.appendChild(forecastCard);
    });
  }

  function updateWeatherIcon(description) {
    const iconClass = weatherIcons[description.toLowerCase()] || weatherIcons.default;
    weatherIcon.className = `fas ${iconClass}`;
  }
  
  function updateBackground(weatherType) {
    const background = weatherBackgrounds[weatherType] || weatherBackgrounds.default;
    document.body.style.background = background;
  }
  
  function addToRecentSearches(city) {
    // Remove if already exists
    recentSearches = recentSearches.filter(c => c !== city);
    // Add to beginning
    recentSearches.unshift(city);
    // Keep only last 5
    recentSearches = recentSearches.slice(0, 5);
    
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    displayRecentSearches();
  }
  
  function displayRecentSearches() {
    if (recentSearches.length === 0 && favorites.length === 0) {
      recentSearchesDiv.classList.add('hidden');
      return;
    }
    
    recentSearchesDiv.classList.remove('hidden');
    recentList.innerHTML = '';
    
    // Add favorites first
    favorites.forEach(city => {
      const chip = document.createElement('div');
      chip.className = 'search-chip favorite';
      chip.innerHTML = `
        <i class="fas fa-heart"></i>
        <span>${city}</span>
      `;
      chip.addEventListener('click', () => {
        cityInput.value = city;
        getWeatherBtn.click();
      });
      recentList.appendChild(chip);
    });
    
    // Add recent searches
    recentSearches.forEach(city => {
      if (favorites.includes(city)) return; // Skip if already in favorites
      
      const chip = document.createElement('div');
      chip.className = 'search-chip';
      chip.innerHTML = `
        <i class="fas fa-clock"></i>
        <span>${city}</span>
      `;
      chip.addEventListener('click', () => {
        cityInput.value = city;
        getWeatherBtn.click();
      });
      recentList.appendChild(chip);
    });
  }
  
  function updateFavoriteButton() {
    if (!favoriteBtn) return;
    
    const isFavorite = favorites.includes(currentCity);
    const icon = favoriteBtn.querySelector('i');
    
    if (isFavorite) {
      icon.className = 'fas fa-heart';
      favoriteBtn.style.color = '#ff5757';
    } else {
      icon.className = 'far fa-heart';
      favoriteBtn.style.color = '';
    }
  }

  function showError(message = "City not found. Please try again.") {
    weatherInfo.classList.add("hidden");
    errorMessage.classList.remove("hidden");
    errorMessage.querySelector('p').textContent = message;
  }
});
