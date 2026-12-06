export { requestCityWeatherFromPosition } from "./cityWeather.js";
export { requestCityWeather } from "./requestCityWeather.js";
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

