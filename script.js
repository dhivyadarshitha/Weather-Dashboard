
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherInfo = document.getElementById("weatherInfo");
const forecast = document.getElementById("forecast");
const recentCities = document.getElementById("recentCities");

let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

function displayRecentCities() {
    recentCities.innerHTML = "";

    cities.forEach(city => {
        const button = document.createElement("button");
        button.textContent = city;

        button.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        recentCities.appendChild(button);
    });
}

async function getWeather(city) {
    if (!city.trim()) {
        message.textContent = "Please enter a city name.";
        return;
    }

    message.textContent = "Loading weather data...";
    weatherInfo.innerHTML = "";
    forecast.innerHTML = "";
    searchBtn.disabled = true;

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("network");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            message.textContent = "City not found. Please check the spelling and try again.";
            return;
        }

        const location = geoData.results[0];
        const latitude = location.latitude;
        const longitude = location.longitude;

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
        );

        if (!weatherResponse.ok) {
            throw new Error("network");
        }

        const data = await weatherResponse.json();

        message.textContent = "";

        weatherInfo.innerHTML = `
            <div class="weather-card">
                <h2>${location.name}, ${location.country}</h2>
                <div class="temperature">${data.current.temperature_2m} °C</div>
                <p>Wind Speed: ${data.current.wind_speed_10m} km/h</p>
                <p>Current Weather</p>
            </div>
        `;

        forecast.innerHTML = "";

        for (let i = 0; i < 5; i++) {
            const date = new Date(data.daily.time[i] + "T00:00:00");
            const day = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            forecast.innerHTML += `
                <div class="forecast-card">
                    <h3>${day}</h3>
                    <p>🌡️ ${data.daily.temperature_2m_max[i]} °C</p>
                    <p>Min: ${data.daily.temperature_2m_min[i]} °C</p>
                    <p>Weather Code: ${data.daily.weather_code[i]}</p>
                </div>
            `;
        }

        cities = cities.filter(item => item.toLowerCase() !== location.name.toLowerCase());
        cities.unshift(location.name);
        cities = cities.slice(0, 5);

        localStorage.setItem("recentCities", JSON.stringify(cities));
        displayRecentCities();

    } catch (error) {
        message.textContent = "Unable to connect. Please check your internet connection and try again.";
    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value);
});

cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

displayRecentCities();