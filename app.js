const STORAGE_KEY = "youshu:portfolio:v1";
const MAX_ACTIVITIES = 60;
const MAX_SNAPSHOTS = 90;

const TYPES = ["电子设备", "贵金属", "投资", "收藏", "现金", "其他"];
const STATUSES = ["持有中", "计划出售", "已出售", "已报废"];
const CURRENCY_OPTIONS = ["CNY"];
const ACTIVITY_ICON = {
  购入: "icon-bag",
  更新: "icon-edit",
  出售: "icon-check",
  删除: "icon-trash",
  导入: "icon-upload",
  导出: "icon-download",
};

const $ = (selector) => document.querySelector(selector);

const els = {
  themeButton: $("#themeButton"),
  installButton: $("#installButton"),
  exportButton: $("#exportButton"),
  importButton: $("#importButton"),
  addAssetButton: $("#addAssetButton"),
  fabAddButton: $("#fabAddButton"),
  resetButton: $("#resetButton"),
  searchInput: $("#searchInput"),
  typeFilter: $("#typeFilter"),
  statusFilter: $("#statusFilter"),
  summaryGrid: $("#summaryGrid"),
  trendChart: $("#trendChart"),
  allocationList: $("#allocationList"),
  assetGrid: $("#assetGrid"),
  activityList: $("#activityList"),
  insightList: $("#insightList"),
  profitBars: $("#profitBars"),
  themeSelect: $("#themeSelect"),
  currencySelect: $("#currencySelect"),
  lastSavedText: $("#lastSavedText"),
  assetDialog: $("#assetDialog"),
  assetForm: $("#assetForm"),
  dialogTitle: $("#dialogTitle"),
  closeDialogButton: $("#closeDialogButton"),
  cancelDialogButton: $("#cancelDialogButton"),
  deleteAssetButton: $("#deleteAssetButton"),
  assetId: $("#assetId"),
  assetName: $("#assetName"),
  assetType: $("#assetType"),
  assetStatus: $("#assetStatus"),
  assetAcquiredAt: $("#assetAcquiredAt"),
  assetCost: $("#assetCost"),
  assetCurrentValue: $("#assetCurrentValue"),
  assetLocation: $("#assetLocation"),
  assetTags: $("#assetTags"),
  assetNotes: $("#assetNotes"),
  importInput: $("#importInput"),
  toastStack: $("#toastStack"),
};

let deferredInstallPrompt = null;
let state = loadState();

init();

function init() {
  populateStaticControls();
  bindEvents();
  applyTheme();
  render();
  registerServiceWorker();
  watchInstallPrompt();
}

function createSeedState() {
  const now = new Date();
  const shiftDate = (days) => toInputDate(new Date(now.getTime() + days * 86400000));
  const nowIso = new Date().toISOString();

  const assets = [
    {
      id: uid("asset"),
      name: "MacBook Pro 14",
      type: "电子设备",
      status: "持有中",
      acquiredAt: shiftDate(-540),
      cost: 14999,
      currentValue: 11800,
      location: "书桌",
      tags: ["办公", "高频"],
      notes: "M3 Pro，主要用于开发和设计。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("asset"),
      name: "50g 金条",
      type: "贵金属",
      status: "持有中",
      acquiredAt: shiftDate(-390),
      cost: 29800,
      currentValue: 33150,
      location: "保险柜",
      tags: ["保值"],
      notes: "按市场价动态更新。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("asset"),
      name: "沪深 300 ETF",
      type: "投资",
      status: "持有中",
      acquiredAt: shiftDate(-270),
      cost: 25600,
      currentValue: 28950,
      location: "证券账户",
      tags: ["长期", "分散"],
      notes: "作为组合核心仓位。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("asset"),
      name: "Nikon Z6 II",
      type: "电子设备",
      status: "持有中",
      acquiredAt: shiftDate(-210),
      cost: 13800,
      currentValue: 9200,
      location: "柜子上层",
      tags: ["摄影", "偶尔"],
      notes: "偶尔拍摄使用，保留较好。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("asset"),
      name: "现金储备",
      type: "现金",
      status: "持有中",
      acquiredAt: shiftDate(-120),
      cost: 36000,
      currentValue: 36000,
      location: "活期",
      tags: ["流动性"],
      notes: "保留安全垫。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: uid("asset"),
      name: "iPhone 13",
      type: "电子设备",
      status: "已出售",
      acquiredAt: shiftDate(-870),
      closedAt: shiftDate(-90),
      cost: 5299,
      currentValue: 3600,
      location: "已转出",
      tags: ["旧机"],
      notes: "已出售，记录成交价用于盈亏统计。",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const activities = [
    {
      id: uid("act"),
      type: "购入",
      title: "购入 MacBook Pro 14",
      detail: "成本 14,999 元",
      assetId: assets[0].id,
      createdAt: shiftDate(-540),
    },
    {
      id: uid("act"),
      type: "购入",
      title: "购入 50g 金条",
      detail: "成本 29,800 元",
      assetId: assets[1].id,
      createdAt: shiftDate(-390),
    },
    {
      id: uid("act"),
      type: "更新",
      title: "更新沪深 300 ETF 估值",
      detail: "当前估值 28,950 元",
      assetId: assets[2].id,
      createdAt: shiftDate(-30),
    },
    {
      id: uid("act"),
      type: "出售",
      title: "出售 iPhone 13",
      detail: "成交价 3,600 元，已实现亏损",
      assetId: assets[5].id,
      createdAt: shiftDate(-90),
    },
  ];

  const snapshots = [-150, -120, -90, -60, -30, -14, -7, 0].map((days, index) => {
    const factor = 0.92 + index * 0.015;
    const totalCost = 120000 + index * 1500;
    const totalValue = Math.round(totalCost * factor);
    return {
      id: uid("snap"),
      date: shiftDate(days),
      totalCost,
      totalValue,
      netWorth: totalValue,
    };
  });

  return normalizeState({
    settings: {
      theme: "system",
      currency: "CNY",
    },
    assets,
    activities,
    snapshots,
    meta: {
      updatedAt: nowIso,
    },
  });
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeedState();
    }
    return normalizeState(JSON.parse(raw));
  } catch {
    return createSeedState();
  }
}

function normalizeState(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const settings = {
    theme: "system",
    currency: "CNY",
    ...(source.settings || {}),
  };
  settings.theme = ["system", "light", "dark"].includes(settings.theme) ? settings.theme : "system";
  settings.currency = CURRENCY_OPTIONS.includes(settings.currency) ? settings.currency : "CNY";

  const assets = Array.isArray(source.assets)
    ? source.assets.map(normalizeAsset).filter(Boolean)
    : [];
  const activities = Array.isArray(source.activities)
    ? source.activities.map(normalizeActivity).filter(Boolean)
    : [];
  const snapshots = Array.isArray(source.snapshots)
    ? source.snapshots.map(normalizeSnapshot).filter(Boolean)
    : [];

  return {
    settings,
    assets,
    activities,
    snapshots,
    meta: {
      updatedAt: source.meta?.updatedAt || new Date().toISOString(),
    },
  };
}

function normalizeAsset(asset) {
  if (!asset || typeof asset !== "object") {
    return null;
  }

  const now = new Date().toISOString();
  const currentValue = toNumber(asset.currentValue, asset.cost);
  const cost = toNumber(asset.cost, 0);
  const acquiredAt = toInputDate(asset.acquiredAt) || toInputDate(new Date());
  const closedAt = asset.closedAt ? toInputDate(asset.closedAt) : "";

  return {
    id: String(asset.id || uid("asset")),
    name: String(asset.name || "").trim(),
    type: TYPES.includes(asset.type) ? asset.type : "其他",
    status: STATUSES.includes(asset.status) ? asset.status : "持有中",
    acquiredAt,
    closedAt,
    cost,
    currentValue,
    location: String(asset.location || "").trim(),
    tags: normalizeTags(asset.tags),
    notes: String(asset.notes || "").trim(),
    createdAt: asset.createdAt || now,
    updatedAt: asset.updatedAt || now,
  };
}

function normalizeActivity(activity) {
  if (!activity || typeof activity !== "object") {
    return null;
  }

  return {
    id: String(activity.id || uid("act")),
    type: String(activity.type || "更新"),
    title: String(activity.title || "").trim(),
    detail: String(activity.detail || "").trim(),
    assetId: activity.assetId ? String(activity.assetId) : "",
    createdAt: activity.createdAt || new Date().toISOString(),
  };
}

function normalizeSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== "object") {
    return null;
  }

  return {
    id: String(snapshot.id || uid("snap")),
    date: toInputDate(snapshot.date) || toInputDate(new Date()),
    totalCost: toNumber(snapshot.totalCost, 0),
    totalValue: toNumber(snapshot.totalValue, 0),
    netWorth: toNumber(snapshot.netWorth, 0),
  };
}

function populateStaticControls() {
  populateSelect(els.typeFilter, ["全部类型", ...TYPES], "all");
  populateSelect(els.statusFilter, ["全部状态", ...STATUSES], "all");
  populateSelect(els.assetType, TYPES, TYPES[0]);
  populateSelect(els.assetStatus, STATUSES, "持有中");
  populateSelect(els.currencySelect, CURRENCY_OPTIONS, state.settings.currency || "CNY");

  els.themeSelect.value = state.settings.theme || "system";
  els.currencySelect.value = state.settings.currency || "CNY";
}

function populateSelect(select, options, selected) {
  select.innerHTML = options
    .map((option) => {
      if (option === "全部类型" || option === "全部状态") {
        return `<option value="all">${escapeHtml(option)}</option>`;
      }
      return `<option value="${escapeAttr(option)}">${escapeHtml(option)}</option>`;
    })
    .join("");
  select.value = selected;
}

function bindEvents() {
  els.themeButton.addEventListener("click", toggleTheme);
  els.installButton.addEventListener("click", promptInstall);
  els.exportButton.addEventListener("click", exportData);
  els.importButton.addEventListener("click", () => els.importInput.click());
  els.importInput.addEventListener("change", handleImport);
  els.addAssetButton.addEventListener("click", () => openAssetDialog());
  els.fabAddButton.addEventListener("click", () => openAssetDialog());
  els.resetButton.addEventListener("click", resetSampleData);
  els.searchInput.addEventListener("input", renderAssets);
  els.typeFilter.addEventListener("change", renderAssets);
  els.statusFilter.addEventListener("change", renderAssets);
  els.themeSelect.addEventListener("change", handleThemeSelect);
  els.currencySelect.addEventListener("change", handleCurrencySelect);
  els.closeDialogButton.addEventListener("click", closeAssetDialog);
  els.cancelDialogButton.addEventListener("click", closeAssetDialog);
  els.deleteAssetButton.addEventListener("click", deleteCurrentAsset);
  els.assetForm.addEventListener("submit", handleAssetSubmit);

  els.assetDialog.addEventListener("click", (event) => {
    const rect = els.assetDialog.getBoundingClientRect();
    const clickedInDialog =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!clickedInDialog) {
      closeAssetDialog();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      state = normalizeState(JSON.parse(event.newValue));
      syncThemeControls();
      render();
    }
  });
}

function watchInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    els.installButton.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    els.installButton.hidden = true;
    toast("已安装到主屏幕", "good");
  });
}

async function promptInstall() {
  if (!deferredInstallPrompt) {
    toast("当前浏览器暂不弹出安装提示", "warn");
    return;
  }

  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice?.outcome === "accepted") {
    toast("安装请求已接受", "good");
  }
  deferredInstallPrompt = null;
  els.installButton.hidden = true;
}

function handleThemeSelect() {
  state.settings.theme = els.themeSelect.value;
  persist("主题已更新", "good");
}

function handleCurrencySelect() {
  state.settings.currency = els.currencySelect.value;
  persist("显示币种已更新", "good");
}

function toggleTheme() {
  const current = resolveTheme();
  state.settings.theme = current === "dark" ? "light" : "dark";
  syncThemeControls();
  persist("主题已切换", "good");
}

function syncThemeControls() {
  els.themeSelect.value = state.settings.theme || "system";
  els.currencySelect.value = state.settings.currency || "CNY";
  applyTheme();
}

function applyTheme() {
  const theme = resolveTheme();
  document.documentElement.dataset.theme = theme;
  els.themeButton.innerHTML = theme === "dark"
    ? '<svg class="icon"><use href="#icon-sun"></use></svg>'
    : '<svg class="icon"><use href="#icon-moon"></use></svg>';
}

function resolveTheme() {
  const setting = state.settings.theme || "system";
  if (setting === "light" || setting === "dark") {
    return setting;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function render() {
  state = normalizeState(state);
  applyTheme();
  renderSummary();
  renderChart();
  renderAllocation();
  renderAssets();
  renderActivity();
  renderAnalysis();
  updateLastSaved();
  saveState();
}

function renderSummary() {
  const metrics = computeMetrics(state.assets);
  const cards = [
    {
      label: "净资产",
      value: formatCurrency(metrics.netWorth),
      chip: metrics.netWorth >= 0 ? "good" : "bad",
      foot: `${metrics.activeCount} 项在管资产`,
    },
    {
      label: "持有成本",
      value: formatCurrency(metrics.totalCost),
      chip: "metric-chip",
      foot: "当前持有资产的原始投入",
    },
    {
      label: "浮动盈亏",
      value: formatSignedCurrency(metrics.unrealized),
      chip: metrics.unrealized >= 0 ? "good" : "bad",
      foot: "未出售资产的账面盈亏",
    },
    {
      label: "已实现盈亏",
      value: formatSignedCurrency(metrics.realized),
      chip: metrics.realized >= 0 ? "good" : "bad",
      foot: "已出售资产的成交结果",
    },
    {
      label: "组合日均成本",
      value: formatDailyCost(metrics.averageDailyCost),
      chip: "metric-chip",
      foot: "持有资产整体的日均成本",
    },
    {
      label: "资产条目",
      value: String(metrics.totalAssets),
      chip: "metric-chip",
      foot: "含持有、计划出售和已出售",
    },
  ];

  els.summaryGrid.innerHTML = cards
    .map(
      (card) => `
        <article class="metric-card">
          <div>
            <div class="metric-label">${escapeHtml(card.label)}</div>
            <p class="metric-value">${escapeHtml(card.value)}</p>
          </div>
          <div class="metric-foot">
            <span class="metric-chip ${card.chip === "good" || card.chip === "bad" ? card.chip : ""}">
              ${escapeHtml(card.foot)}
            </span>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderChart() {
  const snapshots = [...state.snapshots].sort((a, b) => a.date.localeCompare(b.date));
  if (!snapshots.length) {
    els.trendChart.innerHTML = `<div class="chart-empty">暂无趋势数据</div>`;
    return;
  }

  const width = 720;
  const height = 240;
  const paddingX = 24;
  const paddingY = 24;
  const values = snapshots.map((item) => item.netWorth);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);
  const points = snapshots.map((item, index) => {
    const x =
      snapshots.length === 1
        ? width / 2
        : paddingX + (index / (snapshots.length - 1)) * (width - paddingX * 2);
    const y = paddingY + (1 - (item.netWorth - min) / range) * (height - paddingY * 2);
    return { ...item, x, y };
  });

  const areaPath = [
    `M ${points[0].x} ${height - paddingY}`,
    `L ${points[0].x} ${points[0].y}`,
    ...points.slice(1).map((point) => `L ${point.x} ${point.y}`),
    `L ${points[points.length - 1].x} ${height - paddingY}`,
    "Z",
  ].join(" ");
  const linePath = `M ${points.map((point) => `${point.x} ${point.y}`).join(" L ")}`;
  const start = snapshots[0];
  const end = snapshots[snapshots.length - 1];
  const change = end.netWorth - start.netWorth;
  const changeRate = start.netWorth === 0 ? 0 : (change / start.netWorth) * 100;

  const tickIndexes = [0, Math.floor(points.length / 3), Math.floor((points.length * 2) / 3), points.length - 1]
    .filter((index, pos, arr) => arr.indexOf(index) === pos);

  els.trendChart.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="净资产趋势图" style="color: var(--accent);">
      <defs>
        <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.18"></stop>
          <stop offset="100%" stop-color="currentColor" stop-opacity="0.02"></stop>
        </linearGradient>
      </defs>
      ${renderGridLines(width, height)}
      <path d="${areaPath}" fill="url(#chartFill)" />
      <path d="${linePath}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      ${points
        .map(
          (point) =>
            `<circle cx="${point.x}" cy="${point.y}" r="4.8" style="fill: var(--surface);" stroke="currentColor" stroke-width="2.2"></circle>`,
        )
        .join("")}
    </svg>
    <div class="chart-caption">
      <span>${escapeHtml(formatDate(start.date))} · ${escapeHtml(formatCurrency(start.netWorth))}</span>
      <span>${escapeHtml(formatDate(end.date))} · ${escapeHtml(formatCurrency(end.netWorth))}</span>
      <span class="${change >= 0 ? "good" : "bad"}">${escapeHtml(formatSignedCurrency(change))} · ${escapeHtml(changeRate.toFixed(1))}%</span>
    </div>
  `;

  if (tickIndexes.length) {
    const tickLabels = tickIndexes
      .map((index) => {
        const item = snapshots[index];
        return `${escapeHtml(formatDate(item.date))}`;
      })
      .join(" · ");
    els.trendChart.insertAdjacentHTML(
      "beforeend",
      `<div class="chart-caption"><span>${tickLabels}</span><span>${snapshots.length} 个节点</span></div>`,
    );
  }
}

function renderGridLines(width, height) {
  const lines = [0.25, 0.5, 0.75]
    .map(
      (ratio) =>
        `<line x1="20" x2="${width - 20}" y1="${height * ratio}" y2="${height * ratio}" stroke="var(--border)" stroke-dasharray="5 6" />`,
    )
    .join("");
  return `<g opacity="0.7">${lines}</g>`;
}

function renderAllocation() {
  const metrics = computeMetrics(state.assets);
  const rows = metrics.byType
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  if (!rows.length) {
    els.allocationList.innerHTML = `<div class="empty-state"><strong>暂无资产结构</strong><span>先新增几项资产，结构图就会自动出现。</span></div>`;
    return;
  }

  els.allocationList.innerHTML = rows
    .map(
      (row) => `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${escapeHtml(row.label)}</span>
            <span>${escapeHtml(formatCurrency(row.amount))} · ${escapeHtml(row.share.toFixed(1))}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.max(row.share, 2)}%;"></div>
          </div>
        </div>
      `,
    )
    .join("");
}

function renderAssets() {
  const query = els.searchInput.value.trim().toLowerCase();
  const typeFilter = els.typeFilter.value;
  const statusFilter = els.statusFilter.value;

  const assets = [...state.assets]
    .filter((asset) => {
      const haystack = [
        asset.name,
        asset.type,
        asset.status,
        asset.location,
        asset.notes,
        ...(asset.tags || []),
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesType = typeFilter === "all" || asset.type === typeFilter;
      const matchesStatus = statusFilter === "all" || asset.status === statusFilter;
      return matchesQuery && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      const activeWeight = a.status === "已出售" ? 1 : 0;
      const activeWeightB = b.status === "已出售" ? 1 : 0;
      if (activeWeight !== activeWeightB) {
        return activeWeight - activeWeightB;
      }
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    });

  if (!assets.length) {
    els.assetGrid.innerHTML = `
      <div class="empty-state">
        <strong>没有匹配的资产</strong>
        <span>换个关键词，或者先新增一项资产。</span>
      </div>
    `;
    return;
  }

  els.assetGrid.innerHTML = assets.map((asset) => renderAssetCard(asset)).join("");

  els.assetGrid.querySelectorAll("[data-action='edit']").forEach((button) => {
    button.addEventListener("click", () => openAssetDialog(button.dataset.assetId));
  });
  els.assetGrid.querySelectorAll("[data-action='delete']").forEach((button) => {
    button.addEventListener("click", () => deleteAsset(button.dataset.assetId));
  });
}

function renderAssetCard(asset) {
  const isSold = asset.status === "已出售";
  const profit = (isSold ? asset.currentValue : asset.currentValue) - asset.cost;
  const heldDays = calcHeldDays(asset);
  const dailyCost = calcAssetDailyCost(asset);
  const valueLabel = isSold ? "成交价" : "当前估值";
  const profitLabel = isSold ? "已实现盈亏" : "浮动盈亏";
  const profitClass = profit >= 0 ? "good" : "bad";
  const tagHtml = (asset.tags || [])
    .slice(0, 4)
    .map((tag) => `<span class="badge">${escapeHtml(tag)}</span>`)
    .join("");
  const extraTag = asset.tags && asset.tags.length > 4 ? `<span class="badge">+${asset.tags.length - 4}</span>` : "";

  return `
    <article class="asset-card">
      <div class="asset-head">
        <div>
          <h3 class="asset-name">${escapeHtml(asset.name)}</h3>
          <div class="asset-subhead">${escapeHtml(asset.type)} · ${escapeHtml(asset.location || "未填写位置")}</div>
        </div>
        <span class="badge ${statusBadgeClass(asset.status)}">${escapeHtml(asset.status)}</span>
      </div>

      <div class="badge-row">
        <span class="badge">${escapeHtml(valueLabel)} ${escapeHtml(formatCurrency(asset.currentValue))}</span>
        <span class="badge ${profitClass}">${escapeHtml(profitLabel)} ${escapeHtml(formatSignedCurrency(profit))}</span>
      </div>

      <div class="asset-metrics">
        <div class="asset-metric">
          <span>购入成本</span>
          <strong>${escapeHtml(formatCurrency(asset.cost))}</strong>
        </div>
        <div class="asset-metric">
          <span>持有天数</span>
          <strong>${escapeHtml(String(heldDays))} 天</strong>
        </div>
        <div class="asset-metric">
          <span>日均成本</span>
          <strong>${escapeHtml(formatDailyCost(dailyCost))}</strong>
        </div>
        <div class="asset-metric">
          <span>购入日期</span>
          <strong>${escapeHtml(formatDate(asset.acquiredAt))}</strong>
        </div>
        <div class="asset-metric">
          <span>${isSold ? "出售日期" : "最近更新"}</span>
          <strong>${escapeHtml(isSold && asset.closedAt ? formatDate(asset.closedAt) : formatDate(asset.updatedAt))}</strong>
        </div>
      </div>

      <div class="tag-row">
        ${tagHtml}
        ${extraTag}
      </div>

      <div class="asset-foot">
        <span class="muted">${escapeHtml(asset.notes || "暂无备注")}</span>
        <div class="card-actions">
          <button class="icon-button" type="button" data-action="edit" data-asset-id="${escapeAttr(asset.id)}" aria-label="编辑 ${escapeAttr(asset.name)}" title="编辑">
            <svg class="icon"><use href="#icon-edit"></use></svg>
          </button>
          <button class="icon-button" type="button" data-action="delete" data-asset-id="${escapeAttr(asset.id)}" aria-label="删除 ${escapeAttr(asset.name)}" title="删除">
            <svg class="icon"><use href="#icon-trash"></use></svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderActivity() {
  if (!state.activities.length) {
    els.activityList.innerHTML = `<div class="empty-state"><strong>暂无记录</strong><span>新增、编辑或出售资产后，这里会自动更新。</span></div>`;
    return;
  }

  const items = [...state.activities]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 12);

  els.activityList.innerHTML = items
    .map((item) => {
      const icon = ACTIVITY_ICON[item.type] || "icon-activity";
      return `
        <article class="timeline-item">
          <div class="timeline-icon">
            <svg class="icon"><use href="#${icon}"></use></svg>
          </div>
          <div>
            <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
            <p class="timeline-detail">${escapeHtml(item.detail)}</p>
          </div>
          <div class="timeline-date">${escapeHtml(formatDateTime(item.createdAt))}</div>
        </article>
      `;
    })
    .join("");
}

function renderAnalysis() {
  const metrics = computeMetrics(state.assets);
  const positiveCount = state.assets.filter((asset) => asset.status !== "已出售" && asset.currentValue >= asset.cost).length;
  const negativeCount = state.assets.filter((asset) => asset.status !== "已出售" && asset.currentValue < asset.cost).length;
  const leader = metrics.byType
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount)[0];
  const topGain = [...state.assets]
    .filter((asset) => asset.status !== "已出售")
    .sort((a, b) => (b.currentValue - b.cost) - (a.currentValue - a.cost))[0];
  const topLoss = [...state.assets]
    .filter((asset) => asset.status !== "已出售")
    .sort((a, b) => (a.currentValue - a.cost) - (b.currentValue - b.cost))[0];
  const trend = trendSummary(state.snapshots);

  els.insightList.innerHTML = [
    `当前净资产 ${formatCurrency(metrics.netWorth)}，其中 ${metrics.activeCount} 项资产仍在持有。`,
    leader
      ? `占比最高的类型是 ${leader.label}，金额 ${formatCurrency(leader.amount)}，占整体 ${leader.share.toFixed(1)}%。`
      : "当前还没有足够的资产数据来计算结构集中度。",
    `账面浮盈资产 ${positiveCount} 项，浮亏资产 ${negativeCount} 项，组合的持有状态已经很清晰。`,
    topGain
      ? `单项表现最好的是 ${topGain.name}，盈亏 ${formatSignedCurrency(topGain.currentValue - topGain.cost)}。`
      : "还没有足够的单项数据来判断表现。",
    topLoss
      ? `需要继续观察的是 ${topLoss.name}，当前盈亏 ${formatSignedCurrency(topLoss.currentValue - topLoss.cost)}。`
      : "还没有足够的单项数据来判断回撤。",
    trend
      ? `最近一次保存相比上一个节点 ${trend.delta >= 0 ? "上涨" : "下跌"} ${formatSignedCurrency(Math.abs(trend.delta))}。`
      : "趋势数据还比较少，先多保存几次就会更有参考价值。",
  ]
    .map((text) => `<li>${escapeHtml(text)}</li>`)
    .join("");

  const profitRows = [...state.assets]
    .filter((asset) => asset.status !== "已出售")
    .map((asset) => ({
      id: asset.id,
      label: asset.name,
      amount: asset.currentValue - asset.cost,
    }))
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 6);

  const maxAbs = Math.max(...profitRows.map((row) => Math.abs(row.amount)), 1);

  if (!profitRows.length) {
    els.profitBars.innerHTML = `<div class="empty-state"><strong>暂无盈亏排行</strong><span>新增持有中的资产后，这里会显示表现最突出的项目。</span></div>`;
    return;
  }

  els.profitBars.innerHTML = profitRows
    .map(
      (row) => `
        <div class="bar-row">
          <div class="bar-row-head">
            <span>${escapeHtml(row.label)}</span>
            <span class="${row.amount >= 0 ? "good" : "bad"}">${escapeHtml(formatSignedCurrency(row.amount))}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${row.amount >= 0 ? "good" : "bad"}" style="width:${Math.max((Math.abs(row.amount) / maxAbs) * 100, 8)}%;"></div>
          </div>
        </div>
      `,
    )
    .join("");
}

function computeMetrics(assets) {
  const active = assets.filter((asset) => asset.status !== "已出售" && asset.status !== "已报废");
  const sold = assets.filter((asset) => asset.status === "已出售");
  const activeCount = active.length;
  const totalAssets = assets.length;
  const totalCost = roundNumber(active.reduce((sum, asset) => sum + asset.cost, 0));
  const totalValue = roundNumber(active.reduce((sum, asset) => sum + asset.currentValue, 0));
  const netWorth = roundNumber(totalValue);
  const unrealized = roundNumber(totalValue - totalCost);
  const realized = roundNumber(
    sold.reduce((sum, asset) => sum + (asset.currentValue - asset.cost), 0),
  );
  const totalDays = active.reduce((sum, asset) => sum + Math.max(calcHeldDays(asset), 1), 0);
  const averageDailyCost = totalDays > 0 ? roundNumber(totalCost / totalDays, 2) : 0;

  const grouped = TYPES.map((type) => {
    const amount = roundNumber(active.filter((asset) => asset.type === type).reduce((sum, asset) => sum + asset.currentValue, 0));
    return {
      label: type,
      amount,
      share: totalValue > 0 ? (amount / totalValue) * 100 : 0,
    };
  });

  return {
    activeCount,
    totalAssets,
    totalCost,
    totalValue,
    netWorth,
    unrealized,
    realized,
    averageDailyCost,
    byType: grouped,
  };
}

function trendSummary(snapshots) {
  const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 2) {
    return null;
  }
  const last = sorted[sorted.length - 1];
  const prev = sorted[sorted.length - 2];
  return {
    delta: last.netWorth - prev.netWorth,
  };
}

function openAssetDialog(assetId = "") {
  const asset = assetId ? state.assets.find((item) => item.id === assetId) : null;
  els.dialogTitle.textContent = asset ? "编辑资产" : "新增资产";
  els.assetId.value = asset?.id || "";
  els.assetName.value = asset?.name || "";
  els.assetType.value = asset?.type || TYPES[0];
  els.assetStatus.value = asset?.status || "持有中";
  els.assetAcquiredAt.value = asset?.acquiredAt || toInputDate(new Date());
  els.assetCost.value = asset ? String(asset.cost) : "";
  els.assetCurrentValue.value = asset ? String(asset.currentValue) : "";
  els.assetLocation.value = asset?.location || "";
  els.assetTags.value = asset?.tags?.join(", ") || "";
  els.assetNotes.value = asset?.notes || "";
  els.deleteAssetButton.hidden = !asset;

  if (els.assetDialog.showModal) {
    els.assetDialog.showModal();
  } else {
    els.assetDialog.setAttribute("open", "");
  }

  queueMicrotask(() => els.assetName.focus());
}

function closeAssetDialog() {
  if (els.assetDialog.open) {
    els.assetDialog.close();
  } else {
    els.assetDialog.removeAttribute("open");
  }
  els.assetForm.reset();
}

function handleAssetSubmit(event) {
  event.preventDefault();

  const name = els.assetName.value.trim();
  if (!name) {
    toast("请先填写资产名称", "warn");
    return;
  }

  const id = els.assetId.value || uid("asset");
  const previous = state.assets.find((asset) => asset.id === id);
  const status = els.assetStatus.value;
  const cost = toNumber(els.assetCost.value, 0);
  const currentValue = toNumber(els.assetCurrentValue.value, cost);
  const acquiredAt = els.assetAcquiredAt.value || toInputDate(new Date());
  const tags = normalizeTags(els.assetTags.value);
  const now = new Date().toISOString();
  const nextAsset = {
    id,
    name,
    type: els.assetType.value,
    status,
    acquiredAt,
    closedAt: status === "已出售" ? previous?.closedAt || toInputDate(new Date()) : "",
    cost,
    currentValue,
    location: els.assetLocation.value.trim(),
    tags,
    notes: els.assetNotes.value.trim(),
    createdAt: previous?.createdAt || now,
    updatedAt: now,
  };

  state.assets = upsertById(state.assets, nextAsset);
  pushActivity(buildActivityFromAsset(previous, nextAsset));
  syncSnapshot();
  persist(previous ? "资产已更新" : "资产已新增", "good");
  closeAssetDialog();
}

function buildActivityFromAsset(previous, nextAsset) {
  if (!previous) {
    return {
      id: uid("act"),
      type: "购入",
      title: `新增 ${nextAsset.name}`,
      detail: nextAsset.status === "已出售"
        ? `成交 ${formatCurrency(nextAsset.currentValue)}`
        : `成本 ${formatCurrency(nextAsset.cost)}`,
      assetId: nextAsset.id,
      createdAt: new Date().toISOString(),
    };
  }

  if (previous.status !== nextAsset.status) {
    return {
      id: uid("act"),
      type: nextAsset.status === "已出售" ? "出售" : "更新",
      title: `${nextAsset.name} 状态变更为 ${nextAsset.status}`,
      detail: `当前值 ${formatCurrency(nextAsset.currentValue)}`,
      assetId: nextAsset.id,
      createdAt: new Date().toISOString(),
    };
  }

  return {
    id: uid("act"),
    type: "更新",
    title: `更新 ${nextAsset.name}`,
    detail: `${nextAsset.status === "已出售" ? "成交" : "当前估值"} ${formatCurrency(nextAsset.currentValue)}`,
    assetId: nextAsset.id,
    createdAt: new Date().toISOString(),
  };
}

function deleteCurrentAsset() {
  const assetId = els.assetId.value;
  if (assetId) {
    deleteAsset(assetId);
  }
}

function deleteAsset(assetId) {
  const asset = state.assets.find((item) => item.id === assetId);
  if (!asset) {
    return;
  }

  const confirmed = window.confirm(`确定删除「${asset.name}」吗？`);
  if (!confirmed) {
    return;
  }

  state.assets = state.assets.filter((item) => item.id !== assetId);
  pushActivity({
    id: uid("act"),
    type: "删除",
    title: `删除 ${asset.name}`,
    detail: `${asset.type} · ${formatCurrency(asset.currentValue)}`,
    assetId,
    createdAt: new Date().toISOString(),
  });
  syncSnapshot();
  persist("资产已删除", "warn");
  closeAssetDialog();
}

function pushActivity(activity) {
  state.activities = [normalizeActivity(activity), ...state.activities]
    .filter(Boolean)
    .slice(0, MAX_ACTIVITIES);
}

function syncSnapshot() {
  const metrics = computeMetrics(state.assets);
  const today = toInputDate(new Date());
  const snapshot = {
    id: uid("snap"),
    date: today,
    totalCost: metrics.totalCost,
    totalValue: metrics.totalValue,
    netWorth: metrics.netWorth,
  };

  const existingIndex = state.snapshots.findIndex((item) => item.date === today);
  if (existingIndex >= 0) {
    state.snapshots[existingIndex] = snapshot;
  } else {
    state.snapshots.push(snapshot);
  }

  state.snapshots = [...state.snapshots]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_SNAPSHOTS);
}

function upsertById(collection, item) {
  const index = collection.findIndex((existing) => existing.id === item.id);
  if (index >= 0) {
    const next = [...collection];
    next[index] = item;
    return next;
  }
  return [item, ...collection];
}

function exportData() {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = toInputDate(new Date()).replaceAll("-", "");
  link.href = url;
  link.download = `youshu-backup-${stamp}.json`;
  link.click();
  URL.revokeObjectURL(url);
  pushActivity({
    id: uid("act"),
    type: "导出",
    title: "导出本地备份",
    detail: `当前共 ${state.assets.length} 项资产`,
    assetId: "",
    createdAt: new Date().toISOString(),
  });
  persist("已导出 JSON 备份", "good");
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function handleImport(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const imported = normalizeState(JSON.parse(text));
    if (!imported.assets.length) {
      throw new Error("缺少资产数据");
    }
    state = imported;
    pushActivity({
      id: uid("act"),
      type: "导入",
      title: "导入本地备份",
      detail: `导入了 ${state.assets.length} 项资产`,
      assetId: "",
      createdAt: new Date().toISOString(),
    });
    syncSnapshot();
    persist("导入成功", "good");
  } catch (error) {
    toast(error instanceof Error ? error.message : "导入失败", "bad");
  } finally {
    event.target.value = "";
  }
}

function resetSampleData() {
  const confirmed = window.confirm("确定恢复示例数据吗？当前本地内容会被覆盖。");
  if (!confirmed) {
    return;
  }
  state = createSeedState();
  syncThemeControls();
  persist("示例数据已恢复", "good");
}

function persist(message, tone = "good") {
  state.meta.updatedAt = new Date().toISOString();
  saveState();
  render();
  if (message) {
    toast(message, tone);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Failed to save state", error);
  }
}

function updateLastSaved() {
  const updated = state.meta?.updatedAt;
  els.lastSavedText.textContent = updated ? `已保存 · ${formatDateTime(updated)}` : "本地数据";
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  const shouldRegister = location.protocol === "https:" || location.hostname === "localhost";
  if (!shouldRegister) {
    return;
  }

  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.warn("Service worker registration failed", error);
  });
}

function toast(message, tone = "good") {
  const node = document.createElement("div");
  node.className = `toast ${tone}`;
  node.innerHTML = `<strong>${toneLabel(tone)}</strong><span>${escapeHtml(message)}</span>`;
  els.toastStack.appendChild(node);
  window.setTimeout(() => {
    node.style.opacity = "0";
    node.style.transform = "translateY(6px)";
    node.style.transition = "opacity 0.2s ease, transform 0.2s ease";
  }, 2200);
  window.setTimeout(() => node.remove(), 2600);
}

function toneLabel(tone) {
  switch (tone) {
    case "bad":
      return "错误";
    case "warn":
      return "提示";
    default:
      return "完成";
  }
}

function statusBadgeClass(status) {
  switch (status) {
    case "持有中":
      return "good";
    case "计划出售":
      return "warn";
    case "已出售":
      return "good";
    case "已报废":
      return "bad";
    default:
      return "";
  }
}

function calcHeldDays(asset) {
  const start = parseDate(asset.acquiredAt);
  const end = asset.status === "已出售" && asset.closedAt ? parseDate(asset.closedAt) : new Date();
  if (!start || !end) {
    return 0;
  }
  return Math.max(1, Math.floor((end.getTime() - start.getTime()) / 86400000));
}

function calcAssetDailyCost(asset) {
  const heldDays = Math.max(calcHeldDays(asset), 1);
  const cost = Number(asset.cost) || 0;
  return roundNumber(cost / heldDays, 2);
}

function formatDailyCost(value) {
  return `${formatCurrency(value, 2)} / 天`;
}

function formatCurrency(value, digits = 0) {
  const currency = state.settings.currency || "CNY";
  try {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(Number(value) || 0);
  } catch {
    return `${currency} ${formatPlainNumber(value, digits)}`;
  }
}

function formatSignedCurrency(value, digits = 0) {
  const absolute = formatCurrency(Math.abs(Number(value) || 0), digits);
  return `${Number(value) >= 0 ? "+" : "-"}${absolute}`;
}

function formatPlainNumber(value, digits = 0) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(value) || 0);
}

function formatDate(input) {
  const date = parseDate(input);
  if (!date) {
    return "未填写";
  }
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatDateTime(input) {
  const date = parseDate(input);
  if (!date) {
    return "未填写";
  }
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function parseDate(value) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toInputDate(value) {
  const date = parseDate(value);
  if (!date) {
    return "";
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalizeTags(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value || "")
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toNumber(value, fallback = 0) {
  const num = Number.parseFloat(String(value).replaceAll(",", ""));
  return Number.isFinite(num) ? num : fallback;
}

function roundNumber(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

function uid(prefix = "id") {
  if (window.crypto?.randomUUID) {
    return `${prefix}_${window.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("`", "&#96;");
}
