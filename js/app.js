import { requestCityWeather } from "./API.js"

const plantsContainer = document.querySelector('.container')
const SelectCategory = document.querySelector('#cate')
const popUpSelect = document.querySelector('.classCategory')
const SearchInput = document.querySelector('.search')
let valid = true

const regexName = /^[a-zA-Z]{3,10}$/
const regexPrice = /^\d+(\.\d{1,2})?$/
// const regexStock = /^\d+{5}$/;
const regexImage = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i;
let valueSearched = ''


export function renderPlants(plants) {
  plantsContainer.textContent = ""
  for (const plant of plants) {
    plantsContainer.innerHTML += `<div class="rounded-lg bg-white p-4 shadow relative">
    <span class="${plant.quantity <= 5?"": "hidden"}  text-red-700 absolute  bg-white rounded-md text-[8px] m-2 p-1 font-bold">stock ctritique</span>
  <img src="${plant.image}"  class="mb-3 h-32 w-full rounded  object-cover">

  <h3 class="font-bold text-green-800">${plant.name}</h3>
  <p class="text-sm text-gray-600">Stock : ${plant.quantity}</p>
<p class="text-sm text-gray-600"> ${plant.price}DH/plant</p>
<p class="text-sm text-gray-600"> Categorie: ${plant.category}</p>

  <div class="mt-3 flex gap-2">
      <button data-id="${plant.id}" data-action="favorit" class="rounded bg-green-700 px-3 py-1 text-white">favorit</button>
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
    if (e.target.value == 'all') {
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

export function showStatistics(data) {
  //---1----

  const totalStock = data.reduce((total, plant) => total + plant.quantity, 0);
  //console.log(data)
  document.querySelector('.stock').innerHTML += `<span class="text-[20px] text-green-600 font-bold">${totalStock}</span><span class='text-[15px]'>Unit</span>`
  //---2----
  document.querySelector('.reference').innerHTML += `<span class=" text-[20px] text-green-600 font-bold">${data.length}</span>`
  //---3----
  const valueStockTotal = data.reduce((total, plant) => {
    return total + plant.quantity * plant.price
  }, 0)
  document.querySelector('.stockValue').innerHTML += `<span class=" text-[20px] text-green-600 font-bold">${valueStockTotal} </span><span class='text-[15px]'> DH</span>`
  //--------stock critique--------
const stockCritique = data.filter(element => element.quantity<=5)
  document.querySelector('.stockCritique').innerHTML += `<span class=" text-[20px] text-green-600 font-bold">${stockCritique.length} </span>`

}

//-------add plant popUp-----------
document.querySelector('.buttonAdd').addEventListener('click', (e) => {
  e.preventDefault()
  document.querySelector('.popUp').classList.remove('hidden')
})
document.querySelector('.closePopUP').addEventListener('click', (e) => {
  e.preventDefault()
  document.querySelector('.addplant').textContent = '+Ajouter'
  document.querySelector('.popUp').classList.add('hidden')
})
//----addPlant---
export function ajouterPlant(data) {
  document.querySelector('.addplant').addEventListener('click', (e) => {

    e.preventDefault()
    if (document.querySelector('.addplant').textContent == "+Ajouter") {

      const name = document.querySelector(".className").value.trim();
      const category = document.querySelector(".classCategory").value;
      const priceInput = Number(document.querySelector(".classPrice").value);
      const stockInput = Number(document.querySelector(".classStock").value);
      const image = document.querySelector(".classImage").value.trim();

      if (!regexName.te+st(name)) {
        document.querySelector('.regexNameError').textContent = 'invalide name';
        valid = false
      }
      if (!regexPrice.test(priceInput)) {
        document.querySelector('.regexPrixError').textContent = 'invalide prix';
        valid = false

      }
      if (!regexStock.test(stockInput)) {
        document.querySelector('.regexQuantiteError').textContent = 'invalide quantité';
        valid = false
      }
      if (!regexImage.test(image)) {
        document.querySelector('.regexImageError').textContent = 'invalide image';
        valid = false
      }
      if (valid == true) {
        const nouvellePlante = {
          id: crypto.randomUUID(),
          name: name,
          category: category,
          price: Number(priceInput),
          quantity: Number(stockInput),
          image: image
        };

        data.push(nouvellePlante);
        localStorage.setItem("data", JSON.stringify(data));
        renderPlants(data);

        document.querySelector('.popUp').reset();
        document.querySelector('.popUp').classList.add("hidden");
        return;
      }

    } else {
      sauvegarderModification(data)
    }


  })
}

let plantIdToEdit = null;
   export function favo(){
    plantsContainer.addEventListener('click',(e)=>{
            let but = e.target.closest("button[data-action=favorit]")
         but.classList.toggle('bg-red-600')
    })
   }
export function modifierPlant(data) {
  plantsContainer.addEventListener("click", (e) => {
    const button = e.target.closest('button[data-action="modifier"]');
    console.log(button)

    if (!button) return;
    document.querySelector('.addplant').textContent = "Modifier"
    const plant = data.find(item => item.id === button.dataset.id);

    if (!plant) {
      alert("Plante introuvable.");
      return;
    }

    document.querySelector(".className").value = plant.name;
    document.querySelector(".classCategory").value = plant.category;
    document.querySelector(".classPrice").value = plant.price;
    document.querySelector(".classStock").value = plant.quantity;
    document.querySelector(".classImage").value = plant.image;
    plantIdToEdit = plant.id
    document.querySelector(".popUp").classList.remove("hidden");
  });
}
export function sauvegarderModification(data) {
  const name = document.querySelector(".className").value.trim();
  const category = document.querySelector(".classCategory").value;
  const price = document.querySelector(".classPrice").value;
  const stock = document.querySelector(".classStock").value;
  const image = document.querySelector(".classImage").value.trim();

  if (category === "null" || category === "") {
    alert("Choisis une catégorie.");
    return;
  } else if (name === "" || price === "" || stock === "" || image === "") {
    alert("Remplis tous les champs.");
    return;
  }

  const index = data.findIndex(item => item.id === plantIdToEdit);

  if (index === -1) {
    alert("Plante introuvable.");
    return;
  }

  data[index].name = name;
  data[index].category = category;
  data[index].price = Number(price);
  data[index].quantity = Number(stock);
  data[index].image = image;


  localStorage.setItem("data", JSON.stringify(data));
  renderPlants(data);

  document.querySelector(".popUp").classList.add("hidden");
  document.querySelector(".popUp").reset();
  plantIdToEdit = null;
  document.querySelector('.addplant').textContent = "+Ajouter"

}
//----Delet plant------
export function supprimer(data) {
  plantsContainer.addEventListener('click', (e) => {
    e.preventDefault()
    let button = e.target.closest('button')
    if (button.dataset.action === 'delete') {
      if (confirm("are u sure!")) {
        const finded = data.find(item => item.id === button.dataset.id)
        const index = data.findIndex((element) => element === finded)
        console.log(index)
        data.splice(index, 1)
        renderPlants(data)
        localStorage.setItem('data', JSON.stringify(data))
      }
    }
  })
}



//--------------afficher meteo------------
export async function afficherMeteo(city) {
  const weather = await requestCityWeather(city)
  document.querySelector('.meteoVille').textContent = `${city}`

  document.querySelector('.meteo').innerHTML = `<p class="text-[23px]">  La temperature:  ${weather.temperature_2m} c°</p>
<p>  humidité:   ${weather.relative_humidity_2m} %</p>
<p>  vent:   ${weather.wind_speed_10m} Km/h</p>
<p>  Precipitation:   ${weather.precipitation} mm</p>`

}
//-----search city-----
export function findCity() {
  document.querySelector('.MeteoButton').addEventListener('click', () => {
    const Citysearched = document.querySelector('.city').value
    console.log(Citysearched)
    afficherMeteo(Citysearched)
  })
}


