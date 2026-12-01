// All network code lives here so the screens stay simple.
// TheMealDB free API: https://www.themealdb.com/api.php
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`);
  }
  return response.json();
}

// Search URL: search.php?s=<name>
// The API returns { meals: null } when nothing matches, so we turn that into [].
// We keep only the fields the list screen needs.
export async function searchMeals(query, signal) {
  const data = await getJson(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`, signal);
  return (data.meals || []).map((meal) => ({
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    thumbnail: meal.strMealThumb,
  }));
}

// Detail URL: lookup.php?i=<id>
// The API stores ingredients as strIngredient1..20 and strMeasure1..20,
// so we collect them into one clean array.
export async function getMeal(id, signal) {
  const data = await getJson(`${BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`, signal);
  const meal = data.meals && data.meals[0];
  if (!meal) {
    throw new Error('Recipe not found');
  }

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal[`strIngredient${i}`] || '').trim();
    const measure = (meal[`strMeasure${i}`] || '').trim();
    if (name) {
      ingredients.push({ name, measure });
    }
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    image: meal.strMealThumb,
    instructions: meal.strInstructions || '',
    ingredients,
  };
}
