document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("city-input");
  const getWeatherBtn = document.getElementById("get-weather-btn");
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

  const API_KEY = "5f56d525d1619d0a2cd2eac4ce55588e"; //env variables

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

    // Hide previous results
    weatherInfo.classList.add("hidden");
    errorMessage.classList.add("hidden");
    loadingElement.classList.remove("hidden");

    try {
      const weatherData = await fetchWeatherData(city);
      displayWeatherData(weatherData);
    } catch (error) {
      showError();
    } finally {
      loadingElement.classList.add("hidden");
    }
  });

  async function fetchWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    const response = await fetch(url);
    console.log("RESPONSE", response);

    if (!response.ok) {
      throw new Error("City Not found");
    }
    const data = await response.json();
    return data;
  }

  function displayWeatherData(data) {
    console.log(data);
    const { name, main, weather, wind, sys } = data;
    
    // Update city and country
    cityNameDisplay.textContent = name;
    countryDisplay.textContent = sys.country;
    
    // Update temperature
    temperatureDisplay.textContent = Math.round(main.temp);
    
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

    // Show weather info
    weatherInfo.classList.remove("hidden");
    errorMessage.classList.add("hidden");
  }

  function updateWeatherIcon(description) {
    const iconClass = weatherIcons[description.toLowerCase()] || weatherIcons.default;
    weatherIcon.className = `fas ${iconClass}`;
  }

  function showError() {
    weatherInfo.classList.add("hidden");
    errorMessage.classList.remove("hidden");
  }
});
