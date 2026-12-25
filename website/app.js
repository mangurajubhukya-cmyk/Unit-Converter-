(function () {
  "use strict";

  const { categories, convert, format } = window.UnitConverter;
  const storageKeys = { history: "unitwise-history-v1", custom: "unitwise-custom-v1", theme: "unitwise-theme-v1" };
  const els = {
    category: document.querySelector("#category"),
    value: document.querySelector("#value"),
    from: document.querySelector("#from-unit"),
    to: document.querySelector("#to-unit"),
    result: document.querySelector("#result"),
    summary: document.querySelector("#result-summary"),
    error: document.querySelector("#error-message"),
    copy: document.querySelector("#copy-button"),
    copyLabel: document.querySelector("#copy-label"),
    swap: document.querySelector("#swap-button"),
    history: document.querySelector("#history-list"),
    clearHistory: document.querySelector("#clear-history"),
    popular: document.querySelector("#popular-list"),
    theme: document.querySelector("#theme-button"),
    install: document.querySelector("#install-button"),
    addUnit: document.querySelector("#add-unit-button"),
    dialog: document.querySelector("#custom-unit-dialog"),
    unitForm: document.querySelector("#custom-unit-form"),
    unitName: document.querySelector("#custom-unit-name"),
    unitSymbol: document.querySelector("#custom-unit-symbol"),
    unitFactor: document.querySelector("#custom-unit-factor"),
    unitBase: document.querySelector("#custom-unit-base"),
    unitError: document.querySelector("#custom-unit-error"),
    closeDialog: document.querySelector("#close-dialog")
  };
  let history = readStored(storageKeys.history, []);
  let customUnits = readStored(storageKeys.custom, {});
  let latestResult = null;
  let installPrompt = null;

  function readStored(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function saveStored(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      els.summary.textContent = "Storage is unavailable; this conversion will not be saved.";
    }
  }

  function getUnits(category) {
    const builtIn = categories[category].units;
    const custom = Array.isArray(customUnits[category]) ? customUnits[category] : [];
    return builtIn.concat(custom);
  }

  function fillSelect(select, units, selectedSymbol) {
    select.replaceChildren(...units.map(([name, symbol]) => {
      const option = document.createElement("option");
      option.value = symbol;
      option.textContent = `${name} (${symbol})`;
      return option;
    }));
    if (units.some((unit) => unit[1] === selectedSymbol)) select.value = selectedSymbol;
  }

  function changeCategory(category, fromSymbol, toSymbol) {
    const units = getUnits(category);
    fillSelect(els.from, units, fromSymbol || units[0][1]);
    fillSelect(els.to, units, toSymbol || units[Math.min(1, units.length - 1)][1]);
    updateConversion();
  }

  function recordConversion(entry) {
    history = [entry, ...history.filter((item) => item.summary !== entry.summary)].slice(0, 8);
    saveStored(storageKeys.history, history);
    renderHistory();
  }

  function updateConversion(addToHistory) {
    const category = els.category.value;
    const value = Number(els.value.value);
    if (els.value.value.trim() === "" || !Number.isFinite(value)) {
      els.result.textContent = "—";
      els.summary.textContent = "Enter a value to see your result.";
      els.error.textContent = "";
      latestResult = null;
      return;
    }
    try {
      const result = convert(category, els.from.value, els.to.value, value, customUnits);
      const from = els.from.value;
      const to = els.to.value;
      const output = format(result);
      const summary = `${format(value)} ${from} = ${output} ${to}`;
      els.result.textContent = output;
      els.summary.textContent = summary;
      els.error.textContent = "";
      latestResult = { value: result, summary, category, from, to };
      if (addToHistory) recordConversion({ summary, category, time: Date.now() });
    } catch (error) {
      els.result.textContent = "—";
      els.summary.textContent = "Check your value and selected units.";
      els.error.textContent = error.message;
      latestResult = null;
    }
  }

  function renderHistory() {
    els.history.replaceChildren();
    if (history.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-history";
      empty.textContent = "Your conversions will show up here.";
      els.history.append(empty);
      return;
    }
    for (const item of history) {
      const row = document.createElement("li");
      const summary = document.createElement("span");
      summary.textContent = item.summary;
      const category = document.createElement("small");
      category.textContent = item.category;
      row.append(summary, category);
      els.history.append(row);
    }
  }

  function renderPopular() {
    const suggestions = [
      ["Length", "1", "km", "mi", "Kilometers to miles"],
      ["Mass", "1", "kg", "lb", "Kilograms to pounds"],
      ["Temperature", "20", "°C", "°F", "Celsius to Fahrenheit"],
      ["Volume", "1", "L", "cup", "Liters to cups"],
      ["Speed", "60", "mph", "km/h", "Miles per hour to km/h"],
      ["Data Size", "1", "GB", "MB", "Gigabytes to megabytes"]
    ];
    for (const [category, value, from, to, title] of suggestions) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "popular-item";
      const label = document.createElement("span");
      label.textContent = title;
      const sample = document.createElement("strong");
      sample.textContent = `${value} ${from} → ${to}`;
      button.append(label, sample);
      button.addEventListener("click", () => {
        els.category.value = category;
        els.value.value = value;
        changeCategory(category, from, to);
        els.value.focus();
        els.value.select();
      });
      els.popular.append(button);
    }
  }

  els.category.replaceChildren(...Object.keys(categories).map((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    return option;
  }));

  els.category.addEventListener("change", () => changeCategory(els.category.value));
  els.value.addEventListener("input", () => updateConversion(false));
  els.from.addEventListener("change", () => updateConversion(false));
  els.to.addEventListener("change", () => updateConversion(false));
  els.value.addEventListener("change", () => updateConversion(true));
  els.swap.addEventListener("click", () => {
    const from = els.from.value;
    const to = els.to.value;
    const value = latestResult ? latestResult.value : els.value.value;
    els.from.value = to;
    els.to.value = from;
    if (latestResult) els.value.value = value;
    updateConversion(false);
  });
  els.copy.addEventListener("click", async () => {
    if (!latestResult) return;
    try {
      await navigator.clipboard.writeText(latestResult.summary);
      els.copyLabel.textContent = "Copied!";
      window.setTimeout(() => { els.copyLabel.textContent = "Copy"; }, 1400);
    } catch (_) {
      els.error.textContent = "Clipboard access is unavailable in this browser.";
    }
  });
  els.clearHistory.addEventListener("click", () => {
    history = [];
    saveStored(storageKeys.history, history);
    renderHistory();
  });
  els.addUnit.addEventListener("click", () => {
    const category = els.category.value;
    const definition = categories[category];
    if (!definition.base) {
      els.error.textContent = "Custom units are available for linear categories only.";
      return;
    }
    els.unitForm.reset();
    els.unitError.textContent = "";
    els.unitBase.textContent = `The factor must be positive and measured in ${definition.base}s.`;
    els.dialog.showModal();
  });
  els.closeDialog.addEventListener("click", () => els.dialog.close());
  els.unitForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const category = els.category.value;
    const name = els.unitName.value.trim();
    const symbol = els.unitSymbol.value.trim();
    const factor = Number(els.unitFactor.value);
    const units = getUnits(category);
    if (!name || !symbol || !Number.isFinite(factor) || factor <= 0) {
      els.unitError.textContent = "Enter a name, symbol and positive finite factor.";
      return;
    }
    if (units.some((unit) => unit[1].toLowerCase() === symbol.toLowerCase())) {
      els.unitError.textContent = "That symbol is already used in this category.";
      return;
    }
    customUnits[category] = (customUnits[category] || []).concat([[name, symbol, factor]]);
    saveStored(storageKeys.custom, customUnits);
    changeCategory(category, els.from.value, symbol);
    els.dialog.close();
  });
  els.theme.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    els.theme.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    try { localStorage.setItem(storageKeys.theme, dark ? "dark" : "light"); } catch (_) { /* Theme still works for this visit. */ }
  });
  const savedTheme = readStored(storageKeys.theme, null);
  if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";
  els.theme.setAttribute("aria-label", savedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  renderHistory();
  renderPopular();
  changeCategory("Length");

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    els.install.hidden = false;
  });
  els.install.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    els.install.hidden = true;
  });
})();
