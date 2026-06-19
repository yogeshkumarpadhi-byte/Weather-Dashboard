const apiKey = "5a8167a617848da1772063ce8a8b4268"; 
const currentApiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";
const forecastApiUrl = "https://api.openweathermap.org/data/2.5/forecast?units=metric&q=";

const searchBox = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const recentSection = document.getElementById("recentSection");
const recentTags = document.getElementById("recentTags");

// --- 1. MAIN FETCH FUNCTION ---
async function checkWeather(city) {
    const errorDisplay = document.getElementById("errorMsg");
    const emptyMsg = document.getElementById("emptyMsg");
    
    // if (!city || city.trim() === "") return alert("Please enter city name");
    if (!city || city.trim() === "") return; 
    if (errorDisplay) errorDisplay.style.display = "none";
    if (emptyMsg) emptyMsg.style.display = "none";

    try {
        const response = await fetch(currentApiUrl + city.trim() + `&appid=${apiKey}`);
        const errorDisplay = document.getElementById("errorMsg");
        if (response.status == 404) {
            document.getElementById("errorMsg").style.display = "block"; // Error message 
            // alert("City not found!");
            return;
        } else {
            document.getElementById("errorMsg").style.display = "none"; // Error message
        }
        const data = await response.json();

        const fResponse = await fetch(forecastApiUrl + city + `&appid=${apiKey}`);
        const fData = await fResponse.json();

        updateMainCard(data);
        updateForecast(fData);
        saveToHistory(data.name); 

    } catch (error) {
        console.error("Error:", error);
    }
}

// --- 2. UPDATE UI ---
function updateMainCard(data) {
    const weatherCard = document.getElementById("weatherCard");
    const forecastSection = document.getElementById("forecastSection");
    const forecastTitle = document.getElementById("forecastTitle");
    weatherCard.style.animation = 'none';
    forecastSection.style.animation = 'none';
    weatherCard.offsetHeight;
    forecastSection.offsetHeight;
    weatherCard.style.animation = 'dostAnimation 0.8s ease-out forwards';
    forecastSection.style.animation = 'dostAnimation 1s ease-out forwards';
    document.getElementById("cityName").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${data.name}`;
    document.getElementById("temp").innerHTML = Math.round(data.main.temp) + "°C";
    document.getElementById("humidity").innerHTML = data.main.humidity + "%";
    document.getElementById("wind").innerHTML = data.wind.speed + " km/h";
    document.getElementById("feelsLike").innerHTML = Math.round(data.main.feels_like) + "°C";
    document.getElementById("visibility").innerHTML = (data.visibility / 1000).toFixed(1) + " km";
    const formatTime = (timestamp) => {
        const date = new Date(timestamp * 1000);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    document.getElementById("sunrise").innerHTML = formatTime(data.sys.sunrise);
    document.getElementById("sunset").innerHTML = formatTime(data.sys.sunset);
    document.getElementById("condition").innerHTML = data.weather[0].main;
    document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    
    const d = new Date();
    document.getElementById("dateTime").innerHTML = d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });

    document.getElementById("homeState").style.display = "none";
    weatherCard.style.display = "block";
    forecastSection.style.display = "block";
    if(forecastTitle) forecastTitle.style.display = "block";
    document.getElementById("weatherCard").style.display = "block";
    document.getElementById("forecastSection").classList.remove("hidden");
    document.getElementById("forecastTitle").style.display = "block";
}

function updateForecast(data) {
    const strip = document.getElementById("forecastStrip");
    strip.innerHTML = "";
    const daily = data.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);

    daily.forEach(day => {
        const date = new Date(day.dt_txt);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        strip.innerHTML += `
            <div class="forecast-card">
                <span>${dayName}</span>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <b>${Math.round(day.main.temp)}°</b>
            </div>
        `;
    });
}

// --- 3. RECENT SEARCH LOGIC (PERSISTENT & DYNAMIC) ---
function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem("weatherHistory") || "[]");
    
    
    history = history.filter(item => item.toLowerCase() !== city.toLowerCase());
    
    history.unshift(city);
    history = history.slice(0, 5); // Max 5 items
    
    localStorage.setItem("weatherHistory", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem("weatherHistory") || "[]");
    
    if (history.length > 0) {
        recentSection.classList.remove("hidden"); 
        recentTags.innerHTML = history.map(city => 
            `<button class="tag" onclick="quickSearch('${city}')">${city}</button>`
        ).join("");
    } else {
        recentSection.classList.add("hidden"); 
    }
}

// Clear History Button
document.getElementById("clearRecentsBtn").onclick = () => {
    localStorage.removeItem("weatherHistory");
    renderHistory(); // Refresh the display
};

// Events
// searchBtn.onclick = () => checkWeather(searchBox.value);
searchBox.onkeypress = (e) => { if(e.key === "Enter") checkWeather(searchBox.value); };
// function quickSearch(city) { searchBox.value = city; checkWeather(city); }
function quickSearch(city) { 
    const emptyMsg = document.getElementById("emptyMsg"); 
    searchBox.value = city; 
    
    if (emptyMsg) {
        emptyMsg.style.display = "none"; 
    }
    
    checkWeather(city); 
}

// --- 4. LOAD ON STARTUP ---

window.onload = () => {
    renderHistory();
};
// searchBtn.addEventListener("click", () => {
//     const city = cityInput.value.trim();
//     const emptyMsg = document.getElementById("emptyMsg");
//     const errorMsg = document.getElementById("errorMsg");

//     if (city === "") {
        
        
//         emptyMsg.style.display = "flex";
        
//         return; 
//     } else {
        
//         emptyMsg.style.display = "none";
//         checkWeather(city);
//     }
// });
searchBtn.addEventListener("click", () => {
    const city = searchBox.value.trim(); // searchBox use 
    const emptyMsg = document.getElementById("emptyMsg");
    const errorMsg = document.getElementById("errorMsg");

    if (city === "") {
        
        if (errorMsg) errorMsg.style.display = "none"; 
        emptyMsg.style.display = "flex";
        return; 
    } else {
        emptyMsg.style.display = "none";
        checkWeather(city);
    }
});
// Input box 
cityInput.addEventListener("input", () => {
    // const emptyMsg = document.getElementById("emptyMsg");
    
    
    if (cityInput.value.trim() !== "") {
        emptyMsg.style.display = "none";
    }
});