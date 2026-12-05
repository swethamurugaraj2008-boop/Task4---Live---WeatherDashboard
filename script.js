
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");
const forecast = document.getElementById("forecast");

function getWeatherInfo(code) {
    const weather = {
        0: "☀️ Clear Sky",
        1: "🌤️ Mainly Clear",
        2: "⛅ Partly Cloudy",
        3: "☁️ Overcast",
        45: "🌫️ Fog",
        48: "🌫️ Fog",
        51: "🌦️ Light Drizzle",
        61: "🌧️ Rain",
        63: "🌧️ Moderate Rain",
        65: "🌧️ Heavy Rain",
        71: "❄️ Snow",
        80: "🌦️ Rain Showers",
        95: "⛈️ Thunderstorm"
    };

    return weather[code] || "🌡️ Weather Conditions";
}

async function getWeather() {
    const city = cityInput.value.trim();

    weatherResult.innerHTML = "";
    forecast.innerHTML = "";
    message.textContent = "";

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    try {
        message.textContent = "Loading weather...";

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const place = geoData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Weather data unavailable.");
        }

        const data = await weatherResponse.json();
        const current = data.current;

        message.textContent = "";

        weatherResult.innerHTML = `
            <div class="weather-card">
                <h2>${place.name}, ${place.country}</h2>
                <h1>${current.temperature_2m}°C</h1>
                <h3>${getWeatherInfo(current.weather_code)}</h3>
                <p>Feels Like: ${current.apparent_temperature}°C</p>
                <p>Humidity: ${current.relative_humidity_2m}%</p>
                <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
            </div>
        `;

        let forecastHTML = "<h2>5-Day Forecast</h2>";

        data.daily.time.forEach((date, index) => {
            forecastHTML += `
                <div class="weather-card">
                    <h3>${date}</h3>
                    <p>${getWeatherInfo(data.daily.weather_code[index])}</p>
                    <p>Max: ${data.daily.temperature_2m_max[index]}°C</p>
                    <p>Min: ${data.daily.temperature_2m_min[index]}°C</p>
                </div>
            `;
        });

        forecast.innerHTML = forecastHTML;

    } catch (error) {
        message.textContent = error.message;
    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
