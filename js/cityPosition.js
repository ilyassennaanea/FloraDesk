export async function requestCityPositionAPI(city) {

    try {

        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`)

        if (!response.ok)
            throw new Error(`HTTP error! Status: ${response.status}`);

        const data = await response.json();
        return data.results[0];

    } catch(error) {
        console.log(error);
    }

}
