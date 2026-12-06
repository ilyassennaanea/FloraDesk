import { requestCityPositionAPI } from "./cityPosition.js";
import { requestCityWeatherFromPosition } from "./cityWeather.js";

export async function requestCityWeather(city) {
    try{
const cityPosition = await requestCityPositionAPI(city);
    const cityWeather = await requestCityWeatherFromPosition(cityPosition.latitude, cityPosition.longitude);
    console.log(cityWeather.current)
    return cityWeather.current;
    }catch{
    }
    
    

}
