/**
 * CONSEQUENCE VS. TIMELINE (CvT) MATRIX
 * Visual Project Management Web Application for Staff Meeting Slides
 * Normalizes tasks based on Normalized Lead Time (NLT) and Consequence (Residual Risk).
 */

(function() {
  'use strict';

  // --- DEFAULT CONFIGURATION & DEMO DATA ---
  const STORAGE_KEY = 'cvt_matrix_data_v1';

  const DEFAULT_SETTINGS = {
    mvpYPercent: 20.0,    // MVP dashed line position (0-100%)
    crashX: 1.0,          // Crash divider line
    midX: 3.0,            // Mid-term divider line
    maxX: 6.0,            // Maximum X-axis NLT scale
    zoneShading: true,    // Show subtle color tints for zones
    gridLines: true,      // Show dashed coordinate grid guides
    showLabels: true,     // Render text labels beside nodes on canvas
    labelCollision: true, // Offset overlapping labels
    hideBelowMvp: false,  // Filter items below MVP line
    aspectRatio: '16:9',  // '16:9' or '4:3'
    theme: 'light'        // 'light' or 'dark'
  };

  // Preset Datasets
  const DEMO_DATASETS = {
    staff_ops: {
      title: "The Consequence vs. Timeline Matrix",
      subtitle: "Operations Group — Project Status & Residual Risk",
      tasks: [
        {
          id: "task_1",
          title: "Avionics Software Patch v4.2",
          owner: "Maj Miller",
          category: "Readiness",
          tDue: getRelativeDate(3),
          tRequired: 5,
          tUnit: "days",
          consequence: 88,
          notes: "Critical flight control compliance patch; deployment blocker.",
          status: "CRASH",
          color: "#dc2626"
        },
        {
          id: "task_2",
          title: "Runway Lighting Modernization",
          owner: "Capt Henderson",
          category: "Infrastructure",
          tDue: getRelativeDate(14),
          tRequired: 8,
          tUnit: "days",
          consequence: 75,
          notes: "Contractor mobilized, parts arrived on site.",
          status: "ACTIVE",
          color: "#2563eb"
        },
        {
          id: "task_3",
          title: "Hangar 4 Safety Audit Closure",
          owner: "TSgt Rodriguez",
          category: "Safety",
          tDue: getRelativeDate(7),
          tRequired: 3,
          tUnit: "days",
          consequence: 60,
          notes: "Final signoffs pending wing safety inspector return.",
          status: "ACTIVE",
          color: "#0891b2"
        },
        {
          id: "task_4",
          title: "Pilot Readiness Logbook Sync",
          owner: "Capt Henderson",
          category: "Operations",
          tDue: getRelativeDate(30),
          tRequired: 5,
          tUnit: "days",
          consequence: 82,
          notes: "Early planning phase for quarterly readiness review.",
          status: "PLANNED",
          color: "#7c3aed"
        },
        {
          id: "task_5",
          title: "Unit Supply Inventory Refresh",
          owner: "MSgt Vance",
          category: "Logistics",
          tDue: getRelativeDate(20),
          tRequired: 10,
          tUnit: "days",
          consequence: 15,
          notes: "MVP baseline satisfied; routine recurring audit.",
          status: "MVP_MET",
          color: "#65a30d"
        },
        {
          id: "task_6",
          title: "Simulator Visual System Calibration",
          owner: "Maj Miller",
          category: "Readiness",
          tDue: getRelativeDate(45),
          tRequired: 8,
          tUnit: "days",
          consequence: 55,
          notes: "Scheduled during planned summer maintenance window.",
          status: "PLANNED",
          color: "#059669"
        },
        {
          id: "task_7",
          title: "Staff Meeting Slide Template Update",
          owner: "Lt Gomez",
          category: "Admin",
          tDue: getRelativeDate(10),
          tRequired: 2,
          tUnit: "days",
          consequence: 10,
          notes: "MVP formatting complete; further tweaks optional.",
          status: "MVP_MET",
          color: "#d97706"
        }
      ]
    },
    software_eng: {
      title: "Core Platform & Infrastructure Matrix",
      subtitle: "Sprint Engineering Delivery & Architecture Risk",
      tasks: [
        {
          id: "se_1",
          title: "Database Migration to Postgres 16",
          owner: "Sarah C.",
          category: "Backend",
          tDue: getRelativeDate(4),
          tRequired: 6,
          tUnit: "days",
          consequence: 92,
          notes: "High risk schema alteration; zero-downtime script ready.",
          status: "CRASH",
          color: "#dc2626"
        },
        {
          id: "se_2",
          title: "Single Sign-On (SAML) Integration",
          owner: "Alex T.",
          category: "Security",
          tDue: getRelativeDate(18),
          tRequired: 8,
          tUnit: "days",
          consequence: 78,
          notes: "In active testing with enterprise sandbox.",
          status: "ACTIVE",
          color: "#2563eb"
        },
        {
          id: "se_3",
          title: "Microservice Distributed Tracing",
          owner: "David L.",
          category: "Observability",
          tDue: getRelativeDate(40),
          tRequired: 7,
          tUnit: "days",
          consequence: 65,
          notes: "OpenTelemetry collector deployed in staging.",
          status: "PLANNED",
          color: "#059669"
        },
        {
          id: "se_4",
          title: "Settings UI Dark Mode Polish",
          owner: "Elena R.",
          category: "Frontend",
          tDue: getRelativeDate(12),
          tRequired: 3,
          tUnit: "days",
          consequence: 14,
          notes: "Core theme done; rest is aesthetic refinement.",
          status: "MVP_MET",
          color: "#7c3aed"
        }
      ]
    },
    clear: {
      title: "The Consequence vs. Timeline Matrix",
      subtitle: "Staff Meeting Project Status",
      tasks: []
    }
  };

  // Helper for generating future/past ISO date strings
  function getRelativeDate(daysFromNow) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    return d.toISOString().split('T')[0];
  }

  // --- APPLICATION STATE ---
  let state = {
    title: DEMO_DATASETS.staff_ops.title,
    subtitle: DEMO_DATASETS.staff_ops.subtitle,
    tNow: new Date().toISOString().split('T')[0],
    settings: { ...DEFAULT_SETTINGS },
    tasks: [...DEMO_DATASETS.staff_ops.tasks],
    filterSearch: '',
    filterOwner: 'ALL',
    filterCategory: 'ALL',
    selectedTaskId: null
  };

  // --- INITIALIZATION ---
  document.addEventListener('DOMContentLoaded', () => {
    loadPersistedState();
    bindEventListeners();
    applyTheme(state.settings.theme);
    syncSettingsInputs();
    updateUI();
  });

  // --- STATE PERSISTENCE ---
  function loadPersistedState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        state = {
          ...state,
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) }
        };
      }
    } catch (e) {
      console.warn('Could not load stored state:', e);
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        title: state.title,
        subtitle: state.subtitle,
        tNow: state.tNow,
        settings: state.settings,
        tasks: state.tasks
      }));
    } catch (e) {
      console.warn('Failed to persist state to localStorage:', e);
    }
  }

  // --- NLT MATHEMATICAL CALCULATIONS ---
  /**
   * Calculates Normalized Lead Time (NLT)
   * Formula: NLT = (T_due - T_now) / T_required
   */
  function calculateTaskNLT(task, baselineDateStr) {
    const tNow = new Date((baselineDateStr || state.tNow) + 'T00:00:00');
    const tDue = new Date(task.tDue + 'T00:00:00');
    
    // Difference in milliseconds
    const diffMs = tDue.getTime() - tNow.getTime();
    const rawDays = diffMs / (1000 * 60 * 60 * 24);

    let timeRemaining = rawDays;
    let tRequired = parseFloat(task.tRequired) || 1;

    if (task.tUnit === 'workdays') {
      // Calculate working days between tNow and tDue
      timeRemaining = countWorkingDays(tNow, tDue);
    } else if (task.tUnit === 'weeks') {
      timeRemaining = rawDays / 7;
    } else if (task.tUnit === 'hours') {
      // 8 work hours per day equivalence
      timeRemaining = rawDays * 8;
    }

    if (tRequired <= 0) tRequired = 0.1;

    const nlt = timeRemaining / tRequired;
    return {
      nlt: Math.round(nlt * 100) / 100,
      timeRemaining: Math.round(timeRemaining * 10) / 10,
      tRequired: tRequired,
      unit: task.tUnit || 'days',
      zone: getNltZone(nlt)
    };
  }

  function countWorkingDays(startDate, endDate) {
    let count = 0;
    const cur = new Date(startDate.getTime());
    const isForward = endDate >= startDate;
    const step = isForward ? 1 : -1;

    while (isForward ? cur < endDate : cur > endDate) {
      cur.setDate(cur.getDate() + step);
      const day = cur.getDay();
      if (day !== 0 && day !== 6) { // Skip Sat (6) and Sun (0)
        count += step;
      }
    }
    return count;
  }

  function getNltZone(nlt) {
    const crash = state.settings.crashX;
    const mid = state.settings.midX;
    if (nlt <= crash) {
      return { id: 'CRASH', label: `Crash time (NLT ≤ ${crash})`, color: 'var(--crash-color)', class: 'crash' };
    } else if (nlt <= mid) {
      return { id: 'MID', label: `Mid-term (${crash} < NLT ≤ ${mid})`, color: 'var(--mid-color)', class: 'mid' };
    } else {
      return { id: 'FAR', label: `Far out (${mid} < NLT)`, color: 'var(--far-color)', class: 'far' };
    }
  }

  // Generate consistent distinct colors from owner names
  function getOwnerColor(ownerName) {
    if (!ownerName) return '#2563eb';
    const palette = [
      '#2563eb', '#7c3aed', '#059669', '#d97706', '#0891b2', 
      '#db2777', '#4f46e5', '#ca8a04', '#16a34a', '#9333ea'
    ];
    let hash = 0;
    for (let i = 0; i < ownerName.length; i++) {
      hash = ownerName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return palette[Math.abs(hash) % palette.length];
  }

  // --- SVG MATRIX RENDERING ENGINE ---
  function renderMatrix() {
    const svg = document.getElementById('matrixSvg');
    if (!svg) return;

    // Viewbox Dimensions
    const is169 = state.settings.aspectRatio === '16:9';
    const vbWidth = is169 ? 1600 : 1200;
    const vbHeight = 900;
    svg.setAttribute('viewBox', `0 0 ${vbWidth} ${vbHeight}`);

    // Matrix Coordinate Bounds
    const margin = {
      top: 110,
      right: 70,
      bottom: 150,
      left: 140
    };

    const plotWidth = vbWidth - margin.left - margin.right;
    const plotHeight = vbHeight - margin.top - margin.bottom;

    const xMin = 0;
    const xMax = state.settings.maxX || 6.0;
    const yMin = 0;
    const yMax = 100;

    // Scale mappings
    function scaleX(nlt) {
      const clamped = Math.max(xMin, Math.min(nlt, xMax));
      return margin.left + (clamped / (xMax - xMin)) * plotWidth;
    }

    function scaleY(consequence) {
      const clamped = Math.max(yMin, Math.min(consequence, yMax));
      return (margin.top + plotHeight) - (clamped / (yMax - yMin)) * plotHeight;
    }

    // Grab layer groups
    const layerBackground = document.getElementById('layerBackground');
    const layerZones = document.getElementById('layerZones');
    const layerGrid = document.getElementById('layerGrid');
    const layerThresholds = document.getElementById('layerThresholds');
    const layerAxes = document.getElementById('layerAxes');
    const layerLabels = document.getElementById('layerLabels');
    const layerNodes = document.getElementById('layerNodes');
    const layerAnnotations = document.getElementById('layerAnnotations');

    // Clear all existing dynamic layers
    [layerBackground, layerZones, layerGrid, layerThresholds, layerAxes, layerLabels, layerNodes, layerAnnotations]
      .forEach(layer => { if (layer) layer.innerHTML = ''; });

    const crashX = state.settings.crashX;
    const midX = state.settings.midX;
    const mvpY = state.settings.mvpYPercent;

    const crashPixelX = scaleX(crashX);
    const midPixelX = scaleX(midX);
    const originX = margin.left;
    const originY = margin.top + plotHeight;
    const topY = margin.top;
    const rightX = margin.left + plotWidth;
    const mvpPixelY = scaleY(mvpY);

    // 1. ZONE BACKGROUND SHADING
    if (state.settings.zoneShading) {
      // Crash zone background
      layerZones.innerHTML += `
        <rect x="${originX}" y="${topY}" width="${crashPixelX - originX}" height="${plotHeight}" 
              fill="var(--zone-crash-bg)" />
        <rect x="${crashPixelX}" y="${topY}" width="${midPixelX - crashPixelX}" height="${plotHeight}" 
              fill="var(--zone-mid-bg)" />
        <rect x="${midPixelX}" y="${topY}" width="${rightX - midPixelX}" height="${plotHeight}" 
              fill="var(--zone-far-bg)" />
      `;
    }

    // 2. GRID LINES & TICKS
    if (state.settings.gridLines) {
      let gridSvg = '';
      // Y Grid lines (25%, 50%, 75%)
      [25, 50, 75].forEach(yVal => {
        const yPx = scaleY(yVal);
        gridSvg += `<line x1="${originX}" y1="${yPx}" x2="${rightX}" y2="${yPx}" class="svg-grid-line" />`;
      });
      // X Grid ticks
      for (let x = 1; x <= xMax; x++) {
        const xPx = scaleX(x);
        gridSvg += `<line x1="${xPx}" y1="${topY}" x2="${xPx}" y2="${originY}" class="svg-grid-line" />`;
      }
      layerGrid.innerHTML = gridSvg;
    }

    // 3. STRUCTURAL DIVIDER LINES & MVP THRESHOLD
    let threshSvg = `
      <!-- Crash Divider Line at X=1 -->
      <line x1="${crashPixelX}" y1="${topY}" x2="${crashPixelX}" y2="${originY}" class="svg-divider-line" />
      
      <!-- Mid-Term Divider Line at X=3 -->
      <line x1="${midPixelX}" y1="${topY}" x2="${midPixelX}" y2="${originY}" class="svg-divider-line" />
      
      <!-- Top Boundary Line -->
      <line x1="${originX}" y1="${topY}" x2="${rightX}" y2="${topY}" class="svg-divider-line" />

      <!-- Right Boundary Line -->
      <line x1="${rightX}" y1="${topY}" x2="${rightX}" y2="${originY}" class="svg-divider-line" />

      <!-- MVP Dashed Line -->
      <line x1="${originX - 10}" y1="${mvpPixelY}" x2="${rightX + 40}" y2="${mvpPixelY}" class="svg-mvp-line" />
      <text x="${originX - 18}" y="${mvpPixelY + 6}" class="svg-mvp-label">MVP</text>
    `;
    layerThresholds.innerHTML = threshSvg;

    // 4. AXIS LINES & ARROWS
    let axesSvg = `
      <!-- Y-Axis Line -->
      <line x1="${originX}" y1="${originY + 6}" x2="${originX}" y2="${topY - 30}" class="svg-axis-line" marker-end="url(#arrowY)" />
      
      <!-- X-Axis Line -->
      <line x1="${originX - 6}" y1="${originY}" x2="${rightX + 40}" y2="${originY}" class="svg-axis-line" marker-end="url(#arrowX)" />
      
      <!-- Axis Labels -->
      <text x="${originX - 20}" y="${topY - 4}" class="svg-tick-label" style="font-size: 20px;">High</text>
      <text x="${originX - 20}" y="${originY + 6}" class="svg-tick-label" style="font-size: 20px;">Low</text>
    `;

    // Numerical ticks along X-axis
    for (let x = 1; x <= xMax; x++) {
      const xPx = scaleX(x);
      axesSvg += `
        <line x1="${xPx}" y1="${originY}" x2="${xPx}" y2="${originY + 8}" stroke="var(--matrix-axis)" stroke-width="2.5" />
        <text x="${xPx}" y="${originY + 30}" class="svg-tick-label">${x}</text>
      `;
    }

    // Y-Axis Title (Rotated)
    const yMid = (topY + originY) / 2;
    axesSvg += `
      <g transform="translate(${margin.left - 75}, ${yMid}) rotate(-90)">
        <text class="svg-axis-title" style="font-size: 23px; letter-spacing: -0.01em;">Consequence</text>
        <text y="24" class="svg-axis-subtitle" style="font-size: 15px;">(if we stop work now)</text>
      </g>
    `;

    // X-Axis Title & Formula
    const xCenter = (originX + rightX) / 2;
    axesSvg += `
      <g transform="translate(${xCenter}, ${originY + 68})">
        <text class="svg-axis-title" style="font-size: 23px; letter-spacing: -0.01em;">Normalized Lead Time (NLT)</text>
        <text y="24" class="svg-axis-subtitle" style="font-size: 16px; font-family: var(--font-mono);">(T_due − T_now) / T_required</text>
      </g>
    `;

    // Zone Header Labels (Below X-Axis ticks)
    const crashLabelX = (originX + crashPixelX) / 2;
    const midLabelX = (crashPixelX + midPixelX) / 2;
    const farLabelX = (midPixelX + rightX) / 2;

    axesSvg += `
      <g transform="translate(${crashLabelX}, ${originY + 35})">
        <text class="svg-zone-label" y="0">Crash time</text>
        <text class="svg-zone-sublabel" y="16">(NLT ≤ ${crashX})</text>
      </g>
      <g transform="translate(${midLabelX}, ${originY + 35})">
        <text class="svg-zone-label" y="0">Mid-term</text>
        <text class="svg-zone-sublabel" y="16">(${crashX} &lt; NLT ≤ ${midX})</text>
      </g>
      <g transform="translate(${farLabelX}, ${originY + 35})">
        <text class="svg-zone-label" y="0">Far out</text>
        <text class="svg-zone-sublabel" y="16">(${midX} &lt; NLT)</text>
      </g>
    `;

    layerAxes.innerHTML = axesSvg;

    // 5. RENDER TASK NODES & LABELS
    const filteredTasks = getFilteredTasks();
    let nodesSvg = '';

    // Calculate node positions and handle label collision
    const nodePositions = filteredTasks.map(task => {
      const calc = calculateTaskNLT(task);
      const pxX = scaleX(calc.nlt);
      const pxY = scaleY(task.consequence);
      const color = task.color || getOwnerColor(task.owner);
      const isSelected = state.selectedTaskId === task.id;
      const isBelowMvp = task.consequence < state.settings.mvpYPercent;

      return {
        task,
        calc,
        x: pxX,
        y: pxY,
        color,
        isSelected,
        isBelowMvp
      };
    });

    nodePositions.forEach(item => {
      const { task, calc, x, y, color, isSelected } = item;
      const radius = isSelected ? 12 : 9.5;
      const strokeColor = isSelected ? '#000000' : '#ffffff';
      const strokeWidth = isSelected ? 3 : 2;

      // Render Node Group
      nodesSvg += `
        <g class="svg-task-node ${isSelected ? 'selected' : ''}" 
           data-task-id="${task.id}" 
           transform="translate(${x}, ${y})">
          
          <!-- Outer Halo Ring for interaction target -->
          <circle cx="0" cy="0" r="${radius + 6}" fill="transparent" class="node-hitarea" />

          <!-- Main Node Anchor -->
          <circle cx="0" cy="0" r="${radius}" 
                  fill="${color}" 
                  stroke="${strokeColor}" 
                  stroke-width="${strokeWidth}" 
                  class="node-anchor"
                  filter="url(#nodeShadow)" />

          <!-- Inner pulse for crash items -->
          ${calc.nlt <= crashX ? `<circle cx="0" cy="0" r="${radius + 3}" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.6" stroke-dasharray="2 2" />` : ''}

          <!-- Node Label Text (if enabled) -->
          ${state.settings.showLabels ? `
            <g transform="translate(14, 4)" class="node-label-group">
              <rect x="-3" y="-14" width="${Math.min(task.title.length * 8 + 14, 220)}" height="18" 
                    fill="var(--bg-surface)" rx="4" opacity="0.85" />
              <text x="3" y="0" class="svg-node-label">${escapeHtml(truncate(task.title, 26))}</text>
            </g>
          ` : ''}

        </g>
      `;
    });

    layerNodes.innerHTML = nodesSvg;

    // Attach interactive event listeners to SVG node elements
    attachNodeEventListeners();
  }

  // --- INTERACTION & TOOLTIP ENGINE ---
  function attachNodeEventListeners() {
    const nodes = document.querySelectorAll('.svg-task-node');
    const tooltip = document.getElementById('matrixTooltip');
    const container = document.getElementById('svgMatrixContainer');

    nodes.forEach(node => {
      const taskId = node.getAttribute('data-task-id');
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      // Mouse Enter / Hover
      node.addEventListener('mouseenter', (e) => {
        const calc = calculateTaskNLT(task);
        showTooltip(task, calc, e);
      });

      // Mouse Move
      node.addEventListener('mousemove', (e) => {
        updateTooltipPosition(e);
      });

      // Mouse Leave
      node.addEventListener('mouseleave', () => {
        hideTooltip();
      });

      // Click: Select and open edit modal
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        openTaskModal(task.id);
      });
    });
  }

  function showTooltip(task, calc, e) {
    const tooltip = document.getElementById('matrixTooltip');
    if (!tooltip) return;

    const zoneTag = calc.zone;

    tooltip.innerHTML = `
      <div class="tooltip-title">${escapeHtml(task.title)}</div>
      <div class="tooltip-row">
        <span>Owner:</span>
        <strong>${escapeHtml(task.owner || 'Unassigned')}</strong>
      </div>
      <div class="tooltip-row">
        <span>Due Date:</span>
        <span>${task.tDue} (${calc.timeRemaining} ${calc.unit} left)</span>
      </div>
      <div class="tooltip-row">
        <span>Lead Time (NLT):</span>
        <span class="tooltip-nlt-badge" style="background: ${zoneTag.color}22; color: ${zoneTag.color};">
          ${calc.nlt} (${zoneTag.id})
        </span>
      </div>
      <div class="tooltip-row">
        <span>Consequence Risk:</span>
        <strong>${task.consequence}%</strong>
      </div>
      ${task.notes ? `<div class="tooltip-notes">${escapeHtml(task.notes)}</div>` : ''}
    `;

    tooltip.classList.remove('hidden');
    updateTooltipPosition(e);
  }

  function updateTooltipPosition(e) {
    const tooltip = document.getElementById('matrixTooltip');
    const container = document.getElementById('svgMatrixContainer');
    if (!tooltip || !container) return;

    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let left = mouseX + 16;
    let top = mouseY + 16;

    // Prevent overflow on right
    if (left + 280 > rect.width) {
      left = mouseX - 290;
    }
    // Prevent overflow on bottom
    if (top + 180 > rect.height) {
      top = mouseY - 160;
    }

    tooltip.style.left = `${Math.max(10, left)}px`;
    tooltip.style.top = `${Math.max(10, top)}px`;
  }

  function hideTooltip() {
    const tooltip = document.getElementById('matrixTooltip');
    if (tooltip) tooltip.classList.add('hidden');
  }

  // --- FILTERING LOGIC ---
  function getFilteredTasks() {
    return state.tasks.filter(task => {
      // Search filter
      if (state.filterSearch) {
        const query = state.filterSearch.toLowerCase();
        const matches = (task.title && task.title.toLowerCase().includes(query)) ||
                        (task.owner && task.owner.toLowerCase().includes(query)) ||
                        (task.category && task.category.toLowerCase().includes(query)) ||
                        (task.notes && task.notes.toLowerCase().includes(query));
        if (!matches) return false;
      }

      // Owner filter
      if (state.filterOwner !== 'ALL' && task.owner !== state.filterOwner) {
        return false;
      }

      // Category filter
      if (state.filterCategory !== 'ALL' && task.category !== state.filterCategory) {
        return false;
      }

      // MVP filter
      if (state.settings.hideBelowMvp && task.consequence < state.settings.mvpYPercent) {
        return false;
      }

      return true;
    });
  }

  // --- SIDEBAR UI & TASK LIST RENDER ---
  function renderSidebarTaskList() {
    const container = document.getElementById('taskListContainer');
    const badge = document.getElementById('taskCountBadge');
    if (!container) return;

    const filtered = getFilteredTasks();
    if (badge) badge.textContent = `${filtered.length} of ${state.tasks.length} items`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
          No matching tasks found.<br>
          <button id="btnEmptyAddTask" class="btn btn-primary" style="margin-top: 0.75rem;">+ Create Task</button>
        </div>
      `;
      const btnEmpty = document.getElementById('btnEmptyAddTask');
      if (btnEmpty) btnEmpty.addEventListener('click', () => openTaskModal());
      return;
    }

    let html = '';
    filtered.forEach(task => {
      const calc = calculateTaskNLT(task);
      const isSelected = state.selectedTaskId === task.id;
      const color = task.color || getOwnerColor(task.owner);
      const isBelowMvp = task.consequence < state.settings.mvpYPercent;

      html += `
        <div class="task-list-card ${isSelected ? 'selected' : ''}" data-task-id="${task.id}">
          <div class="task-card-header">
            <span class="task-card-title">${escapeHtml(task.title)}</span>
            <span class="task-color-dot" style="background: ${color};" title="Marker Color"></span>
          </div>
          <div class="task-card-sub">
            <span>${escapeHtml(task.owner || 'Unassigned')} ${task.category ? `• <em>${escapeHtml(task.category)}</em>` : ''}</span>
            <span>Due: ${task.tDue}</span>
          </div>
          <div class="task-card-metrics">
            <span class="metric-tag ${calc.zone.class}">NLT: ${calc.nlt}</span>
            <span class="separator">•</span>
            <span>Consequence: <strong>${task.consequence}%</strong></span>
            ${isBelowMvp ? `<span class="badge" style="margin-left: auto; color: var(--matrix-mvp-label); background: var(--mvp-bg);">MVP Met</span>` : ''}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach click events on task cards
    container.querySelectorAll('.task-list-card').forEach(card => {
      card.addEventListener('click', () => {
        const taskId = card.getAttribute('data-task-id');
        openTaskModal(taskId);
      });
    });
  }

  function updateFilterDropdowns() {
    const ownerSelect = document.getElementById('filterOwner');
    const categorySelect = document.getElementById('filterCategory');
    const ownerDataList = document.getElementById('ownerList');
    const categoryDataList = document.getElementById('categoryList');

    const owners = Array.from(new Set(state.tasks.map(t => t.owner).filter(Boolean))).sort();
    const categories = Array.from(new Set(state.tasks.map(t => t.category).filter(Boolean))).sort();

    if (ownerSelect) {
      const cur = state.filterOwner;
      ownerSelect.innerHTML = `<option value="ALL">All Owners (${owners.length})</option>` +
        owners.map(o => `<option value="${escapeHtml(o)}" ${cur === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('');
    }

    if (categorySelect) {
      const cur = state.filterCategory;
      categorySelect.innerHTML = `<option value="ALL">All Streams (${categories.length})</option>` +
        categories.map(c => `<option value="${escapeHtml(c)}" ${cur === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
    }

    if (ownerDataList) {
      ownerDataList.innerHTML = owners.map(o => `<option value="${escapeHtml(o)}">`).join('');
    }
    if (categoryDataList) {
      categoryDataList.innerHTML = categories.map(c => `<option value="${escapeHtml(c)}">`).join('');
    }
  }

  function updateQuickPillCounts() {
    let crash = 0, mid = 0, far = 0, belowMvp = 0;
    state.tasks.forEach(task => {
      const calc = calculateTaskNLT(task);
      if (calc.nlt <= state.settings.crashX) crash++;
      else if (calc.nlt <= state.settings.midX) mid++;
      else far++;

      if (task.consequence < state.settings.mvpYPercent) belowMvp++;
    });

    document.getElementById('pillCrashCount').textContent = `Crash: ${crash}`;
    document.getElementById('pillMidCount').textContent = `Mid-term: ${mid}`;
    document.getElementById('pillFarCount').textContent = `Far-out: ${far}`;
    document.getElementById('pillMvpCount').textContent = `Below MVP: ${belowMvp}`;
  }

  // --- MODAL & TASK EDITING ---
  function openTaskModal(taskId = null) {
    const modal = document.getElementById('taskModal');
    const modalTitle = document.getElementById('modalTaskTitle');
    const btnDelete = document.getElementById('btnDeleteTask');
    const form = document.getElementById('taskForm');

    state.selectedTaskId = taskId;

    if (taskId) {
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      modalTitle.textContent = 'Edit Project / Task';
      btnDelete.classList.remove('hidden');

      document.getElementById('taskEditId').value = task.id;
      document.getElementById('taskInputTitle').value = task.title || '';
      document.getElementById('taskInputOwner').value = task.owner || '';
      document.getElementById('taskInputCategory').value = task.category || '';
      document.getElementById('taskInputDue').value = task.tDue || getRelativeDate(7);
      document.getElementById('taskInputEffort').value = task.tRequired || 5;
      document.getElementById('taskInputUnit').value = task.tUnit || 'days';
      document.getElementById('taskInputConsequence').value = task.consequence || 50;
      document.getElementById('taskInputNotes').value = task.notes || '';
      document.getElementById('taskInputStatus').value = task.status || 'ACTIVE';
      document.getElementById('taskInputColor').value = task.color || getOwnerColor(task.owner);
    } else {
      modalTitle.textContent = 'Add New Project / Task';
      btnDelete.classList.add('hidden');
      form.reset();

      document.getElementById('taskEditId').value = '';
      document.getElementById('taskInputDue').value = getRelativeDate(14);
      document.getElementById('taskInputEffort').value = 5;
      document.getElementById('taskInputUnit').value = 'days';
      document.getElementById('taskInputConsequence').value = 65;
      document.getElementById('taskInputColor').value = '#2563eb';
      document.getElementById('taskInputStatus').value = 'ACTIVE';
    }

    updateModalNltLivePreview();
    modal.classList.remove('hidden');
    renderMatrix(); // update selection highlight
  }

  function closeTaskModal() {
    const modal = document.getElementById('taskModal');
    modal.classList.add('hidden');
    state.selectedTaskId = null;
    renderMatrix();
    renderSidebarTaskList();
  }

  function saveTaskFromModal() {
    const title = document.getElementById('taskInputTitle').value.trim();
    if (!title) {
      alert('Please enter a Task/Project Title.');
      return;
    }

    const editId = document.getElementById('taskEditId').value;
    const taskData = {
      id: editId || `task_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      title: title,
      owner: document.getElementById('taskInputOwner').value.trim(),
      category: document.getElementById('taskInputCategory').value.trim(),
      tDue: document.getElementById('taskInputDue').value || getRelativeDate(7),
      tRequired: parseFloat(document.getElementById('taskInputEffort').value) || 1,
      tUnit: document.getElementById('taskInputUnit').value || 'days',
      consequence: parseInt(document.getElementById('taskInputConsequence').value, 10) || 50,
      notes: document.getElementById('taskInputNotes').value.trim(),
      status: document.getElementById('taskInputStatus').value || 'ACTIVE',
      color: document.getElementById('taskInputColor').value || '#2563eb'
    };

    if (editId) {
      const idx = state.tasks.findIndex(t => t.id === editId);
      if (idx !== -1) state.tasks[idx] = taskData;
    } else {
      state.tasks.push(taskData);
    }

    persistState();
    closeTaskModal();
    updateUI();
    showToast(editId ? 'Task updated successfully' : 'New task added to matrix');
  }

  function deleteTaskFromModal() {
    const editId = document.getElementById('taskEditId').value;
    if (!editId) return;

    if (confirm('Are you sure you want to remove this task from the matrix?')) {
      state.tasks = state.tasks.filter(t => t.id !== editId);
      persistState();
      closeTaskModal();
      updateUI();
      showToast('Task removed');
    }
  }

  function updateModalNltLivePreview() {
    const due = document.getElementById('taskInputDue').value;
    const effort = parseFloat(document.getElementById('taskInputEffort').value) || 1;
    const unit = document.getElementById('taskInputUnit').value;
    const consequence = parseInt(document.getElementById('taskInputConsequence').value, 10);

    // Update consequence display badge
    const badge = document.getElementById('consequenceScoreDisplay');
    let label = 'Low (MVP met)';
    if (consequence >= 85) label = 'Severe';
    else if (consequence >= 70) label = 'High';
    else if (consequence >= 40) label = 'Moderate';
    else if (consequence >= state.settings.mvpYPercent) label = 'Above MVP';
    badge.textContent = `${consequence}% (${label})`;

    // Compute preview NLT
    const dummyTask = { tDue: due, tRequired: effort, tUnit: unit };
    const calc = calculateTaskNLT(dummyTask);

    document.getElementById('previewNltValue').textContent = calc.nlt;
    const zoneTag = document.getElementById('previewZoneTag');
    zoneTag.textContent = calc.zone.label;
    zoneTag.style.color = calc.zone.color;

    document.getElementById('previewMathExplain').textContent = 
      `(${calc.timeRemaining} ${calc.unit} remaining) ÷ (${calc.tRequired} ${calc.unit} required) = ${calc.nlt}`;
  }

  // --- SETTINGS MODAL & THEMES ---
  function openSettingsModal() {
    syncSettingsInputs();
    document.getElementById('settingsModal').classList.remove('hidden');
  }

  function closeSettingsModal() {
    document.getElementById('settingsModal').classList.add('hidden');
  }

  function syncSettingsInputs() {
    document.getElementById('settingMvpY').value = state.settings.mvpYPercent;
    document.getElementById('settingMvpYVal').textContent = `${state.settings.mvpYPercent}%`;
    document.getElementById('settingCrashX').value = state.settings.crashX;
    document.getElementById('settingMidX').value = state.settings.midX;
    document.getElementById('settingMaxX').value = state.settings.maxX;
    document.getElementById('settingZoneShading').checked = state.settings.zoneShading;
    document.getElementById('settingGridLines').checked = state.settings.gridLines;
    document.getElementById('settingNodeRepulsion').checked = state.settings.labelCollision;
    document.getElementById('toggleHideBelowMvp').checked = state.settings.hideBelowMvp;
    document.getElementById('toggleShowLabels').checked = state.settings.showLabels;
  }

  function saveSettingsFromModal() {
    state.settings.mvpYPercent = parseFloat(document.getElementById('settingMvpY').value) || 20;
    state.settings.crashX = parseFloat(document.getElementById('settingCrashX').value) || 1.0;
    state.settings.midX = parseFloat(document.getElementById('settingMidX').value) || 3.0;
    state.settings.maxX = parseFloat(document.getElementById('settingMaxX').value) || 6.0;
    state.settings.zoneShading = document.getElementById('settingZoneShading').checked;
    state.settings.gridLines = document.getElementById('settingGridLines').checked;
    state.settings.labelCollision = document.getElementById('settingNodeRepulsion').checked;

    persistState();
    closeSettingsModal();
    updateUI();
    showToast('Matrix settings updated');
  }

  function applyTheme(theme) {
    state.settings.theme = theme;
    if (theme === 'dark') {
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark');
    } else {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
    }
    persistState();
    renderMatrix();
  }

  function toggleTheme() {
    const next = state.settings.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(`Switched to ${next} presentation theme`);
  }

  // --- HIGH-RESOLUTION SLIDE EXPORT ENGINE ---
  /**
   * Generates a high-res PNG slide using HTML Canvas
   */
  function exportSlidePNG(scale = 2, copyToClipboard = false) {
    const svgElement = document.getElementById('matrixSvg');
    const slideCanvasEl = document.getElementById('slideCanvas');
    if (!svgElement || !slideCanvasEl) return;

    showToast('Rendering high-resolution slide image...');

    // Extract SVG string
    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);

    // Embed current styling directly so canvas renders standalone
    const isDark = state.settings.theme === 'dark';
    const bgColor = isDark ? '#000000' : '#ffffff';
    const textColor = isDark ? '#ffffff' : '#000000';
    const subtitleColor = isDark ? '#94a3b8' : '#64748b';

    const is169 = state.settings.aspectRatio === '16:9';
    const width = is169 ? 1600 : 1200;
    const height = 900;

    // Create export canvas
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1. Draw Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Slide Header Title & Subtitle directly to Canvas for crisp text
    const title = state.title || 'The Consequence vs. Timeline Matrix';
    const subtitle = state.subtitle || '';
    const dateLabel = `Baseline (T_now): ${state.tNow}`;

    ctx.fillStyle = textColor;
    ctx.font = '800 28px Inter, sans-serif';
    ctx.fillText(title, 140, 52);

    if (subtitle) {
      ctx.fillStyle = subtitleColor;
      ctx.font = '500 15px Inter, sans-serif';
      ctx.fillText(subtitle, 140, 78);
    }

    ctx.fillStyle = subtitleColor;
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(dateLabel, width - 70, 52);
    ctx.textAlign = 'left';

    // 3. Draw SVG Matrix Content
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);

      if (copyToClipboard) {
        canvas.toBlob(blob => {
          if (navigator.clipboard && navigator.clipboard.write) {
            navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
              .then(() => showToast('Slide image copied to clipboard!'))
              .catch(err => {
                console.warn('Clipboard write failed, downloading file instead:', err);
                downloadCanvas(canvas, 'cvt-matrix-slide.png');
              });
          } else {
            downloadCanvas(canvas, 'cvt-matrix-slide.png');
          }
        }, 'image/png');
      } else {
        downloadCanvas(canvas, `cvt-matrix-slide-${state.settings.aspectRatio.replace(':', 'x')}.png`);
        showToast('Slide PNG downloaded successfully!');
      }
    };

    img.src = url;
  }

  function downloadCanvas(canvas, filename) {
    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function exportSlideSVG() {
    const svgElement = document.getElementById('matrixSvg');
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.download = `cvt-matrix-${state.settings.aspectRatio.replace(':', 'x')}.svg`;
    a.href = URL.createObjectURL(blob);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('SVG vector exported');
  }

  // --- LOCAL JSON IMPORT / EXPORT FOR UNITS ---
  function exportProjectJSON() {
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      title: state.title,
      subtitle: state.subtitle,
      tNow: state.tNow,
      settings: state.settings,
      tasks: state.tasks
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const filename = `cvt-matrix-data-${state.tNow}.json`;

    const a = document.createElement('a');
    a.download = filename;
    a.href = URL.createObjectURL(blob);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    showToast('Project data JSON saved successfully');
  }

  function importProjectJSON(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed.tasks && Array.isArray(parsed.tasks)) {
          state.tasks = parsed.tasks;
          if (parsed.title) state.title = parsed.title;
          if (parsed.subtitle) state.subtitle = parsed.subtitle;
          if (parsed.tNow) state.tNow = parsed.tNow;
          if (parsed.settings) state.settings = { ...DEFAULT_SETTINGS, ...parsed.settings };

          persistState();
          syncSettingsInputs();
          applyTheme(state.settings.theme);
          updateUI();
          showToast(`Imported ${parsed.tasks.length} tasks successfully!`);
        } else {
          alert('Invalid JSON file format. Expected a CvT Matrix data export.');
        }
      } catch (err) {
        alert('Could not parse JSON file: ' + err.message);
      }
    };
    reader.readAsText(file);
  }

  // --- EVENT BINDINGS ---
  function bindEventListeners() {
    // Title & Subtitle editing
    const titleInput = document.getElementById('slideMainTitle');
    const subTitleInput = document.getElementById('slideSubTitle');
    const tNowInput = document.getElementById('globalTNowInput');

    titleInput.value = state.title;
    subTitleInput.value = state.subtitle;
    tNowInput.value = state.tNow;

    titleInput.addEventListener('input', (e) => {
      state.title = e.target.value;
      persistState();
    });

    subTitleInput.addEventListener('input', (e) => {
      state.subtitle = e.target.value;
      persistState();
    });

    tNowInput.addEventListener('change', (e) => {
      state.tNow = e.target.value || new Date().toISOString().split('T')[0];
      persistState();
      updateUI();
    });

    // Aspect Ratio Toggles
    const btnAspect169 = document.getElementById('btnAspect169');
    const btnAspect43 = document.getElementById('btnAspect43');
    const slideCanvas = document.getElementById('slideCanvas');

    btnAspect169.addEventListener('click', () => {
      state.settings.aspectRatio = '16:9';
      btnAspect169.classList.add('active');
      btnAspect43.classList.remove('active');
      slideCanvas.classList.remove('aspect-4-3');
      slideCanvas.classList.add('aspect-16-9');
      persistState();
      renderMatrix();
    });

    btnAspect43.addEventListener('click', () => {
      state.settings.aspectRatio = '4:3';
      btnAspect43.classList.add('active');
      btnAspect169.classList.remove('active');
      slideCanvas.classList.remove('aspect-16-9');
      slideCanvas.classList.add('aspect-4-3');
      persistState();
      renderMatrix();
    });

    // Top Action Buttons
    document.getElementById('btnNewTask').addEventListener('click', () => openTaskModal());
    document.getElementById('btnQuickAdd').addEventListener('click', () => openTaskModal());
    document.getElementById('btnThemeToggle').addEventListener('click', toggleTheme);
    document.getElementById('btnSettings').addEventListener('click', openSettingsModal);

    // Export Dropdown
    const btnExportMenu = document.getElementById('btnExportMenu');
    const exportDropdown = document.getElementById('exportDropdown');
    btnExportMenu.addEventListener('click', (e) => {
      e.stopPropagation();
      exportDropdown.classList.toggle('show');
    });

    document.addEventListener('click', () => {
      exportDropdown.classList.remove('show');
    });

    document.getElementById('btnExportPng').addEventListener('click', () => {
      exportDropdown.classList.remove('show');
      exportSlidePNG(2, false);
    });

    document.getElementById('btnCopyClipboard').addEventListener('click', () => {
      exportDropdown.classList.remove('show');
      exportSlidePNG(2, true);
    });

    document.getElementById('btnExportSvg').addEventListener('click', () => {
      exportDropdown.classList.remove('show');
      exportSlideSVG();
    });

    document.getElementById('btnExportJson').addEventListener('click', () => {
      exportDropdown.classList.remove('show');
      exportProjectJSON();
    });

    const jsonFileInput = document.getElementById('jsonFileInput');
    document.getElementById('btnImportJsonTrigger').addEventListener('click', () => {
      exportDropdown.classList.remove('show');
      jsonFileInput.click();
    });

    jsonFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        importProjectJSON(e.target.files[0]);
        e.target.value = ''; // Reset
      }
    });

    // Sidebar Toggles & Filters
    const sidebar = document.getElementById('appSidebar');
    document.getElementById('btnSidebarCollapse').addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });

    document.getElementById('filterSearch').addEventListener('input', (e) => {
      state.filterSearch = e.target.value;
      updateUI();
    });

    document.getElementById('filterOwner').addEventListener('change', (e) => {
      state.filterOwner = e.target.value;
      updateUI();
    });

    document.getElementById('filterCategory').addEventListener('change', (e) => {
      state.filterCategory = e.target.value;
      updateUI();
    });

    document.getElementById('toggleHideBelowMvp').addEventListener('change', (e) => {
      state.settings.hideBelowMvp = e.target.checked;
      persistState();
      updateUI();
    });

    document.getElementById('toggleShowLabels').addEventListener('change', (e) => {
      state.settings.showLabels = e.target.checked;
      persistState();
      renderMatrix();
    });

    // Demo dataset select
    document.getElementById('demoDatasetSelect').addEventListener('change', (e) => {
      const presetKey = e.target.value;
      if (presetKey && DEMO_DATASETS[presetKey]) {
        if (confirm(`Load the "${presetKey}" preset dataset? (This will overwrite current matrix tasks)`)) {
          const ds = DEMO_DATASETS[presetKey];
          state.tasks = [...ds.tasks];
          state.title = ds.title;
          state.subtitle = ds.subtitle;
          titleInput.value = state.title;
          subTitleInput.value = state.subtitle;
          persistState();
          updateUI();
          showToast(`Loaded ${presetKey} dataset`);
        }
      }
      e.target.value = '';
    });

    // Modal Form Events
    document.getElementById('btnModalClose').addEventListener('click', closeTaskModal);
    document.getElementById('btnCancelTask').addEventListener('click', closeTaskModal);
    document.getElementById('btnSaveTask').addEventListener('click', saveTaskFromModal);
    document.getElementById('btnDeleteTask').addEventListener('click', deleteTaskFromModal);

    // Live NLT Calculation triggers in modal
    ['taskInputDue', 'taskInputEffort', 'taskInputUnit', 'taskInputConsequence'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateModalNltLivePreview);
    });

    // Settings Modal Events
    document.getElementById('btnSettingsClose').addEventListener('click', closeSettingsModal);
    document.getElementById('btnSaveSettings').addEventListener('click', saveSettingsFromModal);
    document.getElementById('settingMvpY').addEventListener('input', (e) => {
      document.getElementById('settingMvpYVal').textContent = `${e.target.value}%`;
    });

    document.getElementById('btnResetToDemo').addEventListener('click', () => {
      if (confirm('Reset to default staff operations data?')) {
        state.tasks = [...DEMO_DATASETS.staff_ops.tasks];
        state.title = DEMO_DATASETS.staff_ops.title;
        state.subtitle = DEMO_DATASETS.staff_ops.subtitle;
        titleInput.value = state.title;
        subTitleInput.value = state.subtitle;
        persistState();
        closeSettingsModal();
        updateUI();
        showToast('Reset to default demo data');
      }
    });

    document.getElementById('btnClearAllData').addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all tasks?')) {
        state.tasks = [];
        persistState();
        closeSettingsModal();
        updateUI();
        showToast('All tasks cleared');
      }
    });

    // Fit to Screen button
    document.getElementById('btnFitScreen').addEventListener('click', () => {
      const wrapper = document.getElementById('slideCanvasWrapper');
      wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Canvas fitted to screen');
    });
  }

  // --- REFRESH ALL UI COMPONENTS ---
  function updateUI() {
    renderMatrix();
    renderSidebarTaskList();
    updateFilterDropdowns();
    updateQuickPillCounts();
  }

  // --- UTILITIES ---
  function showToast(msg) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2800);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
  }

  function truncate(str, maxLen) {
    if (!str || str.length <= maxLen) return str;
    return str.substring(0, maxLen - 1) + '…';
  }

})();
