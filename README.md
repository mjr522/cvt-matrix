# The Consequence vs. Timeline (CvT) Matrix Tool

A visual project management web application engineered for executive staff meetings and unit status briefings. It replaces traditional text-heavy "Updates, Issues, and Calendar" lists with a standardized 2D decision matrix normalizing projects by **Normalized Lead Time (NLT)** and **Residual Consequence Risk**.

---

## 🎯 Core Concepts

```
                  Consequence (if we stop work now)
         High ▲
              │  [CRASH]              │  [MID-TERM]            │  [FAR OUT]
              │  Supercritical        │  Active Execution      │  Safe Planning
              │  At/Behind the wire   │  Focus Zone            │  Buffer Zone
              │                       │                        │
       ── MVP ┼ - - - - - - - - - - - ┼ - - - - - - - - - - - -┼ - - - - - - - - - - 
              │  (Requirements Met)   │                        │
          Low ┴───────────────────────┴────────────────────────┴─────────────────────►
              0                       1                        3                     6
                                    Normalized Lead Time (NLT)
```

### 1. X-Axis: Normalized Lead Time (NLT)
$$\text{NLT} = \frac{T_{\text{due}} - T_{\text{now}}}{T_{\text{required}}}$$

- **Crash Time ($\text{NLT} \le 1.0$)**: Items are supercritical. The time remaining is less than or equal to the effort required to finish.
- **Mid-Term ($1.0 < \text{NLT} \le 3.0$)**: Active execution zone. Sufficient runway with disciplined tracking.
- **Far Out ($\text{NLT} > 3.0$)**: Safe planning zone. Substantial buffer available.

### 2. Y-Axis: Consequence (Residual Risk)
- **Continuous Scale**: Low ($0\%$) to High ($100\%$), representing mission or project impact if work were terminated immediately.
- **MVP Reference Line**: Tasks below this line have achieved their core minimum viable requirements and present low residual risk.

---

## 🚀 Key Features

- **Presentation Slide Ready**:
  - High-contrast presentation theme (crisp white background, bold black axes, high-legibility typography) designed specifically for PowerPoint / Keynote slides.
  - Optional Dark Mode toggle.
  - One-click **16:9 Widescreen** and **4:3 Standard** aspect ratio viewports.
  - **High-Res PNG Export (2x/3x Retina)**, **Copy Slide to Clipboard**, and **SVG Vector Export**.
- **Interactive Project Management**:
  - Click any node to open the task details drawer and edit parameters.
  - Rich hover tooltips with calculated NLT breakdown, days remaining, and notes.
  - Live NLT calculation preview with support for Days, Work Days (M-F), Weeks, and Hours.
  - Quick filters for Owners, Workstreams, and Hiding items below the MVP line.
- **100% Local Unit Persistence (No Backend Needed)**:
  - Automatic `localStorage` backup.
  - **Save / Export JSON** and **Import JSON** file system so each flight or unit can maintain independent project files on their own machines.

---

## 🌐 Deploying to GitHub Pages (1-Click)

This tool is built with pure HTML5, CSS, and modern JavaScript with **zero build steps or dependencies**.

To host this repository on GitHub Pages:
1. Push this directory to your GitHub repository (e.g. `main` branch).
2. Go to **Settings** > **Pages** in your GitHub repository.
3. Under **Branch**, select `main` and `/ (root)` folder, then click **Save**.
4. Your matrix web application will be live at:
   ```
   https://<your-username>.github.io/<repository-name>/
   ```

---

## 💻 Running Locally

Simply double-click [`index.html`](file:///index.html) in any modern web browser (Chrome, Edge, Safari, Firefox) or serve via any static file server:

```powershell
# Using Python
python -m http.server 8000

# Using Node
npx serve .
```
Then open `http://localhost:8000`.
