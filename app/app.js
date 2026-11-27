/* WorldStats — National Statistics Explorer
   Data: World Bank World Development Indicators (CC BY 4.0).
   Population, GDP, GDP per capita, area: 2024. Life expectancy: 2023.
   Fully offline: no network requests, no libraries. */
(function () {
  "use strict";

  var METRICS = [
    { key: "population", label: "Population", fmt: fmtInt, log: true },
    { key: "gdp", label: "GDP (US$)", fmt: fmtMoney, log: true },
    { key: "gdpPerCapita", label: "GDP per capita (US$)", fmt: fmtMoneyShort, log: true },
    { key: "lifeExpectancy", label: "Life expectancy (years)", fmt: fmtLife, log: false },
    { key: "areaKm2", label: "Area (km²)", fmt: fmtInt, log: true },
    { key: "density", label: "Density (people/km²)", fmt: fmtDensity, log: false }
  ];
  var MAX_COMPARE = 3;
  var COLORS = ["#e07a2f", "#0e7c7b", "#1d3557", "#8e44ad", "#b7791f"];

  /* ---------- formatting ---------- */
  function fmtInt(n) { return Math.round(n).toLocaleString("en-US"); }
  function fmtMoney(n) {
    if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + "B";
    return "$" + (n / 1e6).toFixed(0) + "M";
  }
  function fmtMoneyShort(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function fmtLife(n) { return n.toFixed(1); }
  function fmtDensity(n) { return n.toLocaleString("en-US", { maximumFractionDigits: 1 }); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function median(arr) {
    var a = arr.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }

  /* ---------- state ---------- */
  var state = {
    view: "table",
    search: "",
    region: "",
    sortKey: "population",
    sortDir: -1, // -1 = desc, 1 = asc
    compare: []  // iso codes
  };
  try {
    var saved = JSON.parse(localStorage.getItem("worldstats-compare") || "[]");
    if (Array.isArray(saved)) state.compare = saved.filter(function (iso) {
      return COUNTRIES.some(function (c) { return c.iso === iso; });
    }).slice(0, MAX_COMPARE);
  } catch (e) { /* private mode: ignore */ }
  function saveCompare() {
    try { localStorage.setItem("worldstats-compare", JSON.stringify(state.compare)); } catch (e) {}
  }

  var byIso = {};
  COUNTRIES.forEach(function (c) { byIso[c.iso] = c; });

  /* ---------- KPIs ---------- */
  (function renderKpis() {
    var medLife = median(COUNTRIES.map(function (c) { return c.lifeExpectancy; }));
    var medGpc = median(COUNTRIES.map(function (c) { return c.gdpPerCapita; }));
    var kpis = [
      { label: "World population", value: fmtInt(WORLD.population), sub: "2024 · World Bank" },
      { label: "World GDP", value: fmtMoney(WORLD.gdp), sub: "2024 · current US$" },
      { label: "Countries in this site", value: String(COUNTRIES.length), sub: "40 largest + 5 small leaders" },
      { label: "Median life expectancy", value: medLife.toFixed(1) + " yrs", sub: "Median GDP/capita " + fmtMoneyShort(medGpc) }
    ];
    document.getElementById("kpis").innerHTML = kpis.map(function (k) {
      return '<div class="kpi"><div class="kpi-label">' + k.label + '</div>' +
        '<div class="kpi-value">' + k.value + '</div><div class="kpi-sub">' + k.sub + '</div></div>';
    }).join("");
  })();

  /* ---------- region filter ---------- */
  var regions = [];
  COUNTRIES.forEach(function (c) { if (regions.indexOf(c.region) === -1) regions.push(c.region); });
  regions.sort();
  var regionSel = document.getElementById("regionFilter");
  regions.forEach(function (r) {
    var o = document.createElement("option");
    o.value = r; o.textContent = r; regionSel.appendChild(o);
  });

  /* ---------- filtered + sorted rows ---------- */
  function filteredRows() {
    var q = state.search.trim().toLowerCase();
    var rows = COUNTRIES.filter(function (c) {
      if (state.region && c.region !== state.region) return false;
      if (q && c.name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var key = state.sortKey;
    rows.sort(function (a, b) {
      var va = a[key], vb = b[key];
      if (typeof va === "string") return state.sortDir * va.localeCompare(vb);
      return state.sortDir * (va - vb);
    });
    return rows;
  }

  function renderTable() {
    var rows = filteredRows();
    var body = document.getElementById("rankBody");
    var maxPop = Math.max.apply(null, COUNTRIES.map(function (c) { return c.population; }));
    body.innerHTML = rows.map(function (c, i) {
      var checked = state.compare.indexOf(c.iso) !== -1 ? " checked" : "";
      var disabled = (state.compare.length >= MAX_COMPARE && !checked) ? " disabled" : "";
      return '<tr data-iso="' + c.iso + '">' +
        '<td><span class="rank">' + (i + 1) + '</span></td>' +
        '<td><span class="cname">' + esc(c.name) + '</span></td>' +
        '<td>' + esc(c.region) + '</td>' +
        '<td class="num"><span class="bar-cell"><span class="mini-bar" style="width:' +
          Math.max(4, Math.round(56 * c.population / maxPop)) + 'px"></span>' +
          fmtInt(c.population) + '</span></td>' +
        '<td class="num">' + fmtMoney(c.gdp) + '</td>' +
        '<td class="num">' + fmtMoneyShort(c.gdpPerCapita) + '</td>' +
        '<td class="num">' + fmtLife(c.lifeExpectancy) + '</td>' +
        '<td class="num">' + fmtInt(c.areaKm2) + '</td>' +
        '<td class="num">' + fmtDensity(c.density) + '</td>' +
        '<td><input type="checkbox" class="cmp-check" data-iso="' + c.iso + '"' + checked + disabled +
          ' aria-label="Compare ' + esc(c.name) + '"></td>' +
        '</tr>';
    }).join("") || '<tr><td colspan="10" style="text-align:center;color:#5b6472">No countries match your filters.</td></tr>';

    document.getElementById("tableHint").textContent =
      rows.length + " of " + COUNTRIES.length + " countries" +
      (state.region ? " · region: " + state.region : "") +
      " · sorted by " + (state.sortKey === "name" ? "name" : state.sortKey) +
      (state.sortDir === -1 ? " (highest first)" : " (lowest first)") +
      " · click a row for the country detail";
    document.querySelectorAll("#rankTable thead th").forEach(function (th) {
      th.classList.remove("sorted", "desc");
      if (th.dataset.key === state.sortKey) {
        th.classList.add("sorted");
        if (state.sortDir === 1) th.classList.add("desc");
      }
    });
    var dirBtn = document.getElementById("sortDir");
    dirBtn.textContent = state.sortDir === -1 ? "↓ Desc" : "↑ Asc";
    updateCompareUI();
  }

  /* row click -> detail; checkbox -> compare */
  document.getElementById("rankBody").addEventListener("click", function (ev) {
    var tr = ev.target.closest("tr[data-iso]");
    if (!tr) return;
    if (ev.target.classList.contains("cmp-check")) return;
    showCountry(tr.dataset.iso);
  });
  document.getElementById("rankBody").addEventListener("change", function (ev) {
    if (!ev.target.classList.contains("cmp-check")) return;
    toggleCompare(ev.target.dataset.iso);
  });

  /* ---------- controls ---------- */
  document.getElementById("search").addEventListener("input", function (ev) {
    state.search = ev.target.value; renderTable();
  });
  regionSel.addEventListener("change", function (ev) { state.region = ev.target.value; renderTable(); });
  document.getElementById("sortMetric").addEventListener("change", function (ev) {
    state.sortKey = ev.target.value;
    state.sortDir = (state.sortKey === "name") ? 1 : -1;
    renderTable();
  });
  document.getElementById("sortDir").addEventListener("click", function () {
    state.sortDir = -state.sortDir; renderTable();
  });
  document.querySelectorAll("#rankTable thead th[data-key]").forEach(function (th) {
    th.addEventListener("click", function () {
      var key = th.dataset.key;
      if (key === "rank") return;
      if (state.sortKey === key) state.sortDir = -state.sortDir;
      else { state.sortKey = key; state.sortDir = (key === "name") ? 1 : -1; }
      document.getElementById("sortMetric").value = key;
      renderTable();
    });
  });

  /* ---------- tabs & routing ---------- */
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function setView(view) {
    state.view = view;
    tabBtns.forEach(function (b) {
      var on = b.dataset.view === view || (view === "country" && b.dataset.view === "table");
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".view").forEach(function (s) { s.classList.remove("active"); });
    var el = document.getElementById("view-" + view);
    if (el) el.classList.add("active");
    if (view === "charts") drawCharts();
    if (view === "compare") renderCompare();
    window.scrollTo(0, 0);
  }
  tabBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      if (location.hash.indexOf("#country=") === 0) history.replaceState(null, "", "#table");
      setView(b.dataset.view);
    });
  });
  document.getElementById("backToTable").addEventListener("click", function () { setView("table"); });

  /* ---------- canvas helpers ---------- */
  function setupCanvas(cv) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.width, h = cv.height;
    cv.style.aspectRatio = w + " / " + h;
    cv.width = w * dpr; cv.height = h * dpr;
    var ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.font = "12px -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    return { ctx: ctx, w: w, h: h };
  }
  function hbarChart(canvasId, items, valueKey, fmtFn, labelFn, color) {
    // items: [{name, ...}] already sorted desc, top N; valueKey is numeric
    var cv = document.getElementById(canvasId);
    var s = setupCanvas(cv), ctx = s.ctx;
    var padL = 92, padR = 100, padT = 8, padB = 8;
    var rowH = (s.h - padT - padB) / items.length;
    var max = Math.max.apply(null, items.map(function (it) { return it[valueKey]; }));
    ctx.clearRect(0, 0, s.w, s.h);
    items.forEach(function (it, i) {
      var y = padT + i * rowH;
      var bw = (s.w - padL - padR) * (it[valueKey] / max);
      ctx.fillStyle = "#1c2333";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(labelFn(it), padL - 8, y + rowH / 2);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.fillRect(padL, y + rowH * 0.22, Math.max(2, bw), rowH * 0.56);
      ctx.fillStyle = "#1c2333";
      ctx.textAlign = "left";
      ctx.fillText(fmtFn(it[valueKey]), padL + bw + 6, y + rowH / 2);
    });
  }
  function drawCharts() {
    var top = function (key, n) {
      return COUNTRIES.slice().sort(function (a, b) { return b[key] - a[key]; }).slice(0, n);
    };
    hbarChart("chartPop", top("population", 10), "population", fmtInt,
      function (c) { return c.name; }, "#e07a2f");
    hbarChart("chartGdp", top("gdp", 10), "gdp", fmtMoney,
      function (c) { return c.name; }, "#1d3557");
    hbarChart("chartLife", top("lifeExpectancy", 10), "lifeExpectancy",
      function (v) { return v.toFixed(1) + " yrs"; },
      function (c) { return c.name; }, "#0e7c7b");
    drawScatter();
  }
  function drawScatter() {
    var cv = document.getElementById("chartScatter");
    var s = setupCanvas(cv), ctx = s.ctx;
    var padL = 48, padR = 22, padT = 12, padB = 48;
    var xs = COUNTRIES.map(function (c) { return Math.log10(c.gdpPerCapita); });
    var x0 = 2.7, x1 = 5.2; // log10 scale: ~$500 to ~$160,000
    var y0 = 50, y1 = 86;
    var X = function (v) { return padL + (v - x0) / (x1 - x0) * (s.w - padL - padR); };
    var Y = function (v) { return s.h - padB - (v - y0) / (y1 - y0) * (s.h - padT - padB); };
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.strokeStyle = "#e3e6eb"; ctx.fillStyle = "#5b6472"; ctx.textAlign = "center";
    [3, 4, 5].forEach(function (gx) {
      ctx.beginPath(); ctx.moveTo(X(gx), padT); ctx.lineTo(X(gx), s.h - padB); ctx.stroke();
      ctx.fillText("$" + Math.pow(10, gx).toLocaleString("en-US"), X(gx), s.h - padB + 16);
    });
    ctx.textAlign = "right";
    for (var gy = 50; gy <= 85; gy += 10) {
      ctx.beginPath(); ctx.moveTo(padL, Y(gy)); ctx.lineTo(s.w - padR, Y(gy)); ctx.stroke();
      ctx.fillText(gy + " yrs", padL - 6, Y(gy) + 4);
    }
    COUNTRIES.forEach(function (c) {
      var x = X(Math.log10(c.gdpPerCapita)), y = Y(c.lifeExpectancy);
      ctx.fillStyle = "#e07a2f";
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
    });
    ctx.fillStyle = "#1c2333"; ctx.font = "11px -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    // [iso, dx, dy] offsets keep the crowded top-right labels apart
    var labelThese = { CHE: [-8, -14], SGP: [8, 16], USA: [8, -6], JPN: [-34, -14], NGA: [8, 12], IND: [8, 4], CHN: [8, -6], COD: [8, 4] };
    COUNTRIES.forEach(function (c) {
      var off = labelThese[c.iso];
      if (!off) return;
      var x = X(Math.log10(c.gdpPerCapita)), y = Y(c.lifeExpectancy);
      ctx.textAlign = off[0] < 0 ? "right" : "left";
      ctx.fillText(c.name, x + off[0], y + off[1]);
    });
    ctx.fillStyle = "#5b6472"; ctx.textAlign = "center";
    ctx.fillText("GDP per capita, US$ (log scale)", (padL + s.w - padR) / 2, s.h - 6);
  }

  /* ---------- compare ---------- */
  function toggleCompare(iso) {
    var i = state.compare.indexOf(iso);
    if (i !== -1) state.compare.splice(i, 1);
    else if (state.compare.length < MAX_COMPARE) state.compare.push(iso);
    saveCompare();
    renderTable();
    if (state.view === "compare") renderCompare();
  }
  var cmpSel = document.getElementById("compareSelect");
  COUNTRIES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (c) {
    var o = document.createElement("option");
    o.value = c.iso; o.textContent = c.name; cmpSel.appendChild(o);
  });
  document.getElementById("compareAdd").addEventListener("click", function () {
    if (state.compare.indexOf(cmpSel.value) === -1 && state.compare.length < MAX_COMPARE) {
      state.compare.push(cmpSel.value); saveCompare(); renderTable(); renderCompare();
    }
  });
  document.getElementById("compareClear").addEventListener("click", function () {
    state.compare = []; saveCompare(); renderTable(); renderCompare();
  });

  function updateCompareUI() {
    document.getElementById("compareCount").textContent =
      state.compare.length ? "(" + state.compare.length + "/" + MAX_COMPARE + ")" : "";
    var chips = document.getElementById("compareChips");
    chips.innerHTML = state.compare.map(function (iso) {
      var c = byIso[iso];
      return '<span class="chip">' + esc(c.name) +
        ' <button data-iso="' + iso + '" aria-label="Remove ' + esc(c.name) + '">×</button></span>';
    }).join("");
    chips.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { toggleCompare(b.dataset.iso); });
    });
  }

  function renderCompare() {
    var has = state.compare.length > 0;
    document.getElementById("compareEmpty").hidden = has;
    document.getElementById("compareResults").hidden = !has;
    if (!has) return;
    var sel = state.compare.map(function (iso) { return byIso[iso]; });
    // bar charts per metric
    var wrap = document.getElementById("compareBars");
    wrap.innerHTML = METRICS.map(function (m, mi) {
      return '<div class="card"><h2>' + m.label + '</h2><p>' +
        (m.log ? "Log scale" : "Linear scale") + ' · higher bar = larger value</p>' +
        '<canvas id="cmpChart' + mi + '" width="520" height="170"></canvas></div>';
    }).join("");
    METRICS.forEach(function (m, mi) {
      var cv = document.getElementById("cmpChart" + mi);
      var s = setupCanvas(cv), ctx = s.ctx;
      var padL = 96, padR = 100, padT = 6, padB = 6;
      var rowH = (s.h - padT - padB) / sel.length;
      var vals = sel.map(function (c) { return m.log ? Math.log10(c[m.key]) : c[m.key]; });
      var max = Math.max.apply(null, vals);
      var min = 0; // bars always start at zero (log scale: log10(1) = 0)
      var range = (max - min) || 1;
      ctx.clearRect(0, 0, s.w, s.h);
      sel.forEach(function (c, i) {
        var y = padT + i * rowH;
        var bw = (s.w - padL - padR) * (vals[i] - min) / range;
        ctx.fillStyle = "#1c2333"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(c.name, padL - 8, y + rowH / 2);
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.fillRect(padL, y + rowH * 0.22, Math.max(3, bw), rowH * 0.56);
        ctx.fillStyle = "#1c2333"; ctx.textAlign = "left";
        ctx.fillText(m.fmt(c[m.key]), padL + bw + 6, y + rowH / 2);
      });
    });
    // side-by-side table
    var head = document.querySelector("#compareTable thead tr");
    head.innerHTML = "<th>Indicator</th>" + sel.map(function (c) {
      return "<th>" + esc(c.name) + "</th>";
    }).join("");
    var body = document.getElementById("compareBody");
    body.innerHTML = METRICS.map(function (m) {
      var best = Math.max.apply(null, sel.map(function (c) { return c[m.key]; }));
      var row = "<tr><td>" + m.label + "</td>" + sel.map(function (c) {
        var win = (m.key === "density" || m.key === "lifeExpectancy" || m.key === "gdpPerCapita" || m.key === "gdp" || m.key === "population" || m.key === "areaKm2")
          ? c[m.key] === best : false;
        return '<td class="num' + (win && sel.length > 1 ? " winner" : "") + '">' + m.fmt(c[m.key]) + "</td>";
      }).join("") + "</tr>";
      return row;
    }).join("");
  }

  /* ---------- country detail ---------- */
  function showCountry(iso) {
    var c = byIso[iso];
    if (!c) return;
    history.replaceState(null, "", "#country=" + iso);
    var med = {};
    METRICS.forEach(function (m) { med[m.key] = median(COUNTRIES.map(function (x) { return x[m.key]; })); });
    var sharePop = (100 * c.population / WORLD.population).toFixed(2);
    var shareGdp = (100 * c.gdp / WORLD.gdp).toFixed(2);
    var stats = [
      { label: "Population", value: fmtInt(c.population), sub: sharePop + "% of the world" },
      { label: "GDP", value: fmtMoney(c.gdp), sub: shareGdp + "% of world GDP" },
      { label: "GDP per capita", value: fmtMoneyShort(c.gdpPerCapita), sub: "World median " + fmtMoneyShort(med.gdpPerCapita) },
      { label: "Life expectancy", value: fmtLife(c.lifeExpectancy) + " years", sub: "World median " + fmtLife(med.lifeExpectancy) + " years" },
      { label: "Area", value: fmtInt(c.areaKm2) + " km²", sub: "Density " + fmtDensity(c.density) + " people/km²" },
      { label: "Region", value: c.region, sub: "Rank by population: #" + (COUNTRIES.indexOf(c) + 1) + " of " + COUNTRIES.length }
    ];
    var vsRows = METRICS.map(function (m) {
      var v = c[m.key], mv = med[m.key];
      var pct = m.log
        ? (Math.log10(v) / Math.log10(Math.max(v, mv)) * 100)
        : (v / Math.max(v, mv) * 100);
      var medPct = m.log
        ? (Math.log10(mv) / Math.log10(Math.max(v, mv)) * 100)
        : (mv / Math.max(v, mv) * 100);
      return '<div class="vs-row"><div class="vs-label">' + m.label + '</div>' +
        '<div class="vs-bars"><div class="vs-fill" style="width:' + pct.toFixed(1) + '%"></div>' +
        '<div class="vs-fill median" style="width:' + medPct.toFixed(1) + '%"></div></div>' +
        '<div class="vs-value"><div class="vs-num">' + m.fmt(v) + '</div>' +
        '<div class="vs-med">median ' + m.fmt(mv) + '</div></div></div>';
    }).join("");
    document.getElementById("countryDetail").innerHTML =
      '<div class="card"><div class="detail-head"><h2>' + esc(c.name) + '</h2>' +
      '<span class="region">' + esc(c.region) + ' · ' + c.iso + '</span></div>' +
      '<div class="detail-grid">' + stats.map(function (s) {
        return '<div class="detail-stat"><div class="d-label">' + s.label + '</div>' +
          '<div class="d-value">' + s.value + '</div><div class="d-sub">' + s.sub + '</div></div>';
      }).join("") + '</div>' +
      '<h2 style="font-size:17px;margin:14px 0 4px">How ' + esc(c.name) + ' compares to the median country</h2>' +
      '<p class="muted">Teal bar: this country. Grey bar: median of the 45 countries. ' +
      'Population, GDP, GDP per capita and area use a log scale.</p>' +
      vsRows +
      '<div class="vs-legend"><span><span class="swatch" style="background:#0e7c7b"></span>' + esc(c.name) + '</span>' +
      '<span><span class="swatch" style="background:#b9c0cb"></span>Median of 45 countries</span></div>' +
      '<p style="margin-top:16px"><button class="btn" id="detailCompare">Compare ' + esc(c.name) + ' with others</button></p>' +
      '</div>';
    document.getElementById("detailCompare").addEventListener("click", function () {
      if (state.compare.indexOf(iso) === -1 && state.compare.length < MAX_COMPARE) {
        state.compare.push(iso); saveCompare(); renderTable();
      }
      history.replaceState(null, "", "#compare");
      setView("compare");
    });
    setView("country");
  }

  /* ---------- init / routing ---------- */
  function route() {
    var h = location.hash || "";
    if (h.indexOf("#country=") === 0) { showCountry(h.slice(9)); return; }
    if (h.indexOf("#compare=") === 0) {
      var list = h.slice(9).split(",").map(function (s) { return s.trim().toUpperCase(); })
        .filter(function (iso) { return byIso[iso]; }).slice(0, MAX_COMPARE);
      if (list.length) { state.compare = list; saveCompare(); renderTable(); }
      setView("compare");
      return;
    }
    var v = h.replace("#", "");
    if (["table", "charts", "compare", "about"].indexOf(v) !== -1) setView(v);
    else setView("table");
  }
  window.addEventListener("hashchange", route);
  renderTable();
  route();
})();
