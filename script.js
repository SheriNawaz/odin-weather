async function getWeatherAPI(location){
    const encodedLocation = encodeURIComponent(location);
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodedLocation}?key=Z8BSQ5JFL486CHHL9S5RFMGGC`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
    }

    const data = await response.json();

    return data;
}

async function getWeatherData(location){
    const data = await getWeatherAPI(location);
    // Basic validation of expected shape
    if (!data || !data.address || !data.currentConditions || !Array.isArray(data.days)) {
        throw new Error('Invalid data from weather API');
    }

    const address = data.address;
    const description = data.description || '';
    const ftemp = data.currentConditions.temp + " Fahrenheit";
    const ctemp = ((data.currentConditions.temp - 32) / 1.8).toFixed(1) + " Celsius";

    const todaysWeather = ["Today", ctemp, ftemp];
    const forecast = [todaysWeather];

    data.days.forEach(day => {
    const f = day.temp + " Fahrenheit";
    const c = ((day.temp - 32) / 1.8).toFixed(1) + " Celsius";
    forecast.push([day.datetime, c, f]);
    });

    return {
    location: address,
    description: description,
    forecast: forecast
    };
}

async function displayWeather(location) {
    const container = document.getElementById("weather");
    container.innerHTML = "";

    function toTitleCase(str) {
        return str
            .toLowerCase()
            .split(' ')
            .filter(Boolean)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    try {
        const weatherData = await getWeatherData(location);

        const title = document.createElement("h2");
        const rawLocation = weatherData.location || location;
        title.textContent = `Weather for ${toTitleCase(rawLocation)}`;

        const desc = document.createElement("p");
        desc.textContent = weatherData.description;

        const forecastTitle = document.createElement("h3");
        forecastTitle.textContent = "Forecast:";

        const list = document.createElement("ul");

        weatherData.forecast.forEach(day => {
            const li = document.createElement("li");

            const dayLabel = document.createElement("strong");
            dayLabel.textContent = `${day[0]}: `;

            const temps = document.createTextNode(`${day[1]} / ${day[2]}`);

            li.appendChild(dayLabel);
            li.appendChild(temps);
            list.appendChild(li);
        });

        container.appendChild(title);
        container.appendChild(desc);
        container.appendChild(forecastTitle);
        container.appendChild(list);
    } catch (err) {
        // Show Invalid Location message to user
        const msg = document.createElement('p');
        msg.textContent = 'Invalid Location';
        msg.style.color = 'red';
        container.appendChild(msg);
        // Optionally log error for debugging
        // console.error(err);
    }
}
document.getElementById("searchBtn").addEventListener("click", () => {
    const location = document.getElementById("locationInput").value.trim();
    if (location) {
    displayWeather(location);
    }
});

document.getElementById("locationInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
    document.getElementById("searchBtn").click();
    }
});
displayWeather("london");