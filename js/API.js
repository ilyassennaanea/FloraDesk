
export async function api() {
  
    try{
      const response = await fetch("../data/plants.json");
  const data = await response.json();
        if (!response.ok) {
          throw new Error(`Erreur chargement produits : ${response.status}`)
        };
         localStorage.setItem("data", JSON.stringify(data));
            return data;

    }catch{
      alert('Erreur chargement produits !')
    }finally{
        setTimeout(()=>{

        const loading = document.getElementById('loading')
        loading.classList.add('hidden')
                    console.log('hi')
    },3000)
    }
 
}
 async function requestCityPositionAPI(city) {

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
 async function requestCityWeatherFromPosition(latitude, longitude) {

    try {


        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,dew_point_2m,cloud_cover,pressure_msl,wind_speed_10m,precipitation,weather_code&daily=precipitation_probability_max&forecast_days=1&timezone=auto`);
        if (!response.ok)
            throw new Error(`HTTP error! Status: ${response.status}`);

        const data = await response.json();
        return data;

    } catch (error) {
        console.log(error);
    }finally{
        setTimeout(()=>{

        const loading = document.getElementById('loading')
        loading.classList.add('hidden')
                    console.log('hi')
    },300)
    }

}

 export async function requestCityWeather(city) {
    try{
const cityPosition = await requestCityPositionAPI(city);
    const cityWeather = await requestCityWeatherFromPosition(cityPosition.latitude, cityPosition.longitude);
    console.log(cityWeather.current)
    return cityWeather.current;
    }catch{
    }
    
    

}

