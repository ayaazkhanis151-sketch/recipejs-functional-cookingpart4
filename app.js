const RecipeApp = (() => {
  // ====== State Variables ======
  let searchQuery = "";
  let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];

  // ====== Recipe Data ======
  const recipes = [
    {
      id: 1,
      title: "Spaghetti with Tomato Sauce",
      ingredients: ["200g spaghetti", "2 tomatoes", "1 onion", "2 cloves garlic", "Salt", "Olive oil", "Basil leaves"],
      steps: [
        "Boil water with salt",
        "Cook spaghetti until al dente",
        {
          text: "Prepare sauce",
          substeps: [
            "Chop tomatoes and onion",
            "Heat olive oil in pan",
            "Add garlic and sauté",
            "Add tomatoes and onion",
            {
              text: "Season sauce",
              substeps: ["Add salt", "Add basil", "Simmer 10 mins"]
            }
          ]
        },
        "Drain spaghetti and mix with sauce",
        "Serve hot"
      ]
    },
    {
      id: 2,
      title: "Pancakes",
      ingredients: ["1 cup flour", "1 egg", "1 cup milk", "2 tbsp sugar", "1 tsp baking powder", "Butter for frying"],
      steps: [
        "Mix flour, sugar, baking powder",
        "Add milk and egg, whisk to smooth batter",
        "Heat pan with butter",
        "Pour batter and cook each side until golden",
        "Serve with syrup"
      ]
    },
    {
      id: 3,
      title: "Grilled Cheese Sandwich",
      ingredients: ["2 slices of bread", "2 slices cheese", "Butter"],
      steps: [
        "Butter the bread slices",
        "Place cheese between slices",
        "Grill on pan until golden brown each side",
        "Serve warm"
      ]
    },
    {
      id: 4,
      title: "Omelette",
      ingredients: ["2 eggs", "Salt", "Pepper", "1 tbsp milk", "Butter", "Chopped veggies optional"],
      steps: [
        "Beat eggs with milk, salt, and pepper",
        "Heat butter in pan",
        "Pour egg mixture",
        {
          text: "Add fillings",
          substeps: ["Cheese", "Veggies"]
        },
        "Cook until set and fold",
        "Serve hot"
      ]
    }
  ];

  // ====== DOM References ======
  const recipeContainer = document.querySelector('#recipe-container');
  const recipeCounter = document.querySelector('#recipe-counter');
  const searchInput = document.querySelector('#search-input');
  const clearSearchBtn = document.querySelector('#clear-search');
  const favoritesOnlyCheckbox = document.querySelector('#favorites-only');

  // ====== Recursive Step Renderer ======
  const renderSteps = (steps) => {
    return `<ul>
      ${steps.map(step => {
        if (typeof step === 'string') return `<li>${step}</li>`;
        else return `<li>${step.text}${renderSteps(step.substeps)}</li>`;
      }).join('')}
    </ul>`;
  };

  const createStepsHTML = (recipe) => renderSteps(recipe.steps);
  const createIngredientsHTML = (recipe) => `<ul>${recipe.ingredients.map(item => `<li>${item}</li>`).join('')}</ul>`;

  // ====== Recipe Card ======
  const createRecipeCard = (recipe) => {
    const isFavorited = favorites.includes(recipe.id);
    return `
      <div class="recipe-card">
        <h2>${recipe.title}</h2>
        <button class="toggle-btn" data-recipe-id="${recipe.id}" data-toggle="steps">Show Steps</button>
        <button class="toggle-btn" data-recipe-id="${recipe.id}" data-toggle="ingredients">Show Ingredients</button>
        <button class="favorite-btn ${isFavorited ? 'favorited' : ''}" data-recipe-id="${recipe.id}">&#10084;</button>
        <div class="steps-container" id="steps-${recipe.id}">${createStepsHTML(recipe)}</div>
        <div class="ingredients-container" id="ingredients-${recipe.id}">${createIngredientsHTML(recipe)}</div>
      </div>
    `;
  };

  // ====== Filtering & Search ======
  const applyFilters = () => {
    let filtered = [...recipes];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some(ing => ing.toLowerCase().includes(q))
      );
    }

    // Favorites-only filter
    if (favoritesOnlyCheckbox.checked) {
      filtered = filtered.filter(r => favorites.includes(r.id));
    }

    return filtered;
  };

  // ====== Recipe Counter ======
  const updateCounter = (filtered) => {
    recipeCounter.textContent = `Showing ${filtered.length} of ${recipes.length} recipes`;
  };

  // ====== Render ======
  const updateDisplay = () => {
    const filtered = applyFilters();
    updateCounter(filtered);
    recipeContainer.innerHTML = filtered.map(createRecipeCard).join('');
  };

  // ====== Favorites Management ======
  const toggleFavorite = (recipeId) => {
    recipeId = Number(recipeId);
    if (favorites.includes(recipeId)) {
      favorites = favorites.filter(id => id !== recipeId);
    } else {
      favorites.push(recipeId);
    }
    localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
    updateDisplay();
  };

  // ====== Debounced Search ======
  let debounceTimer;
  const handleSearchInput = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = searchInput.value;
      clearSearchBtn.style.display = searchQuery ? 'inline' : 'none';
      updateDisplay();
    }, 300);
  };

  const clearSearch = () => {
    searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    updateDisplay();
  };

  // ====== Event Delegation ======
  const setupEventListeners = () => {
    recipeContainer.addEventListener('click', (e) => {
      const button = e.target;
      const recipeId = button.dataset.recipeId;

      if (button.classList.contains('toggle-btn')) {
        const toggleType = button.dataset.toggle;
        const container = document.getElementById(`${toggleType}-${recipeId}`);
        container.classList.toggle('visible');
        button.textContent = container.classList.contains('visible')
          ? `Hide ${toggleType.charAt(0).toUpperCase() + toggleType.slice(1)}`
          : `Show ${toggleType.charAt(0).toUpperCase() + toggleType.slice(1)}`;
      }

      if (button.classList.contains('favorite-btn')) {
        toggleFavorite(recipeId);
      }
    });

    searchInput.addEventListener('input', handleSearchInput);
    clearSearchBtn.addEventListener('click', clearSearch);
    favoritesOnlyCheckbox.addEventListener('
