import { requestCityWeather } from "./API.js"

const plantsContainer = document.querySelector('.container')
const SelectCategory = document.querySelector('#cate')
const popUpSelect = document.querySelector('.classCategory')
const SearchInput = document.querySelector('.search')
let valueSearched = ''

export let button = ""
plantsContainer.addEventListener('click', (e) => {
  button = e.target.closest("button[data-id]");
})
console.log(button)
export function renderPlants(plants) {
  plantsContainer.textContent = ""
  for (const plant of plants) {
    plantsContainer.innerHTML += `<div class="rounded-lg bg-white p-4 shadow">
  <img src="${plant.image}"  class="mb-3 h-32 w-full rounded object-cover">

  <h3 class="font-bold text-green-800">${plant.name}</h3>
  <p class="text-sm text-gray-600">Stock : ${plant.quantity}</p>
<p class="text-sm text-gray-600"> ${plant.price}DH/plant</p>
<p class="text-sm text-gray-600"> Categorie: ${plant.category}</p>

  <div class="mt-3 flex gap-2">
    <button data-id="${plant.id}" data-action="modifier" class="rounded bg-green-700 px-3 py-1 text-white">Modifier</button>
    <button data-id="${plant.id}" data-action="delete" class="rounded bg-red-600 px-3 py-1 text-white">Supprimer</button>
  </div>
</div>`
  }
}
export function getCategories(data) {
  const categories = [];
  data.forEach((plant) => {
    if (!categories.includes(plant.category)) {
      categories.push(plant.category);
    }
  });
  return categories;

}
export function renderCtegory(category) {
  category.forEach(e => {
    SelectCategory.innerHTML += `<option  value="${e}">${e}</option>`
    popUpSelect.innerHTML += `<option  value="${e}">${e}</option>`
  });
}


export function setupFilter(data) {
  //---------filter by category---------------------
  SelectCategory.addEventListener('click', (e) => {
    plantsContainer.innerHTML = ""
    console.log(e.target.value)
    if (e.target.value == 'all') {
      console.log(e.target.value == 'all')
      renderPlants(data)
      return
    }
    const plantsFiltred = data.filter((plant) => e.target.value == plant.category)
    renderPlants(plantsFiltred)
  })
  //------------search by name ------------------------
  SearchInput.addEventListener('input', (e) => {
    valueSearched = e.target.value.toLowerCase()
    // console.log(valueSearched)
    filter(data)
  })
  function filter(data) {
    const feltred = data.filter((plant) => plant.name.toLowerCase().includes(valueSearched))
    plantsContainer.innerHTML = ''
    renderPlants(feltred)
  }
}


//--------statistique---------------------

