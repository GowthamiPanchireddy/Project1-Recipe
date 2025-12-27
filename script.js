const container = document.getElementById("recipeContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const search = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const darkModeToggle = document.getElementById("darkModeToggle");

const modal = document.getElementById("recipeModal");
const closeBtn = document.querySelector(".close");
const favoriteBtn = document.getElementById("favoriteBtn");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentRecipe = null;


darkModeToggle.addEventListener("click", ()=>{
    document.body.classList.toggle("dark-mode");
    darkModeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode":"🌙 Dark Mode";
});


async function getCategories(){
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?c=list`);
    const data = await res.json();
    data.meals.forEach(cat=>{
        const option = document.createElement("option");
        option.value = cat.strCategory;
        option.textContent = cat.strCategory;
        categoryFilter.appendChild(option);
    });
}


async function getRecipes(query="", category=""){
    let url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
    if(category) url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`;
    const res = await fetch(url);
    const data = await res.json();
    displayRecipes(data.meals);
}


function displayRecipes(meals){
    container.innerHTML="";
    if(!meals){container.innerHTML="<h2>No recipes found 😢</h2>"; return;}
    meals.forEach(meal=>{
        const card = document.createElement("div");
        card.className="recipe-card";
        card.innerHTML=`<img src="${meal.strMealThumb}"><h3>${meal.strMeal}</h3>`;
        card.onclick = ()=>showRecipe(meal);
        container.appendChild(card);
    });
}


async function showRecipe(meal){
    currentRecipe = meal;
   
    if(!meal.strInstructions){
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`);
        const data = await res.json();
        meal = data.meals[0];
        currentRecipe = meal;
    }

    document.getElementById("modalTitle").innerText=meal.strMeal;
    document.getElementById("modalImg").src=meal.strMealThumb;
    document.getElementById("instructions").innerText=meal.strInstructions;

    const ingredientsList = document.getElementById("ingredients");
    ingredientsList.innerHTML="";
    for(let i=1;i<=20;i++){
        const ing = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if(ing && ing.trim()!==""){
            const li=document.createElement("li");
            li.innerText=`${measure} ${ing}`;
            ingredientsList.appendChild(li);
        }
    }

    if(meal.strYoutube){
        const videoId = meal.strYoutube.split("v=")[1];
        document.getElementById("video").src=`https://www.youtube.com/embed/${videoId}`;
    }

    modal.style.display="block";
}


closeBtn.onclick = ()=>{
    modal.style.display="none";
    document.getElementById("video").src="";
}


favoriteBtn.addEventListener("click", ()=>{
    if(!favorites.find(f=>f.idMeal===currentRecipe.idMeal)){
        favorites.push(currentRecipe);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        alert("Added to Favorites ❤️");
        displayFavorites();
    }else{
        alert("Already in Favorites");
    }
});


function displayFavorites(){
    favoritesContainer.innerHTML="";
    favorites.forEach(meal=>{
        const card = document.createElement("div");
        card.className="recipe-card";
        card.innerHTML=`<img src="${meal.strMealThumb}"><h3>${meal.strMeal}</h3>`;
        card.onclick = ()=>showRecipe(meal);
        favoritesContainer.appendChild(card);
    });
}


search.addEventListener("input", ()=>getRecipes(search.value, categoryFilter.value));


categoryFilter.addEventListener("change", ()=>getRecipes(search.value, categoryFilter.value));

getCategories();
getRecipes();
displayFavorites();

