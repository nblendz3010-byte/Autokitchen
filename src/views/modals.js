import {
  DIET_OPTIONS,
  ALLERGEN_OPTIONS,
  SUPERMARKET_CATEGORIES,
  QUICK_FILTERS
} from "../data/recipes.js";
import { store } from "../state/store.js";
import {
  formatEuro,
  formatQuantity,
  escapeHtml,
  renderSpiceMeter,
  FALLBACK_DISH_SVG,
  resizeImageFileToDataUrl
} from "../utils/format.js";

const AVATAR_COLORS = ["#FF9500", "#FF3B30", "#34C759", "#007AFF", "#AF52DE", "#5856D6"];

export function openSheet(html, onMount) {
  const backdrop = document.getElementById("modalBackdrop");
  const container = document.getElementById("modalSheet");
  container.innerHTML = `<div class="sheet-grabber" aria-hidden="true"></div>${html}`;
  backdrop.classList.add("is-open");
  if (onMount) onMount(container);
}

export function closeSheet() {
  const backdrop = document.getElementById("modalBackdrop");
  backdrop.classList.remove("is-open");
}

export function openRecipeDetailSheet(recipeId) {
  const ctx = store.getActiveConstraintContext();
  let servings = ctx.servings;

  const renderContent = () => {
    const recipe = store.state.recipes.find((r) => r.id === recipeId);
    if (!recipe) {
      closeSheet();
      return;
    }
    const scale = servings / (recipe.baseServings || 4);
    const total = recipe.pricePerPerson * servings;
    const isFav = store.isFavorite(recipe.id);
    const checkedSteps = new Set(store.state.checkedStepsByRecipe[recipe.id] || []);
    const doneCount = checkedSteps.size;
    const stepTotal = (recipe.steps || []).length || 1;
    const pct = Math.round((doneCount / stepTotal) * 100);

    openSheet(
      `
      <div class="sheet-header">
        <h2 class="sheet-title">${escapeHtml(recipe.title)}</h2>
        <button class="sheet-close" id="closeModalBtn" type="button" aria-label="Sluit recept">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <img class="sheet-hero-img" src="${escapeHtml(recipe.img || FALLBACK_DISH_SVG)}" alt="${escapeHtml(recipe.title)}" onerror="this.src='${FALLBACK_DISH_SVG}'" />

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px;">
        ${renderSpiceMeter(recipe.spice, true)}
        <span style="font-size:14px;font-weight:600;color:var(--ink-secondary);">${recipe.prepMinutes} min • ${escapeHtml(recipe.difficulty)}</span>
      </div>

      <p style="font-size:15px;color:var(--ink-secondary);margin-bottom:16px;">${escapeHtml(recipe.desc)}</p>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px 14px;background:var(--surface-secondary);border-radius:14px;margin-bottom:20px;">
        <div>
          <div style="font-size:12px;color:var(--ink-muted);font-weight:600;">PORTIES & PRIJS</div>
          <div style="font-size:15px;font-weight:700;">${formatEuro(recipe.pricePerPerson)} p.p. • ${formatEuro(total)} totaal</div>
        </div>
        <div class="stepper" aria-label="Aantal personen">
          <button class="stepper-btn" id="stepMinusBtn" type="button" aria-label="Minder personen">−</button>
          <span class="stepper-val">${servings} ${servings === 1 ? "persoon" : "personen"}</span>
          <button class="stepper-btn" id="stepPlusBtn" type="button" aria-label="Meer personen">+</button>
        </div>
      </div>

      <div class="sheet-section">
        <div class="sheet-section-head">
          <h4>Ingrediënten (geschaald voor ${servings}p)</h4>
          <button class="btn-secondary btn-sm" id="sheetAddCartBtn" type="button">+ Op boodschappenlijst</button>
        </div>
        <div style="background:var(--surface-secondary);border-radius:14px;padding:4px 14px;">
          ${(recipe.ingredients || [])
            .map(
              (ing) => `
            <div class="ingredient-row">
              <span>${escapeHtml(ing.name)}</span>
              <span class="ingredient-amount">${escapeHtml(formatQuantity(ing.amount * scale, ing.unit))}</span>
            </div>
          `
            )
            .join("")}
        </div>
      </div>

      <div class="sheet-section">
        <div class="sheet-section-head">
          <h4>Kookmodus (${doneCount}/${(recipe.steps || []).length} stappen)</h4>
          ${doneCount > 0 ? `<button class="btn-secondary btn-sm" id="resetCookStepsBtn" type="button">Opnieuw</button>` : ""}
        </div>
        <div class="cook-progress-bar" aria-hidden="true">
          <div class="cook-progress-fill" style="width:${pct}%"></div>
        </div>
        <div>
          ${(recipe.steps || [])
            .map((step, i) => {
              const done = checkedSteps.has(i);
              return `
              <div class="cook-step ${done ? "is-done" : ""}" data-cook-step="${i}" role="checkbox" aria-checked="${done}" tabindex="0">
                <div class="cook-step-num">${done ? "✓" : i + 1}</div>
                <div class="cook-step-text">${escapeHtml(step)}</div>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:0.5px solid var(--hairline);">
        <button class="btn-primary" id="sheetCartMainBtn" type="button">Ingrediënten toevoegen</button>
        <button class="btn-secondary ${isFav ? "is-saved" : ""}" id="sheetFavBtn" type="button">${isFav ? "Bewaard" : "Bewaren"}</button>
        <button class="btn-secondary" id="sheetEditBtn" type="button">Bewerken</button>
      </div>
      `,
      (el) => {
        el.querySelector("#closeModalBtn").onclick = closeSheet;
        el.querySelector("#stepMinusBtn").onclick = () => {
          servings = Math.max(1, servings - 1);
          renderContent();
        };
        el.querySelector("#stepPlusBtn").onclick = () => {
          servings = Math.min(16, servings + 1);
          renderContent();
        };
        const addCart = () => {
          store.addDishToGroceries(recipe.id, servings);
          window.__showToast?.(`Ingrediënten voor ${servings}p toegevoegd aan boodschappenlijst`);
        };
        el.querySelector("#sheetAddCartBtn").onclick = addCart;
        el.querySelector("#sheetCartMainBtn").onclick = addCart;
        el.querySelector("#sheetFavBtn").onclick = () => {
          const added = store.toggleFavorite(recipe.id);
          window.__showToast?.(added ? "Opgeslagen bij favorieten" : "Verwijderd uit favorieten");
          renderContent();
        };
        el.querySelector("#sheetEditBtn").onclick = () => {
          openRecipeEditorSheet(recipe.id);
        };
        const resetBtn = el.querySelector("#resetCookStepsBtn");
        if (resetBtn) {
          resetBtn.onclick = () => {
            store.resetCookingSteps(recipe.id);
            renderContent();
          };
        }
        el.querySelectorAll("[data-cook-step]").forEach((row) => {
          const toggle = () => {
            store.toggleCookingStep(recipe.id, Number(row.dataset.cookStep));
            renderContent();
          };
          row.onclick = toggle;
          row.onkeydown = (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle();
            }
          };
        });
      }
    );
  };

  renderContent();
}

export function openFamilySwitcherSheet() {
  const renderContent = () => {
    const ctx = store.getActiveConstraintContext();
    const { profiles, activeProfileIds, customServingsOverride } = store.state;
    openSheet(
      `
      <div class="sheet-header">
        <h2 class="sheet-title">Wie eet er mee?</h2>
        <button class="sheet-close" id="closeModalBtn" type="button" aria-label="Sluiten">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <p style="font-size:14px;color:var(--ink-secondary);margin-bottom:14px;">
        Selecteer één persoon of combineer meerdere gezinsleden. Dieetwensen, allergieën en maximale pittigheid worden automatisch samengevoegd.
      </p>

      <div class="grouped-card" style="margin-bottom:16px;">
        ${profiles
          .map((p) => {
            const active = activeProfileIds.includes(p.id);
            return `
            <div class="list-row" style="cursor:pointer;" data-switch-profile="${escapeHtml(p.id)}">
              <div class="avatar" style="width:36px;height:36px;font-size:15px;background:${escapeHtml(p.color || "#FF9500")}">${escapeHtml(p.name.charAt(0).toUpperCase())}</div>
              <div class="grocery-main">
                <div class="grocery-name">${escapeHtml(p.name)}</div>
                <div class="grocery-sub">${p.servings}p • Max pikant ${p.maxSpice}/5 ${p.diets?.length ? `• ${p.diets.join(", ")}` : ""}</div>
              </div>
              <button class="check-btn ${active ? "is-checked" : ""}" type="button" aria-label="Schakel ${escapeHtml(p.name)}">
                ${active ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
              </button>
            </div>
          `;
          })
          .join("")}
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--surface-secondary);border-radius:14px;margin-bottom:18px;">
        <div>
          <div style="font-size:14px;font-weight:600;">Portiegrootte vanavond</div>
          <div style="font-size:12px;color:var(--ink-muted);">${customServingsOverride ? "Handmatig aangepast" : "Automatisch op basis van profielen"}</div>
        </div>
        <div class="stepper">
          <button class="stepper-btn" id="famMinus" type="button">−</button>
          <span class="stepper-val">${ctx.servings} ${ctx.servings === 1 ? "persoon" : "personen"}</span>
          <button class="stepper-btn" id="famPlus" type="button">+</button>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <button class="btn-secondary" id="famManageBtn" type="button">Profielen beheren</button>
        <button class="btn-primary" id="famDoneBtn" type="button">Gereed</button>
      </div>
    `,
      (el) => {
        el.querySelector("#closeModalBtn").onclick = closeSheet;
        el.querySelector("#famDoneBtn").onclick = closeSheet;
        el.querySelector("#famManageBtn").onclick = () => {
          closeSheet();
          store.setTab("beheer");
        };
        el.querySelector("#famMinus").onclick = () => {
          store.setServingsOverride(ctx.servings - 1);
          renderContent();
        };
        el.querySelector("#famPlus").onclick = () => {
          store.setServingsOverride(ctx.servings + 1);
          renderContent();
        };
        el.querySelectorAll("[data-switch-profile]").forEach((row) => {
          row.onclick = () => {
            const ok = store.toggleActiveProfile(row.dataset.switchProfile);
            if (!ok) {
              window.__showToast?.("Minstens één profiel moet actief blijven");
            }
            renderContent();
          };
        });
      }
    );
  };
  renderContent();
}

export function openProfileEditorSheet(profileId = null) {
  const existing = profileId ? store.state.profiles.find((p) => p.id === profileId) : null;
  const draft = existing
    ? JSON.parse(JSON.stringify(existing))
    : {
        name: "",
        color: AVATAR_COLORS[store.state.profiles.length % AVATAR_COLORS.length],
        diets: [],
        allergies: [],
        dislikes: [],
        servings: 2,
        maxSpice: 3
      };

  openSheet(
    `
    <div class="sheet-header">
      <button class="btn-secondary btn-sm" id="cancelProfileBtn" type="button">Annuleren</button>
      <h2 class="sheet-title">${existing ? "Profiel bewerken" : "Nieuw profiel"}</h2>
      <button class="btn-primary btn-sm" id="saveProfileBtn" type="button">Bewaar</button>
    </div>

    <form id="profileForm">
      <div class="form-grid-2">
        <div class="field">
          <label for="profName">Naam</label>
          <input class="input" id="profName" type="text" required placeholder="Bijv. Lisa" value="${escapeHtml(draft.name)}" />
        </div>
        <div class="field">
          <label for="profServings">Standaard porties</label>
          <input class="input" id="profServings" type="number" min="1" max="12" value="${draft.servings}" />
        </div>
      </div>

      <div class="field">
        <label>Kleur</label>
        <div style="display:flex;gap:10px;">
          ${AVATAR_COLORS.map(
            (c) => `
            <button type="button" class="prof-color-dot" data-color="${c}" style="width:32px;height:32px;border-radius:50%;border:2px solid ${draft.color === c ? "var(--ink)" : "transparent"};background:${c};cursor:pointer;" aria-label="Kleur ${c}"></button>
          `
          ).join("")}
        </div>
      </div>

      <div class="field">
        <label>Dieetwensen</label>
        <div class="toggle-chip-group">
          ${DIET_OPTIONS.map(
            (d) => `
            <button type="button" class="chip ${draft.diets.includes(d.id) ? "is-active" : ""}" data-prof-diet="${d.id}">${escapeHtml(d.label)}</button>
          `
          ).join("")}
        </div>
      </div>

      <div class="field">
        <label>Allergieën (worden uitgesloten)</label>
        <div class="toggle-chip-group">
          ${ALLERGEN_OPTIONS.map(
            (a) => `
            <button type="button" class="chip ${draft.allergies.includes(a.id) ? "is-active" : ""}" data-prof-allergy="${a.id}">${escapeHtml(a.label)}</button>
          `
          ).join("")}
        </div>
      </div>

      <div class="field">
        <label for="profDislikes">Ingrediënten die deze persoon niet lust (kommagescheiden)</label>
        <input class="input" id="profDislikes" type="text" placeholder="bijv. champignons, koriander, olijven" value="${escapeHtml((draft.dislikes || []).join(", "))}" />
      </div>

      <div class="field">
        <label for="profSpice">Maximale pittigheidstolerantie: <span id="profSpiceVal">${draft.maxSpice}</span>/5</label>
        <input id="profSpice" type="range" min="0" max="5" step="1" value="${draft.maxSpice}" style="accent-color:var(--accent);width:100%;" />
      </div>
    </form>
  `,
    (el) => {
      el.querySelector("#cancelProfileBtn").onclick = closeSheet;
      el.querySelectorAll(".prof-color-dot").forEach((dot) => {
        dot.onclick = () => {
          draft.color = dot.dataset.color;
          el.querySelectorAll(".prof-color-dot").forEach((d) => {
            d.style.borderColor = d.dataset.color === draft.color ? "var(--ink)" : "transparent";
          });
        };
      });
      el.querySelectorAll("[data-prof-diet]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.profDiet;
          const idx = draft.diets.indexOf(id);
          if (idx >= 0) draft.diets.splice(idx, 1);
          else draft.diets.push(id);
          btn.classList.toggle("is-active");
        };
      });
      el.querySelectorAll("[data-prof-allergy]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.profAllergy;
          const idx = draft.allergies.indexOf(id);
          if (idx >= 0) draft.allergies.splice(idx, 1);
          else draft.allergies.push(id);
          btn.classList.toggle("is-active");
        };
      });
      const spiceRange = el.querySelector("#profSpice");
      spiceRange.oninput = () => {
        el.querySelector("#profSpiceVal").textContent = spiceRange.value;
      };
      el.querySelector("#saveProfileBtn").onclick = () => {
        const name = el.querySelector("#profName").value.trim();
        if (!name) {
          window.__showToast?.("Vul eerst een naam in");
          return;
        }
        draft.name = name;
        draft.servings = Math.max(1, Number(el.querySelector("#profServings").value) || 2);
        draft.maxSpice = Number(spiceRange.value);
        draft.dislikes = el
          .querySelector("#profDislikes")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        store.saveProfile(draft);
        closeSheet();
        window.__showToast?.(existing ? "Profiel bijgewerkt" : "Nieuw profiel aangemaakt");
      };
    }
  );
}

export function openRecipeEditorSheet(recipeId = null) {
  const existing = recipeId ? store.state.recipes.find((r) => r.id === recipeId) : null;
  const draft = existing
    ? JSON.parse(JSON.stringify(existing))
    : {
        title: "",
        desc: "",
        img: "",
        spice: 1,
        pricePerPerson: 3.5,
        prepMinutes: 25,
        difficulty: "Makkelijk",
        baseServings: 4,
        tags: [],
        diet: [],
        allergens: [],
        seasons: ["alle"],
        ingredients: [{ name: "", amount: 250, unit: "g", category: "Groente & Fruit" }],
        steps: [""]
      };

  openSheet(
    `
    <div class="sheet-header">
      <button class="btn-secondary btn-sm" id="cancelRecipeBtn" type="button">Annuleren</button>
      <h2 class="sheet-title">${existing ? "Gerecht bewerken" : "Eigen gerecht"}</h2>
      <button class="btn-primary btn-sm" id="saveRecipeBtn" type="button">Bewaar</button>
    </div>

    <div class="field">
      <label for="recTitle">Naam van het gerecht</label>
      <input class="input" id="recTitle" type="text" required placeholder="Bijv. Oma's Indische Soto" value="${escapeHtml(draft.title)}" />
    </div>

    <div class="field">
      <label for="recDesc">Korte beschrijving</label>
      <textarea class="textarea" id="recDesc" placeholder="Smaakvolle beschrijving van het gerecht…">${escapeHtml(draft.desc)}</textarea>
    </div>

    <div class="field">
      <label>Foto (URL of upload vanaf apparaat)</label>
      <div class="form-grid-2">
        <input class="input" id="recImgUrl" type="url" placeholder="https://… (optioneel)" value="${draft.img && !draft.img.startsWith("data:") ? escapeHtml(draft.img) : ""}" />
        <label class="btn-secondary" style="cursor:pointer;justify-content:center;">
          <span>Kies foto…</span>
          <input id="recImgFile" type="file" accept="image/*" hidden />
        </label>
      </div>
      <img id="recImgPreview" src="${escapeHtml(draft.img || FALLBACK_DISH_SVG)}" alt="Voorbeeld" style="margin-top:8px;width:100%;height:140px;object-fit:cover;border-radius:12px;background:var(--surface-secondary);" onerror="this.src='${FALLBACK_DISH_SVG}'" />
    </div>

    <div class="form-grid-3">
      <div class="field">
        <label for="recPrice">Prijs p.p. (€)</label>
        <input class="input" id="recPrice" type="number" min="0.5" step="0.05" value="${draft.pricePerPerson}" />
      </div>
      <div class="field">
        <label for="recTime">Bereiding (min)</label>
        <input class="input" id="recTime" type="number" min="5" step="5" value="${draft.prepMinutes}" />
      </div>
      <div class="field">
        <label for="recDiff">Moeilijkheid</label>
        <select class="select" id="recDiff">
          ${["Makkelijk", "Gemiddeld", "Uitdagend"]
            .map((d) => `<option value="${d}" ${draft.difficulty === d ? "selected" : ""}>${d}</option>`)
            .join("")}
        </select>
      </div>
    </div>

    <div class="form-grid-2">
      <div class="field">
        <label for="recBaseServings">Recept is voor (personen)</label>
        <input class="input" id="recBaseServings" type="number" min="1" max="12" value="${draft.baseServings || 4}" />
      </div>
      <div class="field">
        <label for="recSpice">Pikant-score: <span id="recSpiceVal">${draft.spice}</span>/5</label>
        <input id="recSpice" type="range" min="0" max="5" step="1" value="${draft.spice}" style="accent-color:var(--accent);width:100%;margin-top:10px;" />
      </div>
    </div>

    <div class="field">
      <label>Labels & Dieet</label>
      <div class="toggle-chip-group">
        ${QUICK_FILTERS.filter((f) => f.id !== "vegetarisch").map(
          (f) => `<button type="button" class="chip ${(draft.tags || []).includes(f.id) ? "is-active" : ""}" data-rec-tag="${f.id}">${escapeHtml(f.label)}</button>`
        ).join("")}
        ${DIET_OPTIONS.map(
          (d) => `<button type="button" class="chip ${(draft.diet || []).includes(d.id) ? "is-active" : ""}" data-rec-diet="${d.id}">${escapeHtml(d.label)}</button>`
        ).join("")}
      </div>
    </div>

    <div class="field">
      <label>Bevat allergenen</label>
      <div class="toggle-chip-group">
        ${ALLERGEN_OPTIONS.map(
          (a) => `<button type="button" class="chip ${(draft.allergens || []).includes(a.id) ? "is-active" : ""}" data-rec-allergen="${a.id}">${escapeHtml(a.label)}</button>`
        ).join("")}
      </div>
    </div>

    <div class="field">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <label>Ingrediënten</label>
        <button class="btn-secondary btn-sm" id="addIngRowBtn" type="button">+ Ingrediënt</button>
      </div>
      <div id="ingRowsContainer" style="display:flex;flex-direction:column;gap:8px;margin-top:6px;"></div>
    </div>

    <div class="field">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <label>Bereidingsstappen</label>
        <button class="btn-secondary btn-sm" id="addStepRowBtn" type="button">+ Stap</button>
      </div>
      <div id="stepRowsContainer" style="display:flex;flex-direction:column;gap:8px;margin-top:6px;"></div>
    </div>
  `,
    (el) => {
      el.querySelector("#cancelRecipeBtn").onclick = closeSheet;

      const renderIngRows = () => {
        const box = el.querySelector("#ingRowsContainer");
        box.innerHTML = draft.ingredients
          .map(
            (ing, i) => `
          <div style="display:grid;grid-template-columns:2fr 72px 72px 1.4fr 34px;gap:6px;align-items:center;">
            <input class="input" data-ing-name="${i}" placeholder="Ingrediënt" value="${escapeHtml(ing.name)}" />
            <input class="input" type="number" step="0.1" min="0" data-ing-amount="${i}" value="${ing.amount}" />
            <input class="input" data-ing-unit="${i}" placeholder="g/ml" value="${escapeHtml(ing.unit)}" />
            <select class="select" data-ing-cat="${i}">
              ${SUPERMARKET_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${ing.category === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
            <button class="btn-icon" type="button" data-del-ing="${i}" style="width:34px;height:34px;" aria-label="Verwijder ingrediënt">×</button>
          </div>
        `
          )
          .join("");
        box.querySelectorAll("[data-ing-name]").forEach((inp) => {
          inp.oninput = () => (draft.ingredients[Number(inp.dataset.ingName)].name = inp.value);
        });
        box.querySelectorAll("[data-ing-amount]").forEach((inp) => {
          inp.oninput = () => (draft.ingredients[Number(inp.dataset.ingAmount)].amount = Number(inp.value) || 0);
        });
        box.querySelectorAll("[data-ing-unit]").forEach((inp) => {
          inp.oninput = () => (draft.ingredients[Number(inp.dataset.ingUnit)].unit = inp.value);
        });
        box.querySelectorAll("[data-ing-cat]").forEach((sel) => {
          sel.onchange = () => (draft.ingredients[Number(sel.dataset.ingCat)].category = sel.value);
        });
        box.querySelectorAll("[data-del-ing]").forEach((btn) => {
          btn.onclick = () => {
            if (draft.ingredients.length > 1) {
              draft.ingredients.splice(Number(btn.dataset.delIng), 1);
              renderIngRows();
            }
          };
        });
      };

      const renderStepRows = () => {
        const box = el.querySelector("#stepRowsContainer");
        box.innerHTML = draft.steps
          .map(
            (st, i) => `
          <div style="display:grid;grid-template-columns:28px 1fr 34px;gap:6px;align-items:center;">
            <span style="font-weight:700;color:var(--accent);text-align:center;">${i + 1}.</span>
            <input class="input" data-step-idx="${i}" placeholder="Beschrijf stap ${i + 1}…" value="${escapeHtml(st)}" />
            <button class="btn-icon" type="button" data-del-step="${i}" style="width:34px;height:34px;" aria-label="Verwijder stap">×</button>
          </div>
        `
          )
          .join("");
        box.querySelectorAll("[data-step-idx]").forEach((inp) => {
          inp.oninput = () => (draft.steps[Number(inp.dataset.stepIdx)] = inp.value);
        });
        box.querySelectorAll("[data-del-step]").forEach((btn) => {
          btn.onclick = () => {
            if (draft.steps.length > 1) {
              draft.steps.splice(Number(btn.dataset.delStep), 1);
              renderStepRows();
            }
          };
        });
      };

      renderIngRows();
      renderStepRows();

      el.querySelector("#addIngRowBtn").onclick = () => {
        draft.ingredients.push({ name: "", amount: 100, unit: "g", category: "Groente & Fruit" });
        renderIngRows();
      };
      el.querySelector("#addStepRowBtn").onclick = () => {
        draft.steps.push("");
        renderStepRows();
      };

      const imgUrl = el.querySelector("#recImgUrl");
      const imgFile = el.querySelector("#recImgFile");
      const imgPreview = el.querySelector("#recImgPreview");

      imgUrl.oninput = () => {
        draft.img = imgUrl.value.trim();
        imgPreview.src = draft.img || FALLBACK_DISH_SVG;
      };
      imgFile.onchange = async () => {
        const file = imgFile.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await resizeImageFileToDataUrl(file);
          draft.img = dataUrl;
          imgPreview.src = dataUrl;
          imgUrl.value = "";
        } catch {
          window.__showToast?.("Afbeelding kon niet worden geladen");
        }
      };

      const spiceRange = el.querySelector("#recSpice");
      spiceRange.oninput = () => {
        el.querySelector("#recSpiceVal").textContent = spiceRange.value;
      };

      const toggleArr = (arr, val, btn) => {
        const i = arr.indexOf(val);
        if (i >= 0) arr.splice(i, 1);
        else arr.push(val);
        btn.classList.toggle("is-active");
      };
      el.querySelectorAll("[data-rec-tag]").forEach((b) => {
        b.onclick = () => toggleArr((draft.tags ||= []), b.dataset.recTag, b);
      });
      el.querySelectorAll("[data-rec-diet]").forEach((b) => {
        b.onclick = () => toggleArr((draft.diet ||= []), b.dataset.recDiet, b);
      });
      el.querySelectorAll("[data-rec-allergen]").forEach((b) => {
        b.onclick = () => toggleArr((draft.allergens ||= []), b.dataset.recAllergen, b);
      });

      el.querySelector("#saveRecipeBtn").onclick = () => {
        const title = el.querySelector("#recTitle").value.trim();
        if (!title) {
          window.__showToast?.("Geef het gerecht een naam");
          return;
        }
        const cleanIngredients = draft.ingredients.filter((i) => i.name.trim());
        const cleanSteps = draft.steps.map((s) => s.trim()).filter(Boolean);
        if (!cleanIngredients.length || !cleanSteps.length) {
          window.__showToast?.("Voeg minimaal 1 ingrediënt en 1 bereidingsstap toe");
          return;
        }
        draft.title = title;
        draft.desc = el.querySelector("#recDesc").value.trim() || "Eigen huisgemaakt recept.";
        draft.pricePerPerson = Math.max(0.5, Number(el.querySelector("#recPrice").value) || 3.5);
        draft.prepMinutes = Math.max(5, Number(el.querySelector("#recTime").value) || 25);
        draft.difficulty = el.querySelector("#recDiff").value;
        draft.baseServings = Math.max(1, Number(el.querySelector("#recBaseServings").value) || 4);
        draft.spice = Number(spiceRange.value);
        draft.ingredients = cleanIngredients;
        draft.steps = cleanSteps;

        store.saveRecipe(draft);
        closeSheet();
        window.__showToast?.(existing ? "Gerecht bijgewerkt" : "Eigen gerecht toegevoegd");
      };
    }
  );
}

export function openConfirmSheet({ title, message, confirmLabel = "Verwijderen", onConfirm }) {
  openSheet(
    `
    <div class="sheet-header">
      <h2 class="sheet-title">${escapeHtml(title)}</h2>
      <button class="sheet-close" id="closeModalBtn" type="button" aria-label="Sluiten">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <p style="font-size:15px;color:var(--ink-secondary);margin-bottom:20px;">${escapeHtml(message)}</p>
    <div style="display:flex;gap:10px;justify-content:flex-end;">
      <button class="btn-secondary" id="confirmCancelBtn" type="button">Annuleren</button>
      <button class="btn-danger" id="confirmOkBtn" type="button">${escapeHtml(confirmLabel)}</button>
    </div>
  `,
    (el) => {
      el.querySelector("#closeModalBtn").onclick = closeSheet;
      el.querySelector("#confirmCancelBtn").onclick = closeSheet;
      el.querySelector("#confirmOkBtn").onclick = () => {
        closeSheet();
        onConfirm();
      };
    }
  );
}
