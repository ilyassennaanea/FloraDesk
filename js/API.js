export { api } from "./plantData.js";
export { requestCityPositionAPI } from "./cityPosition.js";
export { requestCityWeatherFromPosition } from "./cityWeather.js";

export async function requestCityWeather(city) {

    const cityPosition = await requestCityPositionAPI(city);
    const cityWeather = await requestCityWeatherFromPosition(cityPosition.latitude, cityPosition.longitude);
    console.log(cityWeather.current)
    return cityWeather.current;

}
