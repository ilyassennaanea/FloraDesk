import { api } from "./API.js";
import { renderPlants,getCategories,renderCtegory,showStatistics,setupFilter,supprimer,ajouterPlant,modifierPlant,sauvegarderModification,afficherMeteo,findCity} from "./app.js";
import{requestCityWeather} from"./API.js"
import { button } from "./app.js";
let data = JSON.parse(localStorage.getItem('data'));
if(!data)
{
  data = await api() 
  console.log(data)
}

renderPlants(data)
renderCtegory(getCategories(data))
showStatistics(data)

setupFilter(data)
ajouterPlant(data)
modifierPlant(data)
supprimer(data)
requestCityWeather("rabat")
afficherMeteo('rabat')
findCity()