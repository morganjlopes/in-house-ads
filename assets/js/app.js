/* ============ The In-House Case ============ */

(function () {
  "use strict";

  var STORAGE_KEY = "in-house-ads-v1";
  var LOADED_MULTIPLIER = 1.3; // payroll taxes + benefits, about 30% on top of salary

  var DEFAULTS = {
    spend: 100000,   // monthly ad spend
    spendPct: 5,     // efficiency improvement %
    rev: 400000,     // monthly revenue from ads
    revPct: 3,       // revenue lift %
    fee: 0,          // current monthly agency/contractor fees
    loaded: false,   // strict mode: include payroll taxes + benefits
    salary: 75000    // break-even target salary
  };

  var TIERS = [
    { min: 0,      label: "fractional help a few hours a week" },
    { min: 35000,  label: "a part-time specialist" },
    { min: 60000,  label: "a full-time paid media specialist" },
    { min: 85000,  label: "an experienced paid media manager" },
    { min: 120000, label: "a senior paid media manager" },
    { min: 160000, label: "a head of growth, or a manager plus a tools and testing budget" }
  ];

  var state = load();

  var els = {
    fee: byId("feeInput"),
    loaded: byId("loadedToggle"),
    spendInput: byId("spendInput"),
    spendRange: byId("spendRange"),
    spendPctRange: byId("spendPctRange"),
    spendPctOut: byId("spendPctOut"),
    spendMonthly: byId("spendMonthly"),
    spendAnnual: byId("spendAnnual"),
    spendFeeNote: byId("spendFeeNote"),
    spendSalary: byId("spendSalary"),
    spendTier: byId("spendTier"),
    revInput: byId("revInput"),
    revRange: byId("revRange"),
    revPctRange: byId("revPctRange"),
    revPctOut: byId("revPctOut"),
    revMonthly: byId("revMonthly"),
    revAnnual: byId("revAnnual"),
    revFeeNote: byId("revFeeNote"),
    revSalary: byId("revSalary"),
    revTier: byId("revTier"),
    comboAnnual: byId("comboAnnual"),
    comboLine: byId("comboLine"),
    salaryInput: byId("salaryInput"),
    beSpend: byId("beSpend"),
    beRev: byId("beRev"),
    beKicker: byId("beKicker"),
    reset: byId("btnReset")
  };

  function byId(id) { return document.getElementById(id); }

  /* ---------- persistence ---------- */

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved === "object") {
        return Object.assign({}, DEFAULTS, saved);
      }
    } catch (e) { /* fall through to defaults */ }
    return Object.assign({}, DEFAULTS);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* private mode, ignore */ }
  }

  /* ---------- formatting ---------- */

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  var plain = new Intl.NumberFormat("en-US");

  function fmtMoney(n) { return money.format(Math.round(n)); }

  function fmtPct(n) {
    if (!isFinite(n)) return "n/a";
    var rounded = Math.round(n * 10) / 10;
    return (rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(1)) + "%";
  }

  function parseMoney(str) {
    var digits = String(str).replace(/[^0-9]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  function roundToThousand(n) { return Math.round(n / 1000) * 1000; }

  function tierFor(salary) {
    var tier = TIERS[0];
    for (var i = 0; i < TIERS.length; i++) {
      if (salary >= TIERS[i].min) tier = TIERS[i];
    }
    return tier.label;
  }

  /* ---------- math ---------- */

  function compute() {
    var feeAnnual = state.fee * 12;

    var spendMonthly = state.spend * state.spendPct / 100 + state.fee;
    var spendAnnual = spendMonthly * 12;
    var spendSalary = state.loaded ? spendAnnual / LOADED_MULTIPLIER : spendAnnual;

    var revMonthly = state.rev * state.revPct / 100 + state.fee;
    var revAnnual = revMonthly * 12;
    var revSalary = state.loaded ? revAnnual / LOADED_MULTIPLIER : revAnnual;

    // fees counted once in the combined view
    var comboAnnual = (state.spend * state.spendPct / 100 + state.rev * state.revPct / 100 + state.fee) * 12;
    var comboSalary = state.loaded ? comboAnnual / LOADED_MULTIPLIER : comboAnnual;

    // break-even: what improvement covers the target salary, after fees come home
    var salaryCost = state.loaded ? state.salary * LOADED_MULTIPLIER : state.salary;
    var netCost = salaryCost - feeAnnual;
    var beSpendPct = state.spend > 0 ? Math.max(0, netCost) / (state.spend * 12) * 100 : Infinity;
    var beRevPct = state.rev > 0 ? Math.max(0, netCost) / (state.rev * 12) * 100 : Infinity;

    return {
      feeAnnual: feeAnnual,
      spendMonthly: spendMonthly,
      spendAnnual: spendAnnual,
      spendSalary: spendSalary,
      revMonthly: revMonthly,
      revAnnual: revAnnual,
      revSalary: revSalary,
      comboAnnual: comboAnnual,
      comboSalary: comboSalary,
      netCost: netCost,
      beSpendPct: beSpendPct,
      beRevPct: beRevPct
    };
  }

  /* ---------- render ---------- */

  function render() {
    var c = compute();

    // controls reflect state
    els.spendRange.value = clamp(state.spend, els.spendRange.min, els.spendRange.max);
    els.revRange.value = clamp(state.rev, els.revRange.min, els.revRange.max);
    els.spendPctRange.value = state.spendPct;
    els.revPctRange.value = state.revPct;
    els.spendPctOut.textContent = fmtPct(state.spendPct);
    els.revPctOut.textContent = fmtPct(state.revPct);
    els.loaded.checked = state.loaded;
    paintRange(els.spendPctRange);
    paintRange(els.revPctRange);
    paintRange(els.spendRange);
    paintRange(els.revRange);

    // spend path
    els.spendMonthly.textContent = fmtMoney(c.spendMonthly);
    els.spendAnnual.textContent = fmtMoney(c.spendAnnual);
    els.spendSalary.textContent = fmtMoney(roundToThousand(c.spendSalary));
    els.spendTier.textContent = tierFor(c.spendSalary);
    feeNote(els.spendFeeNote, c.feeAnnual);

    // revenue path
    els.revMonthly.textContent = fmtMoney(c.revMonthly);
    els.revAnnual.textContent = fmtMoney(c.revAnnual);
    els.revSalary.textContent = fmtMoney(roundToThousand(c.revSalary));
    els.revTier.textContent = tierFor(c.revSalary);
    feeNote(els.revFeeNote, c.feeAnnual);

    // combined
    els.comboAnnual.textContent = fmtMoney(c.comboAnnual) + " / yr";
    els.comboLine.textContent = "Funds a salary around " + fmtMoney(roundToThousand(c.comboSalary)) +
      (state.loaded ? " after taxes and benefits. " : ". ") +
      "Enough for " + tierFor(c.comboSalary) + ".";

    // break-even
    if (c.netCost <= 0) {
      els.beSpend.textContent = "0%";
      els.beRev.textContent = "0%";
      els.beKicker.textContent = "Our current agency fees alone cover this salary. Every point of improvement is pure upside.";
    } else {
      els.beSpend.textContent = fmtPct(c.beSpendPct);
      els.beRev.textContent = fmtPct(c.beRevPct);
      els.beKicker.textContent = "That is the whole bet. If a dedicated person can clear either bar, the role costs us nothing." +
        (state.loaded ? " And that already includes taxes and benefits." : "");
    }
  }

  function feeNote(el, feeAnnual) {
    if (feeAnnual > 0) {
      el.textContent = "Includes " + fmtMoney(feeAnnual) + " of agency fees coming home.";
      el.classList.remove("d-none");
    } else {
      el.classList.add("d-none");
    }
  }

  function clamp(n, min, max) {
    return Math.min(Math.max(n, Number(min)), Number(max));
  }

  function paintRange(range) {
    var min = Number(range.min);
    var max = Number(range.max);
    var val = Number(range.value);
    var pct = ((val - min) / (max - min)) * 100;
    var accent = getComputedStyle(range.closest(".path-card") || document.body)
      .getPropertyValue("--accent").trim() || "#1d2a24";
    range.style.background = "linear-gradient(to right, " + accent + " 0%, " + accent + " " +
      pct + "%, var(--line) " + pct + "%, var(--line) 100%)";
  }

  /* ---------- money input wiring ---------- */

  function bindMoney(input, key, min) {
    input.addEventListener("input", function () {
      state[key] = Math.max(min, parseMoney(input.value));
      save();
      render();
    });
    input.addEventListener("blur", function () {
      input.value = plain.format(state[key]);
    });
    input.value = plain.format(state[key]);
  }

  function bindRange(range, key, isPct) {
    range.addEventListener("input", function () {
      state[key] = isPct ? parseFloat(range.value) : parseInt(range.value, 10);
      if (!isPct) {
        var input = key === "spend" ? els.spendInput : els.revInput;
        input.value = plain.format(state[key]);
      }
      save();
      render();
    });
  }

  /* ---------- init ---------- */

  bindMoney(els.spendInput, "spend", 0);
  bindMoney(els.revInput, "rev", 0);
  bindMoney(els.fee, "fee", 0);
  bindMoney(els.salaryInput, "salary", 0);

  bindRange(els.spendRange, "spend", false);
  bindRange(els.revRange, "rev", false);
  bindRange(els.spendPctRange, "spendPct", true);
  bindRange(els.revPctRange, "revPct", true);

  els.loaded.addEventListener("change", function () {
    state.loaded = els.loaded.checked;
    save();
    render();
  });

  els.reset.addEventListener("click", function () {
    state = Object.assign({}, DEFAULTS);
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    els.spendInput.value = plain.format(state.spend);
    els.revInput.value = plain.format(state.rev);
    els.fee.value = plain.format(state.fee);
    els.salaryInput.value = plain.format(state.salary);
    render();
  });

  render();
})();
