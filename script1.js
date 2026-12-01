
const API_KEY = "406c8d5138b835a189dc21ec12f5cc88";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const button = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

form.addEventListener("submit", (event) => {
  event.preventDefault();               // stop the page from reloading
  const city = input.value.trim();
  if (city) getWeather(city);
});

async function getWeather(city) {
  setStatus("Loading…");
  button.disabled = true;


  const url = `${API_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

  try {
    const response = await fetch(url);

    
    if (response.status === 404) throw new Error("City not found. Check the spelling and try again.");
    if (response.status === 401) throw new Error("Invalid API key. Check the key at the top of script.js (new keys can take a while to activate).");
    if (!response.ok) throw new Error(`Something went wrong (error ${response.status}). Try again.`);

    const data = await response.json(); 
    showWeather(data);
    setStatus("");
  } catch (err) {
    resultEl.hidden = true;
  
    const offline = err instanceof TypeError;
    setStatus(offline ? "Can't reach the weather service. Check your internet connection." : err.message, true);
  } finally {
    button.disabled = false;
  }
}


function showWeather(data) {
  const { name, sys, main, weather } = data;
  

  document.getElementById("place").textContent = `${name}, ${sys.country}`;
  document.getElementById("temp").textContent = `${Math.round(main.temp)}°C`;
  document.getElementById("condition").textContent = weather[0].description;
  document.getElementById("humidity").textContent = `${main.humidity}%`;
  document.getElementById("feels").textContent = `${Math.round(main.feels_like)}°C`;

  const icon = document.getElementById("icon");
  icon.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
  icon.alt = weather[0].description;

  document.body.dataset.sky = skyFor(weather[0].main);
  resultEl.hidden = false;
}


function skyFor(group) {
  switch (group) {
    case "Clear": return "clear";
    case "Rain":
    case "Drizzle": return "rain";
    case "Thunderstorm": return "storm";
    case "Snow": return "snow";
    default: return "clouds";   
  }
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}
