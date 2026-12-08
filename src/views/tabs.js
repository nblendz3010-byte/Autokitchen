import {
  QUICK_FILTERS,
  SUPERMARKET_CATEGORIES,
  DIET_OPTIONS,
  ALLERGEN_OPTIONS
} from "../data/recipes.js";
import { store } from "../state/store.js";
import {
  formatEuro,
  formatQuantity,
  escapeHtml,
  renderSpiceMeter,
  getCurrentSeason,
  FALLBACK_DISH_SVG
} from "../utils/format.js";

function renderDishCard(recipe, ctx) {
  const isFav = store.isFavorite(recipe.id);
  const total = recipe.pricePerPerson * ctx.servings;
  return `
    <article class="dish-card">
      <div class="dish-card-media" data-open-recipe="${escapeHtml(recipe.id)}">
        <img src="${escapeHtml(recipe.img || FALLBACK_DISH_SVG)}" alt="${escapeHtml(recipe.title)}" onerror="this.src='${FALLBACK_DISH_SVG}'" />
        ${recipe.isDailyRandom ? `<div class="meal-badges"><span class="media-pill" style="background:rgba(255,149,0,0.92);">Dagelijkse random</span></div>` : ""}
        <button class="dish-card-fav ${isFav ? "is-saved" : ""}" data-toggle-fav="${escapeHtml(recipe.id)}" type="button" aria-label="${isFav ? "Verwijder uit favorieten" : "Bewaar als favoriet"}">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
      </div>
      <div class="dish-card-body">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
          <h3 class="dish-card-title" data-open-recipe="${escapeHtml(recipe.id)}">${escapeHtml(recipe.title)}</h3>
          ${renderSpiceMeter(recipe.spice)}
        </div>
        <p class="dish-card-desc">${escapeHtml(recipe.desc)}</p>
        <div class="dish-card-footer">
          <div class="dish-card-stats">
            ${recipe.prepMinutes} min • ${formatEuro(recipe.pricePerPerson)} p.p. (${formatEuro(total)})
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn-icon" data-add-cart="${escapeHtml(recipe.id)}" type="button" title="Naar boodschappenlijst" aria-label="Voeg ingrediënten van ${escapeHtml(recipe.title)} toe aan boodschappenlijst">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8c.9 0 1.8-.7 2-1.6l1.7-7.4"/></svg>
            </button>
            <button class="btn-secondary btn-sm" data-open-recipe="${escapeHtml(recipe.id)}" type="button">Recept</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function renderTodayView(ctx) {
  const { activeFilter } = store.state;
  const eligible = store.getEligibleRecipes(activeFilter);
  const current = store.getCurrentDish();
  const visible = store.getVisibleRecipes();
  const fixedCount = store.state.recipes.filter((r) => !r.isHidden).length;
  const dailyRandoms = store.getDailyRandoms().filter((r) => !r.isHidden);

  const hasProfileConstraints =
    ctx.diets.length > 0 || ctx.allergies.length > 0 || ctx.dislikes.length > 0 || ctx.maxSpice < 5;

  const profileEligible = store.getEligibleRecipes(null);
  const alternativesBase = eligible.length ? eligible : profileEligible.length ? profileEligible : visible;
  const alternatives = alternativesBase
    .filter((r) => !current || r.id !== current.id)
    .slice(0, 4);

  return `
    <header class="page-header" id="pageHeader">
      <div>
        <h1 class="page-title">Vandaag</h1>
        <p class="page-subtitle">${fixedCount} vaste gerechten • ${dailyRandoms.length} dagelijkse randoms</p>
      </div>
      <button class="family-selector" id="openFamilyBtn" type="button" aria-label="Kies profielen en portiegrootte">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span>${escapeHtml(ctx.label)}</span>
      </button>
    </header>

    <section class="generator-bar" aria-label="Maaltijdgenerator">
      <button class="btn-surprise" id="surpriseBtn" type="button">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>
        <span>Verras me</span>
      </button>
      <div class="chips-scroll" role="group" aria-label="Snelle filters">
        ${QUICK_FILTERS.map(
          (f) => `
          <button class="chip ${activeFilter === f.id ? "is-active" : ""}" data-filter="${f.id}" type="button" aria-pressed="${activeFilter === f.id}">
            ${escapeHtml(f.label)}
          </button>
        `
        ).join("")}
      </div>
    </section>

    ${
      hasProfileConstraints
        ? `
      <div class="constraint-strip" aria-label="Actieve dieet- en smaakfilters">
        <div class="constraint-tags">
          <span>Gefilterd op profiel:</span>
          ${ctx.diets.map((d) => `<span class="constraint-pill">${escapeHtml(DIET_OPTIONS.find((o) => o.id === d)?.label || d)}</span>`).join("")}
          ${ctx.allergies.map((a) => `<span class="constraint-pill">Zonder ${escapeHtml(ALLERGEN_OPTIONS.find((o) => o.id === a)?.label || a)}</span>`).join("")}
          ${ctx.dislikes.map((x) => `<span class="constraint-pill">Geen ${escapeHtml(x)}</span>`).join("")}
          ${ctx.maxSpice < 5 ? `<span class="constraint-pill">Max pikant ${ctx.maxSpice}/5</span>` : ""}
        </div>
        <span class="section-meta">${eligible.length} ${eligible.length === 1 ? "match" : "matches"}</span>
      </div>
    `
        : ""
    }

    ${
      current
        ? (() => {
            const isFav = store.isFavorite(current.id);
            const total = current.pricePerPerson * ctx.servings;
            const dietBadges = (current.diet || []).slice(0, 3);
            return `
          <article class="meal-card" id="mealCard">
            <div class="meal-media">
              <img src="${escapeHtml(current.img || FALLBACK_DISH_SVG)}" alt="${escapeHtml(current.title)}" onerror="this.src='${FALLBACK_DISH_SVG}'" />
              ${
                current.isDailyRandom || dietBadges.length
                  ? `<div class="meal-badges">${current.isDailyRandom ? `<span class="media-pill" style="background:rgba(255,149,0,0.92);">Dagelijkse random</span>` : ""}${dietBadges
                      .map((d) => `<span class="media-pill">${escapeHtml(d.charAt(0).toUpperCase() + d.slice(1))}</span>`)
                      .join("")}</div>`
                  : ""
              }
            </div>
            <div class="meal-body">
              <div class="meal-top">
                <h2 class="meal-title">${escapeHtml(current.title)}</h2>
                ${renderSpiceMeter(current.spice)}
              </div>
              <p class="meal-desc">${escapeHtml(current.desc)}</p>

              <div class="meal-meta">
                <span class="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span>${current.prepMinutes} min • ${escapeHtml(current.difficulty)}</span>
                </span>
                <span class="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/></svg>
                  <span>${formatEuro(current.pricePerPerson)} p.p. • ${formatEuro(total)} totaal</span>
                </span>
              </div>

              <div class="meal-actions">
                <button class="btn-primary" data-open-recipe="${escapeHtml(current.id)}" type="button">
                  <span>Bekijk recept</span>
                </button>
                <button class="btn-secondary ${isFav ? "is-saved" : ""}" data-toggle-fav="${escapeHtml(current.id)}" type="button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  <span>${isFav ? "Bewaard" : "Bewaren"}</span>
                </button>
                <button class="btn-secondary" data-add-cart="${escapeHtml(current.id)}" type="button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8c.9 0 1.8-.7 2-1.6l1.7-7.4"/></svg>
                  <span>Naar boodschappenlijst</span>
                </button>
              </div>
            </div>
          </article>
        `;
          })()
        : `
          <div class="empty-card">
            <div class="empty-title">Geen zichtbare gerechten</div>
            <p class="empty-desc">Voeg zelf een gerecht toe of herstel de standaardgerechten bij Profielen & Beheer.</p>
          </div>
        `
    }

    ${
      alternatives.length
        ? `
      <section class="section-block" aria-label="Snelle suggesties">
        <div class="section-header">
          <h3 class="section-title">Snelle suggesties</h3>
          <span class="section-meta">${eligible.length ? "Afgestemd op profiel" : "Alle gerechten"}</span>
        </div>
        <div class="suggestions-grid">
          ${alternatives
            .map(
              (r) => `
            <button class="suggestion-card" data-select-dish="${escapeHtml(r.id)}" type="button">
              <div class="suggestion-thumb">
                <img src="${escapeHtml(r.img || FALLBACK_DISH_SVG)}" alt="${escapeHtml(r.title)}" onerror="this.src='${FALLBACK_DISH_SVG}'" />
              </div>
              <div class="suggestion-title">${escapeHtml(r.title)}</div>
              <div class="suggestion-meta">${r.prepMinutes} min • ${formatEuro(r.pricePerPerson)} p.p.</div>
            </button>
          `
            )
            .join("")}
        </div>
      </section>
    `
        : ""
    }
  `;
}

export function renderRecommendedView(ctx) {
  const season = getCurrentSeason();
  const dailyRandoms = store.getDailyRandoms().filter((r) => !r.isHidden);
  const profileMatches = store.getEligibleRecipes(null);
  const visible = store.getVisibleRecipes();

  const seasonalPicks = (profileMatches.length ? profileMatches : visible).filter(
    (r) => (r.seasons || []).includes(season.id) || (r.seasons || []).includes("alle")
  );
  const quickWeekday = (profileMatches.length ? profileMatches : visible).filter(
    (r) => r.prepMinutes <= 20
  );
  const budgetPicks = (profileMatches.length ? profileMatches : visible).filter(
    (r) => r.pricePerPerson <= 3.0
  );

  return `
    <header class="page-header" id="pageHeader">
      <div>
        <h1 class="page-title">Aanbevolen</h1>
        <p class="page-subtitle">Gepersonaliseerd voor ${escapeHtml(ctx.label)}</p>
      </div>
      <button class="family-selector" id="openFamilyBtn" type="button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span>Wijzig profiel</span>
      </button>
    </header>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Vandaag nieuw: 10 dagelijkse verrassingen</h2>
        <span class="section-meta">Elke dag 10 randoms buiten de 100 vaste gerechten</span>
      </div>
      <div class="cards-grid">
        ${dailyRandoms.map((r) => renderDishCard(r, ctx)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Past bij jouw voorkeuren</h2>
        <span class="section-meta">${profileMatches.length} gerechten</span>
      </div>
      ${
        profileMatches.length
          ? `<div class="cards-grid">${profileMatches.slice(0, 6).map((r) => renderDishCard(r, ctx)).join("")}</div>`
          : `<div class="empty-card">
              <div class="empty-title">Strenge voorkeuren actief</div>
              <p class="empty-desc">Er zijn geen gerechten die aan alle gecombineerde dieetwensen en allergieën voldoen. Pas je profiel aan of voeg een eigen gerecht toe.</p>
            </div>`
      }
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Seizoenstip: ${escapeHtml(season.label)}</h2>
        <span class="section-meta">${escapeHtml(season.subtitle)}</span>
      </div>
      <div class="cards-grid">
        ${seasonalPicks.slice(0, 4).map((r) => renderDishCard(r, ctx)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Snel doordeweeks (≤ 20 min)</h2>
        <span class="section-meta">${quickWeekday.length} snelle opties</span>
      </div>
      <div class="cards-grid">
        ${quickWeekday.slice(0, 4).map((r) => renderDishCard(r, ctx)).join("")}
      </div>
    </section>

    ${
      budgetPicks.length
        ? `
      <section class="section-block">
        <div class="section-header">
          <h2 class="section-title">Budgetvriendelijk (t/m €3,00 p.p.)</h2>
          <span class="section-meta">${budgetPicks.length} gerechten</span>
        </div>
        <div class="cards-grid">
          ${budgetPicks.slice(0, 4).map((r) => renderDishCard(r, ctx)).join("")}
        </div>
      </section>
    `
        : ""
    }
  `;
}

export function renderFavoritesView(ctx, searchQuery = "") {
  const favIds = new Set(store.state.favorites);
  const allFavs = store.getAllRecipes().filter((r) => favIds.has(r.id) && !r.isHidden);
  const q = searchQuery.trim().toLowerCase();
  const filtered = q
    ? allFavs.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.desc.toLowerCase().includes(q) ||
          (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q))
      )
    : allFavs;

  return `
    <header class="page-header" id="pageHeader">
      <div>
        <h1 class="page-title">Favorieten</h1>
        <p class="page-subtitle">${allFavs.length} bewaarde ${allFavs.length === 1 ? "gerecht" : "gerechten"}</p>
      </div>
    </header>

    ${
      allFavs.length
        ? `
      <div class="search-bar">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" id="favSearchInput" placeholder="Zoek in favorieten of ingrediënten…" value="${escapeHtml(searchQuery)}" aria-label="Zoek in favorieten" />
      </div>
      ${
        filtered.length
          ? `<div class="cards-grid">${filtered.map((r) => renderDishCard(r, ctx)).join("")}</div>`
          : `<div class="empty-card"><div class="empty-title">Geen resultaten</div><p class="empty-desc">Geen favoriete gerechten gevonden voor "${escapeHtml(searchQuery)}".</p></div>`
      }
    `
        : `
      <div class="empty-card">
        <div class="empty-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </div>
        <div class="empty-title">Nog geen favorieten</div>
        <p class="empty-desc">Tik op "Bewaren" bij een gerecht op Vandaag of Aanbevolen om je lievelingsmaaltijden hier terug te vinden.</p>
        <button class="btn-primary" data-nav="vandaag" type="button">Ontdek gerechten</button>
      </div>
    `
    }
  `;
}

export function renderGroceriesView() {
  const { groceries, groceryDishes } = store.state;
  const uncheckedCount = groceries.filter((g) => !g.checked).length;
  const checkedCount = groceries.length - uncheckedCount;

  const grouped = new Map();
  for (const cat of SUPERMARKET_CATEGORIES) {
    const items = groceries.filter((g) => g.category === cat);
    if (items.length) grouped.set(cat, items);
  }
  const leftovers = groceries.filter((g) => !SUPERMARKET_CATEGORIES.includes(g.category));
  if (leftovers.length) grouped.set("Overig", [...(grouped.get("Overig") || []), ...leftovers]);

  return `
    <header class="page-header" id="pageHeader">
      <div>
        <h1 class="page-title">Boodschappen</h1>
        <p class="page-subtitle">${uncheckedCount} te halen • ${checkedCount} afgevinkt</p>
      </div>
      ${
        groceries.length
          ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${checkedCount > 0 ? `<button class="btn-secondary btn-sm" id="clearCheckedBtn" type="button">Afgevinkte wissen</button>` : ""}
          <button class="btn-danger btn-sm" id="clearAllGroceriesBtn" type="button">Lijst legen</button>
        </div>
      `
          : ""
      }
    </header>

    ${
      groceryDishes.length
        ? `
      <div class="constraint-strip" style="margin-bottom:16px;">
        <div class="constraint-tags">
          <span>Gekozen gerechten:</span>
          ${groceryDishes.map((d) => `<span class="constraint-pill">${escapeHtml(d.title)} (${d.servings}p)</span>`).join("")}
        </div>
      </div>
    `
        : ""
    }

    <form class="inline-add-form" id="addGroceryForm">
      <input class="input" type="text" name="name" placeholder="Extra item toevoegen (bijv. Koffiebonen)" required aria-label="Productnaam" />
      <input class="input" type="number" name="amount" value="1" min="0.1" step="0.1" aria-label="Aantal" />
      <input class="input" type="text" name="unit" value="stuks" placeholder="Eenheid" aria-label="Eenheid" />
      <select class="select" name="category" aria-label="Supermarktcategorie">
        ${SUPERMARKET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
      </select>
      <button class="btn-primary btn-sm" type="submit" style="height:42px;">Toevoegen</button>
    </form>

    ${
      groceries.length
        ? Array.from(grouped.entries())
            .map(
              ([cat, items]) => `
        <section class="grouped-card" aria-label="${escapeHtml(cat)}">
          <div class="grouped-card-header">
            <span>${escapeHtml(cat)}</span>
            <span>${items.filter((i) => !i.checked).length}/${items.length}</span>
          </div>
          ${items
            .map(
              (item) => `
            <div class="list-row">
              <button class="check-btn ${item.checked ? "is-checked" : ""}" data-toggle-grocery="${escapeHtml(item.id)}" type="button" aria-label="${item.checked ? "Markeer als nog te halen" : "Vink af"}">
                ${item.checked ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
              </button>
              <div class="grocery-main" data-toggle-grocery="${escapeHtml(item.id)}">
                <div class="grocery-name ${item.checked ? "is-checked" : ""}">${escapeHtml(item.name)}</div>
                <div class="grocery-sub">${escapeHtml((item.sources || []).join(" • "))}</div>
              </div>
              <div class="grocery-qty">${escapeHtml(formatQuantity(item.amount, item.unit))}</div>
              <button class="btn-icon" data-remove-grocery="${escapeHtml(item.id)}" type="button" aria-label="Verwijder ${escapeHtml(item.name)}" style="width:32px;height:32px;border:none;background:transparent;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          `
            )
            .join("")}
        </section>
      `
            )
            .join("")
        : `
      <div class="empty-card">
        <div class="empty-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8c.9 0 1.8-.7 2-1.6l1.7-7.4"/></svg>
        </div>
        <div class="empty-title">Je boodschappenlijst is leeg</div>
        <p class="empty-desc">Tik op "Naar boodschappenlijst" bij een gerecht. Ingrediënten worden automatisch opgeteld en gesorteerd per supermarktcategorie.</p>
        <button class="btn-primary" data-nav="vandaag" type="button">Kies een gerecht</button>
      </div>
    `
    }
  `;
}

export function renderManageView(ctx, subTab = "profielen", dishSearch = "", dishScope = "alle") {
  const { profiles, activeProfileIds, recipes, deletedSeedIds } = store.state;
  const dailyRandoms = store.getDailyRandoms();
  const allRecipes = [...recipes, ...dailyRandoms];
  const fixedOnly = recipes.filter((r) => !r.isCustom);
  const customOnly = recipes.filter((r) => r.isCustom);

  let scoped = allRecipes;
  if (dishScope === "vast") scoped = fixedOnly;
  else if (dishScope === "dagelijks") scoped = dailyRandoms;
  else if (dishScope === "eigen") scoped = customOnly;

  const q = dishSearch.trim().toLowerCase();
  const filteredRecipes = q
    ? scoped.filter((r) => r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q))
    : scoped;

  return `
    <header class="page-header" id="pageHeader">
      <div>
        <h1 class="page-title">Profielen & Beheer</h1>
        <p class="page-subtitle">Beheer gezinsprofielen, dieetwensen en je receptendatabase</p>
      </div>
    </header>

    <div class="segmented" role="tablist" aria-label="Beheeronderdelen">
      <button class="segmented-btn ${subTab === "profielen" ? "is-active" : ""}" data-manage-subtab="profielen" type="button" role="tab" aria-selected="${subTab === "profielen"}">Profielen (${profiles.length})</button>
      <button class="segmented-btn ${subTab === "gerechten" ? "is-active" : ""}" data-manage-subtab="gerechten" type="button" role="tab" aria-selected="${subTab === "gerechten"}">Gerechten (${allRecipes.length})</button>
    </div>

    ${
      subTab === "profielen"
        ? `
      <div class="section-header">
        <div>
          <h2 class="section-title">Wie eet er vandaag mee?</h2>
          <p class="section-meta">Schakel meerdere profielen in voor Gezinsmodus: dieetwensen, allergieën en pittigheid worden automatisch gecombineerd.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-secondary btn-sm" id="selectAllProfilesBtn" type="button">Hele gezin combineren</button>
          <button class="btn-primary btn-sm" id="newProfileBtn" type="button">+ Nieuw profiel</button>
        </div>
      </div>

      <div class="cards-grid" style="margin-bottom:24px;">
        ${profiles
          .map((p) => {
            const active = activeProfileIds.includes(p.id);
            const initial = (p.name || "?").trim().charAt(0).toUpperCase();
            return `
            <article class="profile-card ${active ? "is-selected" : ""}">
              <div class="profile-head">
                <div class="avatar" style="background:${escapeHtml(p.color || "#FF9500")}">${escapeHtml(initial)}</div>
                <div class="profile-meta">
                  <div class="profile-name">${escapeHtml(p.name)}</div>
                  <div class="profile-sub">${p.servings} ${p.servings === 1 ? "persoon" : "personen"} • Max pikant ${p.maxSpice}/5</div>
                </div>
                <button class="btn-secondary btn-sm ${active ? "is-saved" : ""}" data-toggle-profile="${escapeHtml(p.id)}" type="button">
                  ${active ? "Actief" : "Selecteer"}
                </button>
              </div>

              <div class="pill-list">
                ${(p.diets || []).map((d) => `<span class="tag-pill is-accent">${escapeHtml(DIET_OPTIONS.find((o) => o.id === d)?.label || d)}</span>`).join("")}
                ${(p.allergies || []).map((a) => `<span class="tag-pill is-danger">Allergie: ${escapeHtml(ALLERGEN_OPTIONS.find((o) => o.id === a)?.label || a)}</span>`).join("")}
                ${(p.dislikes || []).map((x) => `<span class="tag-pill">Lust geen ${escapeHtml(x)}</span>`).join("")}
                ${!(p.diets?.length || p.allergies?.length || p.dislikes?.length) ? `<span class="tag-pill">Geen dieetbeperkingen</span>` : ""}
              </div>

              <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:auto;padding-top:8px;border-top:0.5px solid var(--hairline);">
                <button class="btn-secondary btn-sm" data-activate-single-profile="${escapeHtml(p.id)}" type="button">Alleen ${escapeHtml(p.name)}</button>
                <button class="btn-secondary btn-sm" data-edit-profile="${escapeHtml(p.id)}" type="button">Bewerken</button>
                ${profiles.length > 1 ? `<button class="btn-danger btn-sm" data-delete-profile="${escapeHtml(p.id)}" type="button">Verwijder</button>` : ""}
              </div>
            </article>
          `;
          })
          .join("")}
      </div>

      <div class="grouped-card">
        <div class="grouped-card-header"><span>Actieve combinatie</span><span>${escapeHtml(ctx.label)}</span></div>
        <div class="list-row">
          <div class="grocery-main">
            <div class="grocery-name">Gecombineerde dieetwensen & allergieën</div>
            <div class="grocery-sub">
              ${ctx.diets.length ? `Dieet: ${ctx.diets.join(", ")}` : "Geen dieetwensen"} •
              ${ctx.allergies.length ? `Vrij van: ${ctx.allergies.join(", ")}` : "Geen allergieën"} •
              Max pittigheid: ${ctx.maxSpice}/5
            </div>
          </div>
          <div class="grocery-qty">${store.getEligibleRecipes(null).length} matches</div>
        </div>
      </div>
    `
        : `
      <div class="section-header" style="flex-wrap:wrap;">
        <div>
          <h2 class="section-title">Gerechten beheren</h2>
          <p class="section-meta">Voeg eigen recepten toe, bewerk bestaande gerechten, verberg tijdelijk of verwijder definitief.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${deletedSeedIds.length ? `<button class="btn-secondary btn-sm" id="restoreSeedsBtn" type="button">Herstel standaard (${deletedSeedIds.length})</button>` : ""}
          <button class="btn-primary btn-sm" id="newRecipeBtn" type="button">+ Eigen gerecht</button>
        </div>
      </div>

      <div class="chips-scroll" style="margin-bottom:14px;" role="group" aria-label="Filter gerechten">
        <button class="chip ${dishScope === "alle" ? "is-active" : ""}" data-dish-scope="alle" type="button">Alle (${allRecipes.length})</button>
        <button class="chip ${dishScope === "vast" ? "is-active" : ""}" data-dish-scope="vast" type="button">Vast (${fixedOnly.length})</button>
        <button class="chip ${dishScope === "dagelijks" ? "is-active" : ""}" data-dish-scope="dagelijks" type="button">Dagelijkse randoms (${dailyRandoms.length})</button>
        <button class="chip ${dishScope === "eigen" ? "is-active" : ""}" data-dish-scope="eigen" type="button">Eigen (${customOnly.length})</button>
      </div>

      <div class="search-bar">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" id="manageDishSearch" placeholder="Zoek in ${filteredRecipes.length} gerechten…" value="${escapeHtml(dishSearch)}" aria-label="Zoek gerecht" />
      </div>

      <div class="grouped-card">
        ${
          filteredRecipes.length
            ? filteredRecipes
                .map(
                  (r) => `
          <div class="manage-row" style="${r.isHidden ? "opacity:0.55;" : ""}">
            <img class="manage-thumb" src="${escapeHtml(r.img || FALLBACK_DISH_SVG)}" alt="${escapeHtml(r.title)}" onerror="this.src='${FALLBACK_DISH_SVG}'" />
            <div class="manage-info">
              <div class="manage-title">
                ${escapeHtml(r.title)}
                ${r.isDailyRandom ? `<span class="tag-pill is-accent" style="margin-left:6px;">Dagelijks</span>` : ""}
                ${r.isCustom ? `<span class="tag-pill is-accent" style="margin-left:6px;">Eigen</span>` : ""}
                ${r.isHidden ? `<span class="tag-pill" style="margin-left:6px;">Verborgen</span>` : ""}
              </div>
              <div class="manage-sub">${r.prepMinutes} min • ${formatEuro(r.pricePerPerson)} p.p. • Pikant ${r.spice}/5</div>
            </div>
            <div class="manage-actions">
              ${
                r.isDailyRandom
                  ? `<button class="btn-primary btn-sm" data-promote-daily="${escapeHtml(r.id)}" type="button">Bewaar vast</button>
                     <button class="btn-secondary btn-sm" data-toggle-hide-recipe="${escapeHtml(r.id)}" type="button">${r.isHidden ? "Tonen" : "Verberg"}</button>`
                  : `<button class="btn-secondary btn-sm" data-edit-recipe="${escapeHtml(r.id)}" type="button">Bewerken</button>
                     <button class="btn-secondary btn-sm" data-toggle-hide-recipe="${escapeHtml(r.id)}" type="button">${r.isHidden ? "Tonen" : "Verberg"}</button>
                     <button class="btn-danger btn-sm" data-delete-recipe="${escapeHtml(r.id)}" type="button">Verwijder</button>`
              }
            </div>
          </div>
        `
                )
                .join("")
            : `<div class="list-row"><div class="grocery-main"><div class="grocery-name">Geen gerechten gevonden</div></div></div>`
        }
      </div>
    `
    }
  `;
}
