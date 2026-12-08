import { store } from "./state/store.js";
import {
  renderTodayView,
  renderRecommendedView,
  renderFavoritesView,
  renderGroceriesView,
  renderManageView
} from "./views/tabs.js";
import {
  closeSheet,
  openRecipeDetailSheet,
  openFamilySwitcherSheet,
  openProfileEditorSheet,
  openRecipeEditorSheet,
  openConfirmSheet
} from "./views/modals.js";

const TAB_TITLES = {
  vandaag: "Vandaag",
  aanbevolen: "Aanbevolen",
  favorieten: "Favorieten",
  boodschappen: "Boodschappen",
  beheer: "Profielen & Beheer"
};

let favSearchQuery = "";
let manageSubTab = "profielen";
let manageDishSearch = "";
let manageDishScope = "alle";

const mainContent = document.getElementById("mainContent");
const stickyNavbar = document.getElementById("stickyNavbar");
const stickyTitle = document.getElementById("stickyTitle");
const modalBackdrop = document.getElementById("modalBackdrop");
const toastEl = document.getElementById("toast");

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove("is-visible"), 2500);
}
window.__showToast = showToast;

function updateNavigationChrome(ctx) {
  const activeTab = store.state.activeTab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    const isCurrent = btn.dataset.tab === activeTab;
    btn.classList.toggle("is-active", isCurrent);
    btn.setAttribute("aria-current", isCurrent ? "page" : "false");
  });

  stickyTitle.textContent = TAB_TITLES[activeTab] || "Vandaag";

  const cartCount = store.getUncheckedGroceryCount();
  ["desktopCartBadge", "mobileCartBadge"].forEach((id) => {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.textContent = cartCount;
    badge.hidden = cartCount === 0;
  });

  const sidebarProfileLabel = document.getElementById("sidebarProfileLabel");
  const sidebarProfileMeta = document.getElementById("sidebarProfileMeta");
  if (sidebarProfileLabel && sidebarProfileMeta) {
    sidebarProfileLabel.textContent = ctx.label;
    sidebarProfileMeta.textContent =
      ctx.diets.length || ctx.allergies.length
        ? [...ctx.diets, ...ctx.allergies.map((a) => `vrij van ${a}`)].join(" • ")
        : `Max pikant ${ctx.maxSpice}/5`;
  }
}

function render() {
  const ctx = store.getActiveConstraintContext();
  updateNavigationChrome(ctx);

  // Preserve search input focus if currently typing in search
  const activeEl = document.activeElement;
  const activeId = activeEl?.id;
  const selectionStart = activeEl?.selectionStart;

  const tab = store.state.activeTab;
  if (tab === "vandaag") {
    mainContent.innerHTML = renderTodayView(ctx);
  } else if (tab === "aanbevolen") {
    mainContent.innerHTML = renderRecommendedView(ctx);
  } else if (tab === "favorieten") {
    mainContent.innerHTML = renderFavoritesView(ctx, favSearchQuery);
  } else if (tab === "boodschappen") {
    mainContent.innerHTML = renderGroceriesView();
  } else if (tab === "beheer") {
    mainContent.innerHTML = renderManageView(ctx, manageSubTab, manageDishSearch, manageDishScope);
  }

  wireViewEvents();

  if (activeId && (activeId === "favSearchInput" || activeId === "manageDishSearch")) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus();
      if (typeof selectionStart === "number") {
        restored.setSelectionRange(selectionStart, selectionStart);
      }
    }
  }
}

function wireViewEvents() {
  const surpriseBtn = document.getElementById("surpriseBtn");
  if (surpriseBtn) {
    surpriseBtn.onclick = () => {
      const card = document.getElementById("mealCard");
      if (card) card.classList.add("is-updating");
      setTimeout(() => {
        const { dish, fallbackUsed } = store.surpriseMe();
        if (!dish) {
          showToast("Geen gerechten beschikbaar");
        } else if (fallbackUsed) {
          showToast("Geen exacte match met filter — alternatief getoond");
        }
      }, 120);
    };
  }

  const openFamilyBtn = document.getElementById("openFamilyBtn");
  if (openFamilyBtn) {
    openFamilyBtn.onclick = openFamilySwitcherSheet;
  }

  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.onclick = () => {
      store.setActiveFilter(chip.dataset.filter);
    };
  });

  document.querySelectorAll("[data-select-dish]").forEach((btn) => {
    btn.onclick = () => {
      store.setCurrentDish(btn.dataset.selectDish);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  document.querySelectorAll("[data-open-recipe]").forEach((el) => {
    el.onclick = () => openRecipeDetailSheet(el.dataset.openRecipe);
  });

  document.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const added = store.toggleFavorite(btn.dataset.toggleFav);
      showToast(added ? "Opgeslagen bij favorieten" : "Verwijderd uit favorieten");
    };
  });

  document.querySelectorAll("[data-add-cart]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const count = store.addDishToGroceries(btn.dataset.addCart);
      showToast(`${count} ingrediënten toegevoegd aan boodschappenlijst`);
    };
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.onclick = () => {
      store.setTab(btn.dataset.nav);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  // Favorites search
  const favSearch = document.getElementById("favSearchInput");
  if (favSearch) {
    favSearch.oninput = (e) => {
      favSearchQuery = e.target.value;
      render();
    };
  }

  // Groceries events
  const addGroceryForm = document.getElementById("addGroceryForm");
  if (addGroceryForm) {
    addGroceryForm.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(addGroceryForm);
      store.addCustomGroceryItem(
        fd.get("name"),
        fd.get("amount"),
        fd.get("unit"),
        fd.get("category")
      );
      showToast("Item toegevoegd");
    };
  }

  document.querySelectorAll("[data-toggle-grocery]").forEach((el) => {
    el.onclick = () => store.toggleGroceryItem(el.dataset.toggleGrocery);
  });

  document.querySelectorAll("[data-remove-grocery]").forEach((btn) => {
    btn.onclick = () => store.removeGroceryItem(btn.dataset.removeGrocery);
  });

  const clearCheckedBtn = document.getElementById("clearCheckedBtn");
  if (clearCheckedBtn) {
    clearCheckedBtn.onclick = () => {
      store.clearCheckedGroceries();
      showToast("Afgevinkte items gewist");
    };
  }

  const clearAllGroceriesBtn = document.getElementById("clearAllGroceriesBtn");
  if (clearAllGroceriesBtn) {
    clearAllGroceriesBtn.onclick = () => {
      openConfirmSheet({
        title: "Boodschappenlijst legen",
        message: "Weet je zeker dat je alle boodschappen wilt verwijderen?",
        confirmLabel: "Alles legen",
        onConfirm: () => {
          store.clearAllGroceries();
          showToast("Boodschappenlijst geleegd");
        }
      });
    };
  }

  // Manage sub-tabs
  document.querySelectorAll("[data-manage-subtab]").forEach((btn) => {
    btn.onclick = () => {
      manageSubTab = btn.dataset.manageSubtab;
      render();
    };
  });

  document.querySelectorAll("[data-dish-scope]").forEach((btn) => {
    btn.onclick = () => {
      manageDishScope = btn.dataset.dishScope;
      render();
    };
  });

  document.querySelectorAll("[data-promote-daily]").forEach((btn) => {
    btn.onclick = () => {
      if (store.promoteDailyToFixed(btn.dataset.promoteDaily)) {
        showToast("Toegevoegd aan je vaste gerechten");
      }
    };
  });

  // Profile management
  const newProfileBtn = document.getElementById("newProfileBtn");
  if (newProfileBtn) newProfileBtn.onclick = () => openProfileEditorSheet(null);

  const selectAllProfilesBtn = document.getElementById("selectAllProfilesBtn");
  if (selectAllProfilesBtn) {
    selectAllProfilesBtn.onclick = () => {
      store.selectAllProfiles();
      showToast("Gezinsmodus geactiveerd");
    };
  }

  document.querySelectorAll("[data-toggle-profile]").forEach((btn) => {
    btn.onclick = () => {
      const ok = store.toggleActiveProfile(btn.dataset.toggleProfile);
      if (!ok) showToast("Minstens één profiel moet actief blijven");
    };
  });

  document.querySelectorAll("[data-activate-single-profile]").forEach((btn) => {
    btn.onclick = () => {
      store.selectSingleProfile(btn.dataset.activateSingleProfile);
      showToast("Profiel geactiveerd");
    };
  });

  document.querySelectorAll("[data-edit-profile]").forEach((btn) => {
    btn.onclick = () => openProfileEditorSheet(btn.dataset.editProfile);
  });

  document.querySelectorAll("[data-delete-profile]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.deleteProfile;
      const prof = store.state.profiles.find((p) => p.id === id);
      openConfirmSheet({
        title: "Profiel verwijderen",
        message: `Weet je zeker dat je het profiel van "${prof?.name || ""}" wilt verwijderen?`,
        confirmLabel: "Verwijder profiel",
        onConfirm: () => {
          store.deleteProfile(id);
          showToast("Profiel verwijderd");
        }
      });
    };
  });

  // Recipe CRUD
  const newRecipeBtn = document.getElementById("newRecipeBtn");
  if (newRecipeBtn) newRecipeBtn.onclick = () => openRecipeEditorSheet(null);

  const restoreSeedsBtn = document.getElementById("restoreSeedsBtn");
  if (restoreSeedsBtn) {
    restoreSeedsBtn.onclick = () => {
      store.restoreDefaultRecipes();
      showToast("Standaardgerechten hersteld");
    };
  }

  const manageDishSearchInput = document.getElementById("manageDishSearch");
  if (manageDishSearchInput) {
    manageDishSearchInput.oninput = (e) => {
      manageDishSearch = e.target.value;
      render();
    };
  }

  document.querySelectorAll("[data-edit-recipe]").forEach((btn) => {
    btn.onclick = () => openRecipeEditorSheet(btn.dataset.editRecipe);
  });

  document.querySelectorAll("[data-toggle-hide-recipe]").forEach((btn) => {
    btn.onclick = () => {
      const hidden = store.toggleHideRecipe(btn.dataset.toggleHideRecipe);
      showToast(hidden ? "Gerecht verborgen" : "Gerecht weer zichtbaar");
    };
  });

  document.querySelectorAll("[data-delete-recipe]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.deleteRecipe;
      const rec = store.state.recipes.find((r) => r.id === id);
      openConfirmSheet({
        title: "Gerecht definitief verwijderen",
        message: `Weet je zeker dat je "${rec?.title || ""}" wilt verwijderen uit de database?`,
        confirmLabel: "Definitief verwijderen",
        onConfirm: () => {
          store.deleteRecipe(id);
          showToast("Gerecht verwijderd");
        }
      });
    };
  });
}

// Global Navigation & Modal listeners
document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    store.setTab(btn.dataset.tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeSheet();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) {
    closeSheet();
  }
});

// Collapsible Large Title on Scroll (Apple HIG pattern)
function handleScroll() {
  const collapsed = window.scrollY > 38;
  stickyNavbar.classList.toggle("is-collapsed", collapsed);
  const header = document.getElementById("pageHeader");
  if (header) header.classList.toggle("is-faded", collapsed);
}
window.addEventListener("scroll", handleScroll, { passive: true });

// Subscribe & Initial Render
store.subscribe(() => render());
render();

// Register Service Worker for PWA offline capability
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
