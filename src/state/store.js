import { SEED_RECIPES, DEFAULT_PROFILES, SUPERMARKET_CATEGORIES } from "../data/recipes.js";

const STORAGE_KEY = "eet_app_state_v1";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getDefaultState() {
  return {
    recipes: clone(SEED_RECIPES),
    deletedSeedIds: [],
    profiles: clone(DEFAULT_PROFILES),
    activeProfileIds: [DEFAULT_PROFILES[0].id, DEFAULT_PROFILES[1].id],
    customServingsOverride: null,
    favorites: ["kip-pesto-pasta", "zalm-citroen"],
    currentDishId: "kip-pesto-pasta",
    activeFilter: null,
    groceries: [],
    groceryDishes: [],
    checkedStepsByRecipe: {},
    activeTab: "vandaag"
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw);
      const defaults = getDefaultState();

      // Merge any missing seed recipes unless user explicitly deleted them
      const deletedSet = new Set(parsed.deletedSeedIds || []);
      const existingMap = new Map((parsed.recipes || []).map((r) => [r.id, r]));
      const mergedRecipes = [];

      for (const seed of SEED_RECIPES) {
        if (deletedSet.has(seed.id)) continue;
        if (existingMap.has(seed.id)) {
          mergedRecipes.push(existingMap.get(seed.id));
          existingMap.delete(seed.id);
        } else {
          mergedRecipes.push(clone(seed));
        }
      }
      // Append custom recipes
      for (const custom of existingMap.values()) {
        mergedRecipes.push(custom);
      }

      const profiles = Array.isArray(parsed.profiles) && parsed.profiles.length
        ? parsed.profiles
        : defaults.profiles;

      const validProfileIds = new Set(profiles.map((p) => p.id));
      let activeProfileIds = (parsed.activeProfileIds || []).filter((id) => validProfileIds.has(id));
      if (!activeProfileIds.length) {
        activeProfileIds = [profiles[0].id];
      }

      return {
        ...defaults,
        ...parsed,
        recipes: mergedRecipes,
        profiles,
        activeProfileIds
      };
    } catch {
      return getDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota exceeded gracefully
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    for (const fn of this.listeners) fn(this.state);
  }

  // Computed combined household / active profile constraints
  getActiveConstraintContext() {
    const activeProfiles = this.state.profiles.filter((p) =>
      this.state.activeProfileIds.includes(p.id)
    );
    const list = activeProfiles.length ? activeProfiles : [this.state.profiles[0]];

    const diets = new Set();
    const allergies = new Set();
    const dislikes = new Set();
    let maxSpice = 5;
    let combinedServings = 0;

    for (const p of list) {
      (p.diets || []).forEach((d) => diets.add(d));
      (p.allergies || []).forEach((a) => allergies.add(a));
      (p.dislikes || []).forEach((d) => {
        const clean = d.trim().toLowerCase();
        if (clean) dislikes.add(clean);
      });
      maxSpice = Math.min(maxSpice, Number.isFinite(p.maxSpice) ? p.maxSpice : 5);
      combinedServings += Math.max(1, Number(p.servings) || 1);
    }

    const servings = this.state.customServingsOverride ?? combinedServings;
    const label =
      list.length === 1
        ? `${list[0].name} • ${servings} ${servings === 1 ? "persoon" : "personen"}`
        : list.length === this.state.profiles.length
          ? `Gezin (${list.length}) • ${servings} ${servings === 1 ? "persoon" : "personen"}`
          : `${list.map((p) => p.name).join(" + ")} • ${servings} ${servings === 1 ? "persoon" : "personen"}`;

    return {
      profiles: list,
      diets: [...diets],
      allergies: [...allergies],
      dislikes: [...dislikes],
      maxSpice,
      servings,
      label
    };
  }

  matchesProfile(recipe, ctx = this.getActiveConstraintContext()) {
    if (recipe.isHidden) return false;
    if (recipe.spice > ctx.maxSpice) return false;

    for (const diet of ctx.diets) {
      if (!(recipe.diet || []).includes(diet)) return false;
    }

    for (const allergen of ctx.allergies) {
      if ((recipe.allergens || []).includes(allergen)) return false;
    }

    if (ctx.dislikes.length) {
      const hay = [
        recipe.title,
        recipe.desc,
        ...(recipe.ingredients || []).map((i) => i.name)
      ]
        .join(" ")
        .toLowerCase();
      for (const bad of ctx.dislikes) {
        if (hay.includes(bad)) return false;
      }
    }

    return true;
  }

  matchesQuickFilter(recipe, filterId) {
    if (!filterId) return true;
    if (filterId === "20min") return recipe.prepMinutes <= 20 || (recipe.tags || []).includes("20min");
    if (filterId === "budget") return recipe.pricePerPerson <= 3.0 || (recipe.tags || []).includes("budget");
    if (filterId === "gezond") return (recipe.tags || []).includes("gezond");
    if (filterId === "comfort") return (recipe.tags || []).includes("comfort");
    if (filterId === "vegetarisch") return (recipe.diet || []).includes("vegetarisch");
    if (filterId === "pittig") return recipe.spice >= 3 || (recipe.tags || []).includes("pittig");
    return true;
  }

  getVisibleRecipes() {
    return this.state.recipes.filter((r) => !r.isHidden);
  }

  getEligibleRecipes(filterId = this.state.activeFilter) {
    const ctx = this.getActiveConstraintContext();
    return this.state.recipes.filter(
      (r) => this.matchesProfile(r, ctx) && this.matchesQuickFilter(r, filterId)
    );
  }

  getCurrentDish() {
    const eligible = this.getEligibleRecipes(this.state.activeFilter);
    if (eligible.length) {
      return eligible.find((r) => r.id === this.state.currentDishId) || eligible[0];
    }
    const profileEligible = this.getEligibleRecipes(null);
    if (profileEligible.length) {
      return profileEligible.find((r) => r.id === this.state.currentDishId) || profileEligible[0];
    }
    const visible = this.getVisibleRecipes();
    return (
      visible.find((r) => r.id === this.state.currentDishId) ||
      visible[0] ||
      this.state.recipes[0] ||
      null
    );
  }

  ensureCurrentDishMatchesProfile() {
    const profileEligible = this.getEligibleRecipes(this.state.activeFilter);
    const pool = profileEligible.length ? profileEligible : this.getEligibleRecipes(null);
    if (pool.length && !pool.some((r) => r.id === this.state.currentDishId)) {
      this.state.currentDishId = pool[0].id;
    }
  }

  setTab(tab) {
    this.state.activeTab = tab;
    this.emit();
  }

  setCurrentDish(id) {
    this.state.currentDishId = id;
    this.emit();
  }

  setActiveFilter(filterId) {
    this.state.activeFilter = this.state.activeFilter === filterId ? null : filterId;
    const pool = this.getEligibleRecipes(this.state.activeFilter);
    if (pool.length && !pool.some((r) => r.id === this.state.currentDishId)) {
      this.state.currentDishId = pool[0].id;
    }
    this.emit();
  }

  surpriseMe() {
    let pool = this.getEligibleRecipes(this.state.activeFilter);
    let fallbackUsed = false;
    if (!pool.length) {
      // Relax quick filter if strict profile + filter yields 0
      pool = this.getEligibleRecipes(null);
      fallbackUsed = true;
    }
    if (!pool.length) {
      pool = this.getVisibleRecipes();
      fallbackUsed = true;
    }
    if (!pool.length) return { dish: null, fallbackUsed };

    const alternatives = pool.filter((r) => r.id !== this.state.currentDishId);
    const candidates = alternatives.length ? alternatives : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    this.state.currentDishId = picked.id;
    this.emit();
    return { dish: picked, fallbackUsed };
  }

  setServingsOverride(n) {
    this.state.customServingsOverride = Math.max(1, Math.min(16, Number(n) || 1));
    this.emit();
  }

  resetServingsOverride() {
    this.state.customServingsOverride = null;
    this.emit();
  }

  toggleFavorite(id) {
    const idx = this.state.favorites.indexOf(id);
    let added = false;
    if (idx >= 0) {
      this.state.favorites.splice(idx, 1);
    } else {
      this.state.favorites.push(id);
      added = true;
    }
    this.emit();
    return added;
  }

  isFavorite(id) {
    return this.state.favorites.includes(id);
  }

  // Grocery aggregation with automatic merging by ingredient name + unit
  addDishToGroceries(recipeId, servings = this.getActiveConstraintContext().servings) {
    const recipe = this.state.recipes.find((r) => r.id === recipeId);
    if (!recipe) return 0;

    const factor = servings / (recipe.baseServings || 4);
    let addedCount = 0;

    for (const ing of recipe.ingredients || []) {
      const scaledAmount = Math.round(ing.amount * factor * 10) / 10;
      const keyName = ing.name.trim().toLowerCase();
      const keyUnit = (ing.unit || "").trim().toLowerCase();
      const category = SUPERMARKET_CATEGORIES.includes(ing.category) ? ing.category : "Overig";

      const existing = this.state.groceries.find(
        (g) =>
          !g.checked &&
          g.name.trim().toLowerCase() === keyName &&
          (g.unit || "").trim().toLowerCase() === keyUnit
      );

      if (existing) {
        existing.amount = Math.round((existing.amount + scaledAmount) * 10) / 10;
        if (!existing.sources.includes(recipe.title)) {
          existing.sources.push(recipe.title);
        }
      } else {
        this.state.groceries.push({
          id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: ing.name.trim(),
          amount: scaledAmount,
          unit: ing.unit || "",
          category,
          checked: false,
          sources: [recipe.title]
        });
      }
      addedCount++;
    }

    if (!this.state.groceryDishes.some((d) => d.id === recipe.id)) {
      this.state.groceryDishes.push({ id: recipe.id, title: recipe.title, servings });
    }

    this.emit();
    return addedCount;
  }

  addCustomGroceryItem(name, amount, unit, category) {
    if (!name.trim()) return;
    this.state.groceries.push({
      id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      amount: Number(amount) || 1,
      unit: (unit || "stuks").trim(),
      category: SUPERMARKET_CATEGORIES.includes(category) ? category : "Overig",
      checked: false,
      sources: ["Handmatig"]
    });
    this.emit();
  }

  toggleGroceryItem(id) {
    const item = this.state.groceries.find((g) => g.id === id);
    if (item) {
      item.checked = !item.checked;
      this.emit();
    }
  }

  removeGroceryItem(id) {
    this.state.groceries = this.state.groceries.filter((g) => g.id !== id);
    this.emit();
  }

  clearCheckedGroceries() {
    this.state.groceries = this.state.groceries.filter((g) => !g.checked);
    this.emit();
  }

  clearAllGroceries() {
    this.state.groceries = [];
    this.state.groceryDishes = [];
    this.emit();
  }

  getUncheckedGroceryCount() {
    return this.state.groceries.filter((g) => !g.checked).length;
  }

  // Cooking step check-off
  toggleCookingStep(recipeId, stepIdx) {
    const list = this.state.checkedStepsByRecipe[recipeId] || [];
    const pos = list.indexOf(stepIdx);
    if (pos >= 0) {
      list.splice(pos, 1);
    } else {
      list.push(stepIdx);
    }
    this.state.checkedStepsByRecipe[recipeId] = list;
    this.emit();
  }

  resetCookingSteps(recipeId) {
    this.state.checkedStepsByRecipe[recipeId] = [];
    this.emit();
  }

  // Profile management
  toggleActiveProfile(profileId) {
    const idx = this.state.activeProfileIds.indexOf(profileId);
    if (idx >= 0) {
      if (this.state.activeProfileIds.length === 1) return false; // Always keep at least 1 active
      this.state.activeProfileIds.splice(idx, 1);
    } else {
      this.state.activeProfileIds.push(profileId);
    }
    this.state.customServingsOverride = null;
    this.ensureCurrentDishMatchesProfile();
    this.emit();
    return true;
  }

  selectSingleProfile(profileId) {
    this.state.activeProfileIds = [profileId];
    this.state.customServingsOverride = null;
    this.ensureCurrentDishMatchesProfile();
    this.emit();
  }

  selectAllProfiles() {
    this.state.activeProfileIds = this.state.profiles.map((p) => p.id);
    this.state.customServingsOverride = null;
    this.ensureCurrentDishMatchesProfile();
    this.emit();
  }

  saveProfile(profileData) {
    if (profileData.id) {
      const idx = this.state.profiles.findIndex((p) => p.id === profileData.id);
      if (idx >= 0) {
        this.state.profiles[idx] = { ...this.state.profiles[idx], ...profileData };
      }
    } else {
      const newProfile = {
        ...profileData,
        id: `profiel-${Date.now().toString(36)}`
      };
      this.state.profiles.push(newProfile);
      this.state.activeProfileIds.push(newProfile.id);
    }
    this.state.customServingsOverride = null;
    this.ensureCurrentDishMatchesProfile();
    this.emit();
  }

  deleteProfile(profileId) {
    if (this.state.profiles.length <= 1) return false;
    this.state.profiles = this.state.profiles.filter((p) => p.id !== profileId);
    this.state.activeProfileIds = this.state.activeProfileIds.filter((id) => id !== profileId);
    if (!this.state.activeProfileIds.length) {
      this.state.activeProfileIds = [this.state.profiles[0].id];
    }
    this.state.customServingsOverride = null;
    this.ensureCurrentDishMatchesProfile();
    this.emit();
    return true;
  }

  // Recipe CRUD
  saveRecipe(recipeData) {
    if (recipeData.id) {
      const idx = this.state.recipes.findIndex((r) => r.id === recipeData.id);
      if (idx >= 0) {
        this.state.recipes[idx] = { ...this.state.recipes[idx], ...recipeData };
        this.emit();
        return this.state.recipes[idx];
      }
    }
    const created = {
      ...recipeData,
      id: `custom-${Date.now().toString(36)}`,
      isCustom: true,
      isHidden: false
    };
    this.state.recipes.unshift(created);
    this.state.currentDishId = created.id;
    this.emit();
    return created;
  }

  toggleHideRecipe(id) {
    const recipe = this.state.recipes.find((r) => r.id === id);
    if (!recipe) return false;
    recipe.isHidden = !recipe.isHidden;
    if (recipe.isHidden && this.state.currentDishId === id) {
      const next = this.getVisibleRecipes()[0];
      this.state.currentDishId = next ? next.id : null;
    }
    this.emit();
    return recipe.isHidden;
  }

  deleteRecipe(id) {
    const target = this.state.recipes.find((r) => r.id === id);
    if (!target) return;
    if (!target.isCustom && !this.state.deletedSeedIds.includes(id)) {
      this.state.deletedSeedIds.push(id);
    }
    this.state.recipes = this.state.recipes.filter((r) => r.id !== id);
    this.state.favorites = this.state.favorites.filter((fid) => fid !== id);
    if (this.state.currentDishId === id) {
      const next = this.getVisibleRecipes()[0];
      this.state.currentDishId = next ? next.id : null;
    }
    this.emit();
  }

  restoreDefaultRecipes() {
    const customRecipes = this.state.recipes.filter((r) => r.isCustom);
    this.state.deletedSeedIds = [];
    this.state.recipes = [...clone(SEED_RECIPES), ...customRecipes];
    if (!this.state.currentDishId && this.state.recipes.length) {
      this.state.currentDishId = this.state.recipes[0].id;
    }
    this.emit();
  }
}

export const store = new Store();
