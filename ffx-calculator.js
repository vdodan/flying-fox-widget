/* Flying Fox booking calculator — SINGLE SOURCE OF TRUTH.
 * Put this file in one place (GitHub Pages / jsDelivr) and load it on every page.
 * Each page mounts it with:
 *   <div data-ffx-calculator data-event-type="nunta"></div>   // "" | "botez" | "nunta"
 *   <script src="<url-to-this-file>" defer></script>
 * The script injects its own CSS + markup and reads the event type from the mount.
 * Prices live in the "CONFIGURARE" block further down — edit them here, once. */
(function () {
  var __ffxMount = document.querySelector('[data-ffx-calculator]');
  if (!__ffxMount || __ffxMount.getAttribute('data-ffx-ready')) return;  // need a mount; run once
  __ffxMount.setAttribute('data-ffx-ready', '1');

  // Per-page event type (replaces the old hardcoded FFX_EVENT_TYPE):
  //   ""      -> visitor chooses Botez / Nuntă
  //   "botez" -> Botez only        "nunta" -> Nuntă only
  var __ffxEventType = (__ffxMount.getAttribute('data-event-type') || '').trim().toLowerCase();

  // Inject the stylesheet once per page.
  if (!document.getElementById('ffx-calculator-css')) {
    var __ffxStyle = document.createElement('style');
    __ffxStyle.id = 'ffx-calculator-css';
    __ffxStyle.textContent = `    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :root {
      --brand-green: #394E36;
      --brand-dark: #3C3A39;
      --brand-cream: #F3EEE4;
      --brand-light: #F6F4F4;
      --white: #FFFFFF;
      --error: #C45C5C;
      --available: #C7D0C5;   /* sage — available date background */
      --warning: #F2D3C9;     /* dusty rose — booked private events */
      --discount: #8287A4;    /* nude — discounted */
      --open-event: #1F7387;  /* baby blue — open events */

      --font-xs: 16px;
      --font-sm: 18px;
      --font-base: 20px;
      --font-md: 24px;
      --font-lg: 28px;
      --font-xl: 32px;
      --font-2xl: 40px;
      --font-3xl: 48px;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Show/hide utilities for breakpoint-specific copy variants */
    .show-on-mobile { display: none; }
    @media (max-width: 640px) {
      .show-on-mobile { display: inline; }
      .hide-on-mobile { display: none !important; }
    }

    .ffx-calculator {
      font-family: inherit;
      max-width: 800px;
      margin: 0 auto;
      padding: 48px 40px;
      background: var(--brand-light);
      border-radius: 24px;
      box-shadow: 0 8px 40px rgba(0, 0, 0, 0.08);
    }

    .ffx-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .ffx-header h2 {
      font-family: inherit;
      font-size: var(--font-3xl);
      font-weight: 500;
      color: var(--brand-dark);
      letter-spacing: 2px;
      margin-bottom: 8px;
    }

    .ffx-header p {
      font-size: var(--font-sm);
      color: var(--brand-dark);
      opacity: 0.6;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .ffx-divider {
      width: 60px;
      height: 1px;
      background: var(--brand-green);
      margin: 24px auto;
    }

    .ffx-form-group {
      margin-bottom: 32px;
    }

    .ffx-label {
      display: block;
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--brand-dark);
      opacity: 0.7;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 12px;
    }

    .ffx-label.ffx-label-center {
      text-align: center;
    }

    .ffx-input,
    .ffx-select {
      width: 100%;
      padding: 16px 20px;
      font-family: inherit;
      font-size: var(--font-base);
      color: var(--brand-dark);
      background: var(--white);
      border: 1px solid var(--brand-cream);
      border-radius: 4px;
      transition: all 0.3s ease;
      appearance: none;
      -webkit-appearance: none;
    }

    .ffx-input:focus,
    .ffx-select:focus {
      outline: none;
      border-color: var(--brand-green);
      box-shadow: 0 0 0 3px rgba(57, 78, 54, 0.1);
    }

    .ffx-input::placeholder {
      color: var(--brand-dark);
      opacity: 0.4;
    }

    /* ===== CALENDAR (inline, dual-month) ===== */
    .ffx-calendar {
      background: var(--white);
      border: 1px solid var(--brand-cream);
      border-radius: 12px;
      padding: 24px 92px 16px;
      position: relative;
    }

    .ffx-calendar-months {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
    }

    .ffx-calendar-month-title {
      font-size: var(--font-sm);
      font-weight: 600;
      color: var(--brand-dark);
      text-align: center;
      margin-bottom: 14px;
      letter-spacing: 0.3px;
    }

    .ffx-cal-nav-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--brand-cream);
      border: none;
      border-radius: 50%;
      cursor: pointer;
      transition: background 0.2s ease, opacity 0.2s ease;
      z-index: 2;
    }

    .ffx-cal-nav-btn svg {
      width: 18px;
      height: 18px;
      fill: var(--brand-dark);
      transition: fill 0.2s ease;
    }

    .ffx-cal-nav-btn:hover:not(:disabled) {
      background: var(--brand-green);
    }

    .ffx-cal-nav-btn:hover:not(:disabled) svg {
      fill: var(--white);
    }

    .ffx-cal-nav-btn:disabled {
      opacity: 0.25;
      cursor: not-allowed;
    }

    #ffx-prev-year {
      left: 12px;
    }

    #ffx-prev-month {
      left: 52px;
    }

    #ffx-next-month {
      right: 52px;
    }

    #ffx-next-year {
      right: 12px;
    }

    .ffx-calendar-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      padding-bottom: 8px;
      border-bottom: 1px solid var(--brand-cream);
      margin-bottom: 6px;
    }

    .ffx-calendar-weekday {
      text-align: center;
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--brand-dark);
      opacity: 0.5;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .ffx-calendar-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }

    .ffx-calendar-day {
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-sm);
      color: var(--brand-dark);
      background: none;
      border: none;
      cursor: pointer;
      position: relative;
      padding: 0;
      font-family: inherit;
      transition: color 0.2s ease;
    }

    .ffx-calendar-day::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 82%;
      height: 82%;
      border-radius: 50%;
      background: transparent;
      transform: translate(-50%, -50%);
      transition: background 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
      z-index: 0;
    }

    .ffx-calendar-day > span {
      position: relative;
      z-index: 1;
    }

    /* Available dates get a soft ivory circle so every clickable day reads as
       a chip, not just the status-colored ones. */
    .ffx-calendar-day:not(.disabled):not(.other-month):not(.blocked):not(.discounted):not(.open-event):not(.selected)::before {
      background: var(--available);
    }

    .ffx-calendar-day:hover:not(.disabled):not(.selected):not(.blocked):not(.discounted):not(.open-event)::before {
      filter: brightness(0.96);
    }

    .ffx-calendar-day.other-month {
      color: var(--brand-dark);
      opacity: 0.2;
      cursor: default;
      pointer-events: none;
    }

    .ffx-calendar-day.disabled {
      color: var(--brand-dark);
      opacity: 0.25;
      cursor: not-allowed;
      pointer-events: none;
    }

    /* Today: just bold weight + a small dot below the number. No ring — the
       ring was reading like a selection state. */
    .ffx-calendar-day.today {
      font-weight: 700;
    }

    .ffx-calendar-day.today::after {
      content: '';
      position: absolute;
      bottom: 6px;
      left: 50%;
      transform: translateX(-50%);
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--brand-dark);
      opacity: 0.5;
      z-index: 1;
    }

    .ffx-calendar-day.today.selected::after,
    .ffx-calendar-day.today.blocked::after,
    .ffx-calendar-day.today.discounted::after,
    .ffx-calendar-day.today.open-event::after {
      background: var(--white);
      opacity: 0.9;
    }

    .ffx-calendar-day.weekend:not(.blocked):not(.discounted):not(.selected) {
      color: var(--brand-green);
    }

    .ffx-calendar-day.blocked {
      color: var(--white);
    }

    .ffx-calendar-day.blocked::before {
      background: var(--warning);
    }

    .ffx-calendar-day.blocked:hover::before {
      filter: brightness(0.95);
    }

    .ffx-calendar-day.discounted {
      color: var(--white);
    }

    .ffx-calendar-day.discounted::before {
      background: var(--discount);
    }

    .ffx-calendar-day.discounted:hover::before {
      filter: brightness(0.95);
    }

    .ffx-calendar-day.open-event {
      color: var(--white);
    }

    .ffx-calendar-day.open-event::before {
      background: var(--open-event);
    }

    .ffx-calendar-day.open-event:hover::before {
      filter: brightness(0.95);
    }

    .ffx-calendar-day.selected {
      color: var(--white);
      font-weight: 600;
    }

    .ffx-calendar-day.selected::before {
      background: var(--brand-green);
    }

    .ffx-calendar-day.selected.blocked::before {
      background: var(--warning);
      box-shadow: 0 0 0 2px var(--brand-dark);
    }

    .ffx-calendar-day.selected.discounted::before {
      background: var(--discount);
      box-shadow: 0 0 0 2px var(--brand-dark);
    }

    .ffx-calendar-day.selected.open-event::before {
      background: var(--open-event);
      box-shadow: 0 0 0 2px var(--brand-dark);
    }

    .ffx-calendar-legend {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px 22px;
      padding: 14px 8px 4px;
      margin-top: 18px;
      border-top: 1px solid var(--brand-cream);
      font-size: var(--font-xs);
      color: var(--brand-dark);
    }

    .ffx-calendar-legend span {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .ffx-calendar-legend .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .ffx-calendar-legend .dot.available {
      background: var(--available);
    }

    .ffx-calendar-legend .dot.blocked {
      background: var(--warning);
    }

    .ffx-calendar-legend .dot.discounted {
      background: var(--discount);
    }

    .ffx-calendar-legend .dot.open-event {
      background: var(--open-event);
    }

    /* Mobile: single-month with arrows, swipe + nudge hint, larger tap targets */
    @media (max-width: 640px) {
      /* Tighter outer padding so the calendar can fill the viewport */
      .ffx-calculator {
        padding: 24px 16px;
        border-radius: 16px;
      }

      /* Drop the calendar's own card frame — no nested containers on mobile */
      .ffx-calendar {
        background: transparent;
        border: none;
        border-radius: 0;
        padding: 4px 0 0;
        box-shadow: none;
      }

      .ffx-calendar-months {
        grid-template-columns: 1fr;
        gap: 0;
      }
      .ffx-calendar-month[data-second-month] {
        display: none;
      }

      /* Arrows pair with the month title at the top — thumb-zone friendly */
      .ffx-cal-nav-btn {
        top: 0;
        transform: none;
        width: 36px;
        height: 36px;
      }
      #ffx-prev-year {
        left: 0;
      }
      #ffx-prev-month {
        left: 40px;
      }
      #ffx-next-month {
        right: 40px;
      }
      #ffx-next-year {
        right: 0;
      }

      .ffx-calendar-month-title {
        margin-bottom: 10px;
        line-height: 36px;
      }

      .ffx-calendar-weekdays {
        padding-bottom: 6px;
        margin-bottom: 4px;
      }

      /* Larger touch targets — the cell is the click area */
      .ffx-calendar-days {
        gap: 3px;
      }
      .ffx-calendar-day {
        font-size: var(--font-base);
      }
      .ffx-calendar-day::before {
        width: 86%;
        height: 86%;
      }

      /* Brief swipe nudge on first load to hint the gesture */
      .ffx-calendar-months.ffx-swipe-hint {
        animation: ffx-swipe-nudge 1.3s ease-in-out 1;
      }

      /* Sticky day-badge after pick — keeps context as the visitor scrolls */
      .ffx-calculator.has-date:not(.event-mode) #ffx-day-display {
        position: sticky;
        top: 0;
        z-index: 10;
        background: var(--brand-light);
        padding: 10px 0 6px;
        margin-top: 6px;
      }

      /* Compact legend: keep one row */
      .ffx-calendar-legend {
        gap: 8px 14px;
        flex-wrap: nowrap;
        padding: 12px 0 0;
        font-size: 14px;
      }
      .ffx-calendar-legend span {
        gap: 5px;
        white-space: nowrap;
      }
      .ffx-calendar-legend .dot {
        width: 8px;
        height: 8px;
      }
    }

    @keyframes ffx-swipe-nudge {
      0%, 100% { transform: translateX(0); }
      30%      { transform: translateX(-14px); }
      60%      { transform: translateX(0); }
    }

    /* ===== EVENT CARD (open-event mode) =====
       No frame, no nested boxes. Lives inline within the calculator,
       like a form group — typography + spacing carry the hierarchy. */
    .ffx-event-card {
      display: none;
      margin-top: 32px;
    }

    .ffx-event-card-date {
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--open-event);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 12px;
    }

    .ffx-event-card-title {
      font-family: inherit;
      font-size: var(--font-2xl);
      font-weight: 500;
      color: var(--brand-dark);
      letter-spacing: 1px;
      margin-bottom: 16px;
      line-height: 1.15;
    }

    .ffx-event-card-description {
      font-size: var(--font-base);
      color: var(--brand-dark);
      opacity: 0.75;
      line-height: 1.6;
      margin-bottom: 28px;
    }

    .ffx-event-card-price {
      font-size: var(--font-xl);
      font-weight: 500;
      color: var(--brand-dark);
      letter-spacing: 0.5px;
      margin-bottom: 32px;
    }

    .ffx-event-card-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 14px 28px;
      font-family: inherit;
      font-size: var(--font-xs);
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      text-decoration: none;
      color: var(--white);
      background: var(--brand-green);
      border-radius: 50px;
      transition: background 0.2s ease;
    }

    .ffx-event-card-link:hover {
      background: var(--brand-dark);
    }

    .ffx-event-card-link svg {
      width: 14px;
      height: 14px;
      fill: currentColor;
    }

    /* Toggle: in event-mode hide calc inputs/results; show event card */
    .ffx-calculator.event-mode #ffx-event-type-group,
    .ffx-calculator.event-mode #ffx-menus-group,
    .ffx-calculator.event-mode .ffx-results,
    .ffx-calculator.event-mode #ffx-day-display {
      display: none;
    }

    .ffx-calculator.event-mode .ffx-event-card {
      display: block;
    }

    /* ===== PROGRESSIVE DISCLOSURE =====
       Visitor first sees only the calendar. Subsequent sections appear as
       prerequisites are met:
         pick date  →  reveals event-type picker
         pick type  →  reveals number-of-menus field
         enter menus → reveals results (existing .visible transition) */
    #ffx-event-type-group,
    #ffx-menus-group {
      max-height: 0;
      overflow: hidden;
      opacity: 0;
      margin-bottom: 0;
      transition: max-height 0.4s ease, opacity 0.3s ease, margin-bottom 0.3s ease;
    }

    .ffx-calculator.has-date:not(.event-mode) #ffx-event-type-group {
      max-height: 260px;
      opacity: 1;
      margin-bottom: 32px;
    }

    .ffx-calculator.has-date.has-type:not(.event-mode) #ffx-menus-group {
      max-height: 280px;
      opacity: 1;
      margin-bottom: 32px;
    }

    /* Load-error notice */
    .ffx-load-error {
      margin-bottom: 24px;
    }

    /* Event Type Buttons */
    .ffx-event-types {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .ffx-event-btn {
      padding: 20px 28px;
      font-family: inherit;
      font-size: var(--font-md);
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: var(--brand-green);
      background: transparent;
      border: 2px solid var(--brand-green);
      border-radius: 50px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .ffx-event-btn:hover {
      background: rgba(57, 78, 54, 0.08);
    }

    .ffx-event-btn.active {
      background: var(--brand-green);
      color: var(--white);
      border-color: var(--brand-green);
    }

    /* Day Badge & Notices */
    .ffx-day-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 18px;
      background: var(--brand-cream);
      border-radius: 4px;
      font-size: var(--font-sm);
      color: var(--brand-dark);
      margin-top: 14px;
    }

    .ffx-day-badge svg {
      width: 18px;
      height: 18px;
      fill: var(--brand-green);
    }

    .ffx-day-badge strong {
      color: var(--brand-dark);
      font-weight: 600;
    }

    .ffx-day-badge.discount-badge {
      background: rgba(46, 125, 111, 0.1);
    }

    .ffx-day-badge.discount-badge svg {
      fill: var(--discount);
    }

    .ffx-day-badge.discount-badge strong {
      color: var(--discount);
    }

    .ffx-notice {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 18px;
      background: rgba(196, 92, 92, 0.08);
      border-left: 3px solid var(--error);
      border-radius: 0 4px 4px 0;
      margin-top: 14px;
    }

    .ffx-notice svg {
      width: 20px;
      height: 20px;
      fill: var(--error);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .ffx-notice p {
      font-size: var(--font-sm);
      color: var(--brand-dark);
      line-height: 1.5;
    }

    .ffx-notice strong {
      color: var(--error);
    }

    .ffx-notice.warning {
      background: rgba(212, 164, 76, 0.1);
      border-left-color: var(--warning);
    }

    .ffx-notice.warning svg {
      fill: var(--warning);
    }

    .ffx-notice.warning strong {
      color: var(--warning);
    }

    /* ===== RESULTS SECTION ===== */
    .ffx-results {
      margin-top: 0;
      padding-top: 0;
      border-top: 1px solid transparent;
      max-height: 0;
      overflow: hidden;
      opacity: 0;
      transition: max-height 0.5s ease, opacity 0.4s ease, margin-top 0.4s ease, padding-top 0.4s ease, border-color 0.4s ease;
    }

    .ffx-results.visible {
      margin-top: 40px;
      padding-top: 32px;
      max-height: 8000px;
      opacity: 1;
      border-top-color: var(--brand-cream);
    }

    .ffx-results-summary {
      text-align: center;
      margin-bottom: 24px;
      font-size: var(--font-sm);
      color: var(--brand-dark);
      opacity: 0.7;
    }

    /* ===== HERO CARDS ===== */
    .ffx-hero-cards {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
    }

    .ffx-hero-card {
      padding: 28px 24px;
      border-radius: 12px;
      text-align: center;
    }

    .ffx-hero-card.deposit {
      background: var(--brand-green);
      color: var(--white);
    }

    .ffx-hero-card.remainder {
      background: var(--white);
      border: 1px solid var(--brand-cream);
      color: var(--brand-dark);
    }

    .ffx-hero-card-phase {
      font-size: var(--font-xs);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 4px;
    }

    .ffx-hero-card.deposit .ffx-hero-card-phase {
      opacity: 0.7;
    }

    .ffx-hero-card.remainder .ffx-hero-card-phase {
      opacity: 0.5;
    }

    .ffx-hero-card-subtitle {
      font-size: var(--font-xs);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-bottom: 16px;
    }

    .ffx-hero-card.deposit .ffx-hero-card-subtitle {
      opacity: 0.9;
    }

    .ffx-hero-card.remainder .ffx-hero-card-subtitle {
      opacity: 0.6;
    }

    .ffx-hero-card-amount {
      font-size: var(--font-2xl);
      font-weight: 600;
      letter-spacing: 1px;
      line-height: 1.1;
    }

    .ffx-hero-card-amount-detail {
      font-size: var(--font-xs);
      margin-top: 6px;
    }

    .ffx-hero-card.deposit .ffx-hero-card-amount-detail {
      opacity: 0.6;
    }

    .ffx-hero-card.remainder .ffx-hero-card-amount-detail {
      opacity: 0.45;
    }

    .ffx-hero-card-per-menu {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid rgba(0, 0, 0, 0.08);
    }

    .ffx-hero-card.remainder .ffx-hero-card-per-menu {
      border-top-color: var(--brand-cream);
    }

    .ffx-hero-card-per-menu-amount {
      font-size: var(--font-lg);
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    .ffx-hero-card-per-menu-label {
      font-size: var(--font-xs);
      margin-top: 2px;
    }

    .ffx-hero-card.remainder .ffx-hero-card-per-menu-label {
      opacity: 0.45;
    }

    /* ===== COLLAPSIBLE DETAIL BREAKDOWN ===== */
    .ffx-details-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 14px;
      font-family: inherit;
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--brand-dark);
      opacity: 0.6;
      background: none;
      border: 1px solid var(--brand-cream);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .ffx-details-toggle:hover {
      opacity: 1;
      background: var(--white);
    }

    .ffx-details-toggle svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
      transition: transform 0.3s ease;
    }

    .ffx-details-toggle.open svg {
      transform: rotate(180deg);
    }

    .ffx-details-content {
      max-height: 0;
      overflow: hidden;
      opacity: 0;
      transition: max-height 0.4s ease, opacity 0.3s ease, margin-top 0.3s ease;
      margin-top: 0;
    }

    .ffx-details-content.open {
      max-height: 3000px;
      opacity: 1;
      margin-top: 16px;
    }

    .ffx-breakdown {
      background: var(--white);
      border: 1px solid var(--brand-cream);
      border-radius: 12px;
      overflow: hidden;
    }

    .ffx-breakdown-row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 16px;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--brand-cream);
    }

    .ffx-breakdown-row:last-child {
      border-bottom: none;
    }

    .ffx-breakdown-row.ffx-breakdown-total {
      background: rgba(57, 78, 54, 0.05);
      border-top: 2px solid var(--brand-cream);
    }

    .ffx-breakdown-row.ffx-breakdown-total .ffx-breakdown-value span,
    .ffx-breakdown-row.ffx-breakdown-total .ffx-breakdown-value strong {
      font-size: var(--font-lg);
    }

    .ffx-breakdown-row.ffx-breakdown-highlight {
      background: var(--brand-green);
    }

    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-title,
    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-desc,
    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value,
    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value span,
    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value strong,
    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value small {
      color: var(--white);
    }

    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-desc {
      opacity: 0.7;
    }

    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value small {
      opacity: 0.7;
    }

    .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value strong {
      font-size: var(--font-lg);
    }

    .ffx-breakdown-row.ffx-breakdown-discount {
      background: rgba(46, 125, 111, 0.06);
    }

    .ffx-breakdown-row.ffx-breakdown-discount .ffx-breakdown-label-title {
      color: var(--discount);
      font-weight: 600;
    }

    .ffx-breakdown-row.ffx-breakdown-discount .ffx-breakdown-value span {
      color: var(--discount);
      font-weight: 600;
    }

    .ffx-breakdown-label {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .ffx-breakdown-label-title {
      font-size: var(--font-base);
      color: var(--brand-dark);
    }

    .ffx-breakdown-label-desc {
      font-size: var(--font-xs);
      color: var(--brand-dark);
      opacity: 0.5;
    }

    .ffx-breakdown-prices {
      display: grid;
      grid-template-columns: 110px 110px;
      gap: 16px;
    }

    .ffx-breakdown-value {
      font-size: var(--font-base);
      font-weight: 500;
      color: var(--brand-dark);
      text-align: right;
    }

    .ffx-breakdown-value small {
      display: block;
      font-size: var(--font-xs);
      font-weight: 400;
      color: var(--brand-dark);
      opacity: 0.5;
      margin-top: 2px;
    }

    /* ===== BLOCKED WARNING ===== */
    .ffx-blocked-warning {
      margin-top: 20px;
      margin-bottom: 20px;
      padding: 18px 24px;
      background: rgba(212, 164, 76, 0.12);
      border: 2px solid var(--warning);
      border-radius: 4px;
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .ffx-blocked-warning svg {
      width: 24px;
      height: 24px;
      fill: var(--warning);
      flex-shrink: 0;
    }

    .ffx-blocked-warning p {
      font-size: var(--font-sm);
      color: var(--brand-dark);
      line-height: 1.5;
    }

    .ffx-blocked-warning strong {
      color: var(--warning);
    }

    /* ===== ACTIONS ===== */
    .ffx-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 28px;
      justify-content: center;
    }

    .ffx-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      font-family: inherit;
      font-size: var(--font-xs);
      font-weight: 500;
      letter-spacing: 0.3px;
      text-decoration: none;
      border-radius: 50px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .ffx-action-btn svg {
      width: 15px;
      height: 15px;
    }

    .ffx-action-btn.primary {
      background: var(--brand-green);
      color: var(--white);
      border: 1px solid var(--brand-green);
    }

    .ffx-action-btn.primary:hover {
      background: var(--brand-dark);
      border-color: var(--brand-dark);
    }

    .ffx-action-btn.primary svg {
      fill: var(--white);
    }

    .ffx-action-btn.secondary {
      background: transparent;
      color: var(--brand-green);
      border: 1px solid var(--brand-green);
    }

    .ffx-action-btn.secondary:hover {
      background: rgba(57, 78, 54, 0.08);
    }

    .ffx-action-btn.secondary svg {
      fill: var(--brand-green);
    }

    /* ===== NOTES & TRANSPARENCY ===== */
    .ffx-notes {
      margin-top: 28px;
      padding: 24px;
      background: var(--brand-cream);
      border-radius: 4px;
    }

    .ffx-notes-title {
      font-size: var(--font-xs);
      font-weight: 600;
      color: var(--brand-dark);
      opacity: 0.7;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 14px;
    }

    .ffx-notes ul {
      list-style: none;
    }

    .ffx-notes li {
      font-size: var(--font-sm);
      color: var(--brand-dark);
      line-height: 1.7;
      padding-left: 18px;
      position: relative;
      margin-bottom: 8px;
    }

    .ffx-notes li:before {
      content: '';
      position: absolute;
      left: 0;
      top: 9px;
      width: 5px;
      height: 5px;
      background: var(--brand-green);
      border-radius: 50%;
    }

    .ffx-transparency {
      margin-top: 24px;
      padding: 24px;
      background: var(--white);
      border-left: 3px solid var(--brand-green);
      border-radius: 0 4px 4px 0;
    }

    .ffx-transparency p {
      font-size: var(--font-sm);
      color: var(--brand-dark);
      line-height: 1.7;
      margin-bottom: 12px;
    }

    .ffx-transparency p:last-child {
      margin-bottom: 0;
      font-style: italic;
      opacity: 0.8;
    }

    .ffx-transparency strong {
      color: var(--brand-green);
    }

    /* ===== MOBILE ===== */
    @media (max-width: 699px) {
      .ffx-calculator {
        padding: 32px 24px;
      }

      .ffx-header h2 {
        font-size: var(--font-2xl);
      }

      .ffx-event-types {
        grid-template-columns: 1fr;
      }

      .ffx-hero-cards {
        grid-template-columns: 1fr;
      }

      .ffx-hero-card-amount {
        font-size: var(--font-xl);
      }

      .ffx-hero-card-per-menu-amount {
        font-size: var(--font-md);
      }

      /* Mobile breakdown layout */
      .ffx-breakdown-row {
        display: grid !important;
        grid-template-columns: 34% 66% !important;
        grid-template-rows: auto auto !important;
        gap: 8px 12px !important;
        padding: 16px 18px;
        align-items: start !important;
      }

      .ffx-breakdown-label {
        display: contents !important;
      }

      .ffx-breakdown-label-title {
        grid-column: 1 !important;
        grid-row: 1 !important;
        font-size: var(--font-sm);
        text-align: left !important;
        display: block !important;
        align-self: start !important;
      }

      .ffx-breakdown-label-desc {
        grid-column: 1 / -1 !important;
        grid-row: 2 !important;
        font-size: var(--font-xs);
        text-align: center !important;
        display: block !important;
        padding-top: 8px;
        border-top: 1px solid var(--brand-cream);
        margin-top: 4px;
      }

      .ffx-breakdown-label-desc:empty {
        display: none !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
      }

      .ffx-breakdown-prices {
        grid-column: 2 !important;
        grid-row: 1 !important;
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 12px;
        width: 100% !important;
        margin-left: 0 !important;
        align-self: start !important;
      }

      .ffx-breakdown-value {
        text-align: right !important;
      }

      .ffx-breakdown-value span,
      .ffx-breakdown-value strong {
        font-size: var(--font-sm);
        text-align: right !important;
        display: block !important;
      }

      .ffx-breakdown-value small {
        font-size: var(--font-xs);
        text-align: right !important;
        display: block !important;
      }

      .ffx-breakdown-row.ffx-breakdown-total .ffx-breakdown-value span,
      .ffx-breakdown-row.ffx-breakdown-total .ffx-breakdown-value strong {
        font-size: var(--font-md);
      }

      .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-desc {
        border-top-color: rgba(255, 255, 255, 0.3);
      }

      .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-title,
      .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-label-desc {
        color: var(--white);
      }

      .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value span,
      .ffx-breakdown-row.ffx-breakdown-highlight .ffx-breakdown-value strong {
        font-size: var(--font-md);
      }

      .ffx-breakdown-row.ffx-breakdown-discount .ffx-breakdown-label-desc {
        border-top-color: rgba(46, 125, 111, 0.15);
      }

      .ffx-calendar {
        max-width: 100%;
      }

      .ffx-actions {
        flex-direction: column;
      }

      .ffx-action-btn {
        justify-content: center;
      }
    }`;
    document.head.appendChild(__ffxStyle);
  }

  // Render the calculator markup into the mount.
  __ffxMount.innerHTML = `  <div class="ffx-calculator">
    <div class="ffx-form-group">
      <label class="ffx-label ffx-label-center">
        <span class="hide-on-mobile">Alege o dată pentru a afla mai multe informații</span>
        <span class="show-on-mobile">Alege o dată</span>
      </label>
      <div class="ffx-calendar" id="ffx-calendar">
        <button type="button" class="ffx-cal-nav-btn" id="ffx-prev-year" aria-label="Anul anterior" title="Anul anterior" disabled>
          <svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" transform="translate(3 0)"/><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" transform="translate(-3 0)"/></svg>
        </button>
        <button type="button" class="ffx-cal-nav-btn" id="ffx-prev-month" aria-label="Luna anterioară" title="Luna anterioară" disabled>
          <svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
        </button>
        <button type="button" class="ffx-cal-nav-btn" id="ffx-next-month" aria-label="Luna următoare" title="Luna următoare">
          <svg viewBox="0 0 24 24"><path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>
        </button>
        <button type="button" class="ffx-cal-nav-btn" id="ffx-next-year" aria-label="Anul următor" title="Anul următor">
          <svg viewBox="0 0 24 24"><path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" transform="translate(-3 0)"/><path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" transform="translate(3 0)"/></svg>
        </button>
        <div class="ffx-calendar-months" id="ffx-calendar-months">
          <div class="ffx-calendar-month">
            <div class="ffx-calendar-month-title" id="ffx-calendar-title-1"></div>
            <div class="ffx-calendar-weekdays">
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Lu</span><span class="show-on-mobile">L</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Ma</span><span class="show-on-mobile">M</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Mi</span><span class="show-on-mobile">M</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Jo</span><span class="show-on-mobile">J</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Vi</span><span class="show-on-mobile">V</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Sâ</span><span class="show-on-mobile">S</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Du</span><span class="show-on-mobile">D</span></span>
            </div>
            <div class="ffx-calendar-days" id="ffx-calendar-days-1"></div>
          </div>
          <div class="ffx-calendar-month" data-second-month>
            <div class="ffx-calendar-month-title" id="ffx-calendar-title-2"></div>
            <div class="ffx-calendar-weekdays">
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Lu</span><span class="show-on-mobile">L</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Ma</span><span class="show-on-mobile">M</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Mi</span><span class="show-on-mobile">M</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Jo</span><span class="show-on-mobile">J</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Vi</span><span class="show-on-mobile">V</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Sâ</span><span class="show-on-mobile">S</span></span>
              <span class="ffx-calendar-weekday"><span class="hide-on-mobile">Du</span><span class="show-on-mobile">D</span></span>
            </div>
            <div class="ffx-calendar-days" id="ffx-calendar-days-2"></div>
          </div>
        </div>
        <div class="ffx-calendar-legend">
          <span class="hide-on-mobile"><span class="dot available"></span> Disponibil</span>
          <span><span class="dot blocked"></span> Rezervat</span>
          <span><span class="dot discounted"></span> Reducere</span>
          <span><span class="dot open-event"></span> <span class="hide-on-mobile">Eveniment deschis</span><span class="show-on-mobile">Eveniment</span></span>
        </div>
      </div>
      <div id="ffx-load-error" class="ffx-load-error"></div>
    </div>

    <div id="ffx-day-display"></div>

    <div class="ffx-form-group" id="ffx-event-type-group">
      <label class="ffx-label">Tip eveniment</label>
      <div class="ffx-event-types">
        <button type="button" class="ffx-event-btn" data-type="botez">Botez</button>
        <button type="button" class="ffx-event-btn" data-type="nunta">Nuntă</button>
      </div>
    </div>

    <div class="ffx-form-group" id="ffx-menus-group">
      <label class="ffx-label">Număr de meniuri</label>
      <input type="number" class="ffx-input" id="ffx-menus" min="0" step="0.5" placeholder="ex: 50 sau 63.5">
      <div id="ffx-menu-notice"></div>
    </div>

    <!-- ===== EVENT CARD (shown for open-event dates) ===== -->
    <div class="ffx-event-card" id="ffx-event-card">
      <div class="ffx-event-card-date" id="ffx-event-card-date"></div>
      <h3 class="ffx-event-card-title" id="ffx-event-card-title"></h3>
      <p class="ffx-event-card-description" id="ffx-event-card-description"></p>
      <div class="ffx-event-card-price" id="ffx-event-card-price"></div>
      <a class="ffx-event-card-link" id="ffx-event-card-link" target="_blank" rel="noopener">
        <span>Vezi detalii &amp; rezervă</span>
        <svg viewBox="0 0 24 24"><path d="M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7z"/></svg>
      </a>
    </div>

    <!-- ===== RESULTS ===== -->
    <div class="ffx-results" id="ffx-results">

      <div id="ffx-blocked-notice"></div>

      <!-- Summary line -->
      <p class="ffx-results-summary" id="ffx-event-summary"></p>

      <!-- HERO CARDS: Before & After -->
      <div class="ffx-hero-cards">
        <div class="ffx-hero-card deposit">
          <div class="ffx-hero-card-phase">Înainte de eveniment</div>
          <div class="ffx-hero-card-subtitle">AVANS</div>
          <div class="ffx-hero-card-amount" id="ffx-hero-deposit-net">€ 1.500 + TVA</div>
          <div class="ffx-hero-card-amount-detail" id="ffx-hero-deposit-gross">€ 1.815 cu TVA inclus</div>
        </div>
        <div class="ffx-hero-card remainder">
          <div class="ffx-hero-card-phase">După eveniment</div>
          <div class="ffx-hero-card-subtitle">REST DE PLATĂ</div>
          <div class="ffx-hero-card-amount" id="ffx-hero-remaining-net">—</div>
          <div class="ffx-hero-card-amount-detail" id="ffx-hero-remaining-gross">—</div>
          <div class="ffx-hero-card-per-menu">
            <div class="ffx-hero-card-per-menu-amount" id="ffx-hero-per-menu">—</div>
            <div class="ffx-hero-card-per-menu-label">preț per meniu (fără TVA)</div>
          </div>
        </div>
      </div>

      <!-- COLLAPSIBLE DETAIL BREAKDOWN -->
      <button type="button" class="ffx-details-toggle" id="ffx-details-toggle">
        <span>Vezi detalii preț</span>
        <svg viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>
      </button>

      <div class="ffx-details-content" id="ffx-details-content">
        <div class="ffx-breakdown">
          <div class="ffx-breakdown-row">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title">Preț locație & servicii</span>
              <span class="ffx-breakdown-label-desc">(inclusiv flori & decorațiuni) · <span id="ffx-location-calc"></span></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <span id="ffx-location-price-net">—</span>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <span id="ffx-location-price">—</span>
                <small>(TVA 21% inclus)</small>
              </span>
            </div>
          </div>
          <div class="ffx-breakdown-row">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title">Preț mâncare</span>
              <span class="ffx-breakdown-label-desc" id="ffx-food-calc"></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <span id="ffx-food-price-net">—</span>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <span id="ffx-food-price">—</span>
                <small>(TVA 11% inclus)</small>
              </span>
            </div>
          </div>
          <div class="ffx-breakdown-row">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title">Preț bar</span>
              <span class="ffx-breakdown-label-desc" id="ffx-bar-calc"></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <span id="ffx-bar-price-net">—</span>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <span id="ffx-bar-price">—</span>
                <small>(TVA 21% inclus)</small>
              </span>
            </div>
          </div>
          <!-- DISCOUNT ROW (hidden by default) -->
          <div class="ffx-breakdown-row ffx-breakdown-discount" id="ffx-discount-row" style="display: none;">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title">Reducere specială</span>
              <span class="ffx-breakdown-label-desc" id="ffx-discount-desc"></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <span id="ffx-discount-net">—</span>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <span id="ffx-discount-gross">—</span>
                <small>(TVA inclus)</small>
              </span>
            </div>
          </div>
          <div class="ffx-breakdown-row ffx-breakdown-total">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title"><strong>Preț total eveniment</strong></span>
              <span class="ffx-breakdown-label-desc"></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <strong id="ffx-total-net">—</strong>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <strong id="ffx-total-gross">—</strong>
                <small>(TVA inclus)</small>
              </span>
            </div>
          </div>
          <div class="ffx-breakdown-row ffx-breakdown-highlight">
            <div class="ffx-breakdown-label">
              <span class="ffx-breakdown-label-title"><strong>Preț pe meniu</strong></span>
              <span class="ffx-breakdown-label-desc" id="ffx-menu-calc"></span>
            </div>
            <div class="ffx-breakdown-prices">
              <span class="ffx-breakdown-value">
                <strong id="ffx-per-menu-net">—</strong>
                <small>(fara TVA)</small>
              </span>
              <span class="ffx-breakdown-value">
                <strong id="ffx-per-menu">—</strong>
                <small>(TVA inclus)</small>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ACTIONS -->
      <div class="ffx-actions">
        <button type="button" class="ffx-action-btn primary" id="ffx-print">
          <svg viewBox="0 0 24 24"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
          Printează / Descarcă PDF
        </button>
        <a href="#" class="ffx-action-btn secondary" id="ffx-whatsapp" target="_blank">
          <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          WhatsApp
        </a>
        <a href="#" class="ffx-action-btn secondary" id="ffx-email-ffx">
          <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
          Contactează Flying Fox
        </a>
      </div>

      <div class="ffx-notes">
        <div class="ffx-notes-title">Informații importante</div>
        <ul>
          <li>Adulți: Meniu întreg | Copii 4-14 ani: 50% din meniu | Sub 4 ani: gratuit</li>
          <li id="ffx-deposit-note">Avansul se achită la rezervare</li>
          <li>Restul sumei se achită în câteva zile după eveniment</li>
        </ul>
      </div>

      <div class="ffx-transparency">
        <p><strong>Fără costuri ascunse.</strong> În cazul în care e tare frig afară, decidem împreună cu voi dacă să folosim încălzitoare cu gaz, la prețul de 125 RON (TVA inclus) de bucată. Dar asta e tot.</p>
        <p>Iubim transparența și corectitudinea, așa că păstrăm surprizele pentru experiențe, nu pentru calcule.</p>
      </div>
    </div>
  </div>
`;

  // ──────────────────────────────────────────────────────────────────────
  // Widget logic — verbatim from the working /calendar build, with the one
  // event-type line wired to the mount above.
  // ──────────────────────────────────────────────────────────────────────
      // ════════════════════════════════════════════════════════════════════
      // ★ CONFIGURARE — MODIFICĂ AICI VALORILE ★
      // ════════════════════════════════════════════════════════════════════
      // Toate prețurile, cotele TVA și avansul de mai jos pot fi modificate
      // direct, fără să te atingi de restul codului. Schimbă doar numerele
      // (după ":") și salvează fișierul.
      //
      //   location  = preț locație & servicii (flori, decorațiuni) — EUR / zi
      //   food      = preț mâncare per meniu — EUR
      //   bar       = preț bar per meniu     — EUR
      //   minMenus  = numărul minim de meniuri pentru ziua respectivă
      // ════════════════════════════════════════════════════════════════════

      // Tipul de eveniment afișat:
      //   ''       → vizitatorul alege între Botez și Nuntă
      //   'botez'  → afișează doar Botez (ascunde butonul Nuntă)
      //   'nunta'  → afișează doar Nuntă (ascunde butonul Botez)
      const FFX_EVENT_TYPE = __ffxEventType;

      // ─── Prețuri BOTEZ (EUR, fără TVA) ──────────────────────────────────
      const PRICING_BOTEZ = {
        'luni-joi':         { location: 1700, food: 38, bar: 30, minMenus: 0  },
        'vineri':           { location: 2300, food: 38, bar: 30, minMenus: 35 },
        'sambata-duminica': { location: 2700, food: 50, bar: 36, minMenus: 50 }
      };

      // ─── Prețuri NUNTĂ (EUR, fără TVA) ──────────────────────────────────
      const PRICING_NUNTA = {
        'luni-joi':         { location: 1800, food: 38, bar: 30, minMenus: 0  },
        'vineri':           { location: 2300, food: 38, bar: 30, minMenus: 35 },
        'sambata-duminica': { location: 3000, food: 50, bar: 40, minMenus: 50 }
      };

      // ─── Cote TVA (fracții: 0.21 = 21%) ─────────────────────────────────
      const VAT = {
        location: 0.21,   // locație & servicii — 21%
        food:     0.11,   // mâncare — 11%
        bar:      0.21    // bar — 21%
      };

      // ─── Avans rezervare (EUR, fără TVA) ────────────────────────────────
      // Se afișează cu TVA-ul de locație (21%) inclus.
      const DEPOSIT_EUR = 1500;

      // ════════════════════════════════════════════════════════════════════
      // ★ SFÂRȘIT CONFIGURARE — nu modifica nimic sub această linie ★
      // ════════════════════════════════════════════════════════════════════

      const pricing = { botez: PRICING_BOTEZ, nunta: PRICING_NUNTA };

      const monthNames = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
                          'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];
      const dayNames = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
      const eventTypeNames = { botez: 'Botez', nunta: 'Nuntă' };

      // ========================================
      // GOOGLE SHEETS INTEGRATION
      // ========================================
      const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQnPfhZpb0u_OtHceNgzIG4sEW23qycsL8nzl-Eo3rnIe8huwHcSCdzWMNHPCthbg/pub?gid=836561485&single=true&output=csv';

      let blockedDates = new Set();
      let discountedDates = {};
      let openEventDates = {};

      // State
      let selectedDate = null;
      let selectedType = null;
      let menus = 0;
      let currentMonth; // set below, once the season window is known
      let isDateBlocked = false;
      let currentDiscount = 0;
      let calculatedValues = {};

      // DOM Elements
      const calendarTitle1 = document.getElementById('ffx-calendar-title-1');
      const calendarTitle2 = document.getElementById('ffx-calendar-title-2');
      const calendarDays1 = document.getElementById('ffx-calendar-days-1');
      const calendarDays2 = document.getElementById('ffx-calendar-days-2');
      const calendarMonths = document.getElementById('ffx-calendar-months');
      const prevMonthBtn = document.getElementById('ffx-prev-month');
      const nextMonthBtn = document.getElementById('ffx-next-month');
      const prevYearBtn = document.getElementById('ffx-prev-year');
      const nextYearBtn = document.getElementById('ffx-next-year');
      const dayDisplay = document.getElementById('ffx-day-display');
      const eventBtns = document.querySelectorAll('.ffx-event-btn');
      const menusInput = document.getElementById('ffx-menus');
      const menuNotice = document.getElementById('ffx-menu-notice');
      const resultsSection = document.getElementById('ffx-results');
      const blockedNotice = document.getElementById('ffx-blocked-notice');
      const eventSummary = document.getElementById('ffx-event-summary');

      const locationCalcEl = document.getElementById('ffx-location-calc');
      const locationPriceNetEl = document.getElementById('ffx-location-price-net');
      const locationPriceEl = document.getElementById('ffx-location-price');
      const foodCalcEl = document.getElementById('ffx-food-calc');
      const foodPriceNetEl = document.getElementById('ffx-food-price-net');
      const foodPriceEl = document.getElementById('ffx-food-price');
      const barCalcEl = document.getElementById('ffx-bar-calc');
      const barPriceNetEl = document.getElementById('ffx-bar-price-net');
      const barPriceEl = document.getElementById('ffx-bar-price');
      const discountRow = document.getElementById('ffx-discount-row');
      const discountDescEl = document.getElementById('ffx-discount-desc');
      const discountNetEl = document.getElementById('ffx-discount-net');
      const discountGrossEl = document.getElementById('ffx-discount-gross');
      const totalNetEl = document.getElementById('ffx-total-net');
      const totalGrossEl = document.getElementById('ffx-total-gross');
      const menuCalcEl = document.getElementById('ffx-menu-calc');
      const perMenuNetEl = document.getElementById('ffx-per-menu-net');
      const perMenuEl = document.getElementById('ffx-per-menu');

      const heroDepositNetEl = document.getElementById('ffx-hero-deposit-net');
      const heroDepositGrossEl = document.getElementById('ffx-hero-deposit-gross');
      const heroRemainingNetEl = document.getElementById('ffx-hero-remaining-net');
      const heroRemainingGrossEl = document.getElementById('ffx-hero-remaining-gross');
      const heroPerMenuEl = document.getElementById('ffx-hero-per-menu');
      const detailsToggle = document.getElementById('ffx-details-toggle');
      const detailsContent = document.getElementById('ffx-details-content');

      const printBtn = document.getElementById('ffx-print');
      const whatsappBtn = document.getElementById('ffx-whatsapp');
      const emailFfxBtn = document.getElementById('ffx-email-ffx');

      const calculatorRoot = document.querySelector('.ffx-calculator');
      const loadErrorEl = document.getElementById('ffx-load-error');
      const eventCardDateEl = document.getElementById('ffx-event-card-date');
      const eventCardTitleEl = document.getElementById('ffx-event-card-title');
      const eventCardDescEl = document.getElementById('ffx-event-card-description');
      const eventCardPriceEl = document.getElementById('ffx-event-card-price');
      const eventCardLinkEl = document.getElementById('ffx-event-card-link');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Booking season shown in the calendar. Outside this window every day
      // is greyed out and the arrows stop at its first and last month.
      const SEASON_START = new Date(2027, 3, 1);   // 1 April 2027
      const SEASON_END = new Date(2027, 9, 31);    // 31 October 2027
      const minDate = today > SEASON_START ? today : SEASON_START;
      const minMonthStart = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
      const seasonEndMonthStart = new Date(SEASON_END.getFullYear(), SEASON_END.getMonth(), 1);
      const mobileQuery = window.matchMedia('(max-width: 640px)');

      // Last month allowed in the left (or only) slot: on desktop two months
      // show side by side, so the left one stops a month before the season ends.
      function maxMonthStart() {
        if (mobileQuery.matches) return seasonEndMonthStart;
        const m = new Date(seasonEndMonthStart.getFullYear(), seasonEndMonthStart.getMonth() - 1, 1);
        return m < minMonthStart ? minMonthStart : m;
      }

      function clampMonth(d) {
        const start = new Date(d.getFullYear(), d.getMonth(), 1);
        if (start < minMonthStart) return new Date(minMonthStart);
        const max = maxMonthStart();
        if (start > max) return new Date(max);
        return start;
      }

      currentMonth = new Date(minMonthStart);

      // ========================================
      // UTILITY FUNCTIONS
      // ========================================
      function formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      }

      function formatDateLong(date) {
        return `${dayNames[date.getDay()]}, ${formatDate(date)}`;
      }

      function toDateKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }

      function isBlocked(date) {
        return blockedDates.has(toDateKey(date));
      }

      function getDiscount(date) {
        return discountedDates[toDateKey(date)] || 0;
      }

      function isDiscounted(date) {
        return getDiscount(date) > 0;
      }

      function getOpenEvent(date) {
        return openEventDates[toDateKey(date)] || null;
      }

      function isOpenEvent(date) {
        return !!getOpenEvent(date);
      }

      function getDayCategory(date) {
        const day = date.getDay();
        if (day === 0 || day === 6) return 'sambata-duminica';
        if (day === 5) return 'vineri';
        return 'luni-joi';
      }

      function formatCurrency(value) {
        return '€ ' + Math.round(value).toLocaleString('ro-RO');
      }

      function roundToHalf(value) {
        return Math.round(value * 2) / 2;
      }

      // ========================================
      // LOAD DATA FROM GOOGLE SHEETS
      // ========================================
      // RFC-4180-ish CSV parser: handles quoted fields, escaped quotes, CRLF.
      function parseCSV(text) {
        const rows = [];
        let row = [];
        let cell = '';
        let inQuotes = false;
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === '"') {
            if (inQuotes && text[i + 1] === '"') { cell += '"'; i++; }
            else { inQuotes = !inQuotes; }
          } else if (ch === ',' && !inQuotes) {
            row.push(cell); cell = '';
          } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
            if (ch === '\r' && text[i + 1] === '\n') i++;
            row.push(cell); rows.push(row); cell = ''; row = [];
          } else {
            cell += ch;
          }
        }
        if (cell.length || row.length) { row.push(cell); rows.push(row); }
        return rows;
      }

      function showLoadError() {
        loadErrorEl.innerHTML = `
          <div class="ffx-notice warning">
            <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            <p>Nu am putut încărca disponibilitatea calendarului. Te rugăm să ne contactezi pentru a confirma data dorită.</p>
          </div>
        `;
      }

      async function loadDatesFromSheet() {
        try {
          const response = await fetch(GOOGLE_SHEET_CSV_URL);
          if (!response.ok) throw new Error('HTTP ' + response.status);
          const csvText = await response.text();
          const rows = parseCSV(csvText.trim());

          // Skip header row
          rows.slice(1).forEach(cols => {
            const dateStr = (cols[0] || '').trim();
            const status = (cols[1] || '').trim().toLowerCase();
            const discount = parseFloat(cols[2]) || 0;
            const title = (cols[3] || '').trim();
            const description = (cols[4] || '').trim();
            const price = (cols[5] || '').trim();
            const link = (cols[6] || '').trim();

            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;

            if (status === 'blocat') {
              blockedDates.add(dateStr);
            } else if (status === 'reducere' && discount > 0) {
              discountedDates[dateStr] = discount;
            } else if (status === 'open-event' || status === 'eveniment-deschis') {
              openEventDates[dateStr] = { title, description, price, link };
            }
          });
        } catch (err) {
          console.warn('Nu am putut încărca disponibilitatea din Google Sheets.', err);
          showLoadError();
        }

        renderCalendar();
      }

      // ========================================
      // CALENDAR
      // ========================================
      function renderMonth(year, month, container) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        let startDay = firstDay.getDay() - 1;
        if (startDay < 0) startDay = 6;

        const daysInMonth = lastDay.getDate();
        const prevMonthLastDay = new Date(year, month, 0).getDate();

        let html = '';

        for (let i = startDay - 1; i >= 0; i--) {
          html += `<button type="button" class="ffx-calendar-day other-month" disabled><span>${prevMonthLastDay - i}</span></button>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(year, month, day);
          const isToday = date.getTime() === today.getTime();
          const isPast = date < minDate || date > SEASON_END;
          const isBlockedDate = isBlocked(date);
          const isDiscountedDate = isDiscounted(date);
          const isOpenEventDate = isOpenEvent(date);
          const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;

          // Status priority for visual: blocked > open-event > discounted > weekend > available
          let classes = 'ffx-calendar-day';
          if (isToday) classes += ' today';
          if (isPast) classes += ' disabled';
          if (isBlockedDate && !isPast) classes += ' blocked';
          else if (isOpenEventDate && !isPast) classes += ' open-event';
          else if (isDiscountedDate && !isPast) classes += ' discounted';
          else if (isWeekend && !isPast) classes += ' weekend';
          if (isSelected) classes += ' selected';

          html += `<button type="button" class="${classes}" data-date="${year}-${month}-${day}" ${isPast ? 'disabled' : ''}><span>${day}</span></button>`;
        }

        // Always pad to 6 rows (42 cells) so calendar height stays constant
        // regardless of whether the month spans 5 or 6 weeks.
        const totalCells = startDay + daysInMonth;
        const targetCells = 42;
        const remainingCells = targetCells - totalCells;
        for (let day = 1; day <= remainingCells; day++) {
          html += `<button type="button" class="ffx-calendar-day other-month" disabled><span>${day}</span></button>`;
        }

        container.innerHTML = html;
      }

      function renderCalendar() {
        currentMonth = clampMonth(currentMonth);
        const leftYear = currentMonth.getFullYear();
        const leftMonth = currentMonth.getMonth();
        const rightDate = new Date(leftYear, leftMonth + 1, 1);
        const rightYear = rightDate.getFullYear();
        const rightMonth = rightDate.getMonth();

        calendarTitle1.textContent = `${monthNames[leftMonth]} ${leftYear}`;
        calendarTitle2.textContent = `${monthNames[rightMonth]} ${rightYear}`;

        renderMonth(leftYear, leftMonth, calendarDays1);
        renderMonth(rightYear, rightMonth, calendarDays2);

        // Arrows stop at the season edges
        const currMonthStart = new Date(leftYear, leftMonth, 1);
        prevMonthBtn.disabled = currMonthStart <= minMonthStart;
        prevYearBtn.disabled = currMonthStart <= minMonthStart;
        nextMonthBtn.disabled = currMonthStart >= maxMonthStart();
        nextYearBtn.disabled = currMonthStart >= maxMonthStart();
      }

      function handleDayClick(e) {
        const btn = e.target.closest('.ffx-calendar-day');
        if (!btn || btn.disabled || btn.classList.contains('other-month')) return;
        const [y, m, d] = btn.dataset.date.split('-').map(Number);
        selectedDate = new Date(y, m, d);

        const openEvent = getOpenEvent(selectedDate);
        if (openEvent) {
          isDateBlocked = false;
          currentDiscount = 0;
          showEventCard(openEvent, selectedDate);
          updateProgressClasses();
          renderCalendar();
          scrollToNextStep();
          return;
        }

        hideEventCard();
        isDateBlocked = isBlocked(selectedDate);
        currentDiscount = getDiscount(selectedDate);
        updateProgressClasses();
        renderCalendar();
        updateDayDisplay();
        updateMenuNotice();
        calculate();
        scrollToNextStep();
      }

      function showEventCard(event, date) {
        calculatorRoot.classList.add('event-mode');
        eventCardDateEl.textContent = formatDateLong(date);
        eventCardTitleEl.textContent = event.title || 'Eveniment deschis';
        eventCardDescEl.textContent = event.description || '';
        if (event.price) {
          eventCardPriceEl.textContent = event.price;
          eventCardPriceEl.style.display = '';
        } else {
          eventCardPriceEl.style.display = 'none';
        }
        if (event.link) {
          eventCardLinkEl.href = event.link;
          eventCardLinkEl.style.display = '';
        } else {
          eventCardLinkEl.style.display = 'none';
        }
      }

      function hideEventCard() {
        calculatorRoot.classList.remove('event-mode');
      }

      function updateProgressClasses() {
        calculatorRoot.classList.toggle('has-date', selectedDate !== null);
        calculatorRoot.classList.toggle('has-type', selectedType !== null);
      }

      function scrollToNextStep() {
        // Mobile only — on desktop the next section is usually visible.
        // On mobile, the reveal is below the fold so we always bring it into view.
        if (window.innerWidth > 640) return;
        const target = calculatorRoot.classList.contains('event-mode')
          ? document.getElementById('ffx-event-card')
          : (calculatorRoot.classList.contains('has-type')
              ? document.getElementById('ffx-menus-group')
              : document.getElementById('ffx-event-type-group'));
        if (!target) return;
        // Wait for the reveal transition so target has its final geometry.
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 320);
      }

      function updateDayDisplay() {
        if (!selectedDate) {
          dayDisplay.innerHTML = '';
          return;
        }

        const dayName = dayNames[selectedDate.getDay()];
        const category = getDayCategory(selectedDate);
        let categoryLabel = '';
        if (category === 'luni-joi') categoryLabel = 'Preț Luni-Joi';
        else if (category === 'vineri') categoryLabel = 'Preț Vineri';
        else categoryLabel = 'Preț Weekend';

        let html = `
          <div class="ffx-day-badge">
            <svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>
            <span><strong>${dayName}</strong> · ${categoryLabel}</span>
          </div>
        `;

        if (currentDiscount > 0) {
          html += `
            <div class="ffx-day-badge discount-badge" style="margin-top: 10px;">
              <svg viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
              <span>Reducere <strong>${formatCurrency(currentDiscount)}</strong> pentru această dată</span>
            </div>
          `;
        }

        if (isDateBlocked) {
          html += `
            <div class="ffx-notice warning" style="margin-top: 14px;">
              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              <p>Această dată este deja <strong>rezervată</strong>. Poți vedea prețul orientativ, dar te rugăm să alegi o altă dată disponibilă.</p>
            </div>
          `;
        }

        dayDisplay.innerHTML = html;
      }

      function updateMenuNotice() {
        if (!selectedDate || !selectedType) {
          menuNotice.innerHTML = '';
          return;
        }

        const category = getDayCategory(selectedDate);
        const priceData = pricing[selectedType][category];
        const minMenus = priceData.minMenus;

        if (minMenus > 0 && menus > 0 && menus < minMenus) {
          menuNotice.innerHTML = `
            <div class="ffx-notice">
              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              <p>Numărul minim de meniuri pentru această zi este <strong>${minMenus}</strong>. Calculul se va face pentru ${minMenus} meniuri.</p>
            </div>
          `;
        } else if (minMenus > 0) {
          menuNotice.innerHTML = `
            <div class="ffx-day-badge">
              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v2h-2v-2zm0-4h2V7h-2v6z"/></svg>
              <span>Minim <strong>${minMenus}</strong> meniuri pentru această zi</span>
            </div>
          `;
        } else {
          menuNotice.innerHTML = '';
        }
      }

      // ========================================
      // MAIN CALCULATION
      // ========================================
      function calculate() {
        if (!selectedDate || !selectedType || menus <= 0) {
          resultsSection.classList.remove('visible');
          return;
        }

        const category = getDayCategory(selectedDate);
        const priceData = pricing[selectedType][category];
        const effectiveMenus = Math.max(menus, priceData.minMenus);

        // Location
        const locationNet = priceData.location;
        const locationGross = locationNet * (1 + VAT.location);

        // Food & Bar
        const foodNet = priceData.food * effectiveMenus;
        const foodGross = foodNet * (1 + VAT.food);
        const barNet = priceData.bar * effectiveMenus;
        const barGross = barNet * (1 + VAT.bar);

        // Subtotal before discount
        const subtotalNet = locationNet + foodNet + barNet;
        const subtotalGross = locationGross + foodGross + barGross;

        // Discount
        const blendedVatRate = (subtotalGross - subtotalNet) / subtotalNet;
        const discountNet = currentDiscount;
        const discountGross = currentDiscount * (1 + blendedVatRate);

        // Totals
        const totalNet = subtotalNet - discountNet;
        const totalGross = subtotalGross - discountGross;

        const perMenuNet = totalNet / effectiveMenus;
        const perMenuGross = totalGross / effectiveMenus;

        const advanceNet = DEPOSIT_EUR;
        const advanceGross = advanceNet * (1 + VAT.location);

        const remainingNet = totalNet - advanceNet;
        const remainingGross = totalGross - advanceGross;

        // Store for print/PDF
        calculatedValues = {
          eventType: eventTypeNames[selectedType],
          eventDate: formatDateLong(selectedDate),
          effectiveMenus,
          hasDiscount: currentDiscount > 0,
          discountAmount: currentDiscount,
          locationCalc: `1 x ${formatCurrency(priceData.location)}`,
          locationNet: formatCurrency(locationNet),
          locationGross: formatCurrency(locationGross),
          foodCalc: `${effectiveMenus} x ${formatCurrency(priceData.food)}`,
          foodNet: formatCurrency(foodNet),
          foodGross: formatCurrency(foodGross),
          barCalc: `${effectiveMenus} x ${formatCurrency(priceData.bar)}`,
          barNet: formatCurrency(barNet),
          barGross: formatCurrency(barGross),
          discountNetFmt: `- ${formatCurrency(discountNet)}`,
          discountGrossFmt: `- ${formatCurrency(discountGross)}`,
          totalNet: formatCurrency(totalNet),
          totalGross: formatCurrency(totalGross),
          menuCalc: `pentru ${effectiveMenus} meniuri`,
          perMenuNet: formatCurrency(perMenuNet),
          perMenuGross: formatCurrency(perMenuGross),
          advanceNet: formatCurrency(advanceNet),
          advanceGross: formatCurrency(advanceGross),
          remainingNet: formatCurrency(remainingNet),
          remainingGross: formatCurrency(remainingGross)
        };

        // Update summary
        const dayName = dayNames[selectedDate.getDay()];
        let summaryText = `${eventTypeNames[selectedType]} · ${dayName}, ${formatDate(selectedDate)} · ${effectiveMenus} meniuri`;
        if (currentDiscount > 0) {
          summaryText += ` · reducere ${formatCurrency(currentDiscount)}`;
        }
        eventSummary.textContent = summaryText;

        // Hero cards — deposit (left)
        heroDepositNetEl.textContent = `${formatCurrency(advanceNet)} + TVA`;
        heroDepositGrossEl.textContent = `${formatCurrency(advanceGross)} cu TVA inclus`;

        // Hero cards — remainder (right)
        heroRemainingNetEl.textContent = `${formatCurrency(remainingNet)} + TVA`;
        heroRemainingGrossEl.textContent = `${formatCurrency(remainingGross)} cu TVA inclus`;
        heroPerMenuEl.textContent = `${formatCurrency(perMenuNet)} + TVA / meniu`;

        // Breakdown details
        locationCalcEl.textContent = `1 x ${formatCurrency(priceData.location)}`;
        foodCalcEl.textContent = `${effectiveMenus} meniuri x ${formatCurrency(priceData.food)}`;
        barCalcEl.textContent = `${effectiveMenus} meniuri x ${formatCurrency(priceData.bar)}`;
        menuCalcEl.textContent = `calculat pentru ${effectiveMenus} meniuri`;

        locationPriceNetEl.textContent = formatCurrency(locationNet);
        locationPriceEl.textContent = formatCurrency(locationGross);
        foodPriceNetEl.textContent = formatCurrency(foodNet);
        foodPriceEl.textContent = formatCurrency(foodGross);
        barPriceNetEl.textContent = formatCurrency(barNet);
        barPriceEl.textContent = formatCurrency(barGross);

        // Discount row
        if (currentDiscount > 0) {
          discountRow.style.display = '';
          discountDescEl.textContent = `pentru data de ${formatDate(selectedDate)}`;
          discountNetEl.textContent = `- ${formatCurrency(discountNet)}`;
          discountGrossEl.textContent = `- ${formatCurrency(discountGross)}`;
        } else {
          discountRow.style.display = 'none';
        }

        totalNetEl.textContent = formatCurrency(totalNet);
        totalGrossEl.textContent = formatCurrency(totalGross);
        perMenuNetEl.textContent = formatCurrency(perMenuNet);
        perMenuEl.textContent = formatCurrency(perMenuGross);

        // Blocked date warning
        if (isDateBlocked) {
          blockedNotice.innerHTML = `
            <div class="ffx-blocked-warning">
              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              <p><strong>Atenție:</strong> Data selectată (${formatDate(selectedDate)}) este deja rezervată. Aceasta este doar o estimare orientativă.</p>
            </div>
          `;
        } else {
          blockedNotice.innerHTML = '';
        }

        // Share links
        const shareText = `Estimare preț ${eventTypeNames[selectedType]} - Flying Fox Secret Garden\n\n📅 Data: ${dayName}, ${formatDate(selectedDate)}\n👥 Meniuri: ${effectiveMenus}${currentDiscount > 0 ? `\n🏷️ Reducere: ${formatCurrency(currentDiscount)}` : ''}\n\n✅ Avans: ${formatCurrency(advanceNet)} + TVA (${formatCurrency(advanceGross)} cu TVA)\n📋 Rest de plată: ${formatCurrency(remainingNet)} + TVA (${formatCurrency(remainingGross)} cu TVA)\n💰 Total: ${formatCurrency(totalGross)} (cu TVA)\n📊 Preț/meniu: ${formatCurrency(perMenuNet)} + TVA\n\nPentru rezervări: cristina@flyingfox.ro`;

        const encodedText = encodeURIComponent(shareText);
        whatsappBtn.href = `https://api.whatsapp.com/send?text=${encodedText}`;
        emailFfxBtn.href = `mailto:cristina@flyingfox.ro?subject=${encodeURIComponent(`Cerere rezervare ${eventTypeNames[selectedType]} - ${formatDate(selectedDate)}`)}&body=${encodedText}`;

        resultsSection.classList.add('visible');
      }

      // ========================================
      // PRINT / PDF (popup approach)
      // ========================================
      function generatePrintHTML() {
        const discountRowHTML = calculatedValues.hasDiscount ? `
          <tr style="background: rgba(46, 125, 111, 0.06);">
            <td>
              <div class="item-name" style="color: #2E7D6F; font-weight: 600;">Reducere specială</div>
            </td>
            <td>${calculatedValues.discountDesc || ''}</td>
            <td style="color: #2E7D6F; font-weight: 600;">${calculatedValues.discountNetFmt}</td>
            <td style="color: #2E7D6F; font-weight: 600;">${calculatedValues.discountGrossFmt}</td>
          </tr>
        ` : '';

        return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <title>Estimare Preț - Flying Fox Secret Garden</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"><\/script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --print-xs: 10pt; --print-sm: 11pt; --print-base: 12pt; --print-md: 14pt; --print-lg: 16pt;
    }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; min-height: 100vh; padding: 20px; }
    .popup-actions { display: flex; justify-content: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .popup-btn { display: inline-flex; align-items: center; gap: 8px; padding: 12px 24px; font-family: inherit; font-size: 14px; font-weight: 500; border-radius: 50px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; }
    .popup-btn svg { width: 18px; height: 18px; }
    .popup-btn.primary { background: #394E36; color: white; border: 2px solid #394E36; }
    .popup-btn.primary:hover { background: #2d3e2b; border-color: #2d3e2b; }
    .popup-btn.primary svg { fill: white; }
    .popup-btn.secondary { background: white; color: #394E36; border: 2px solid #394E36; }
    .popup-btn.secondary:hover { background: rgba(57, 78, 54, 0.08); }
    .popup-btn.secondary svg { fill: #394E36; }
    .print-container { background: white; max-width: 210mm; margin: 0 auto; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .ffx-print-document { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #3C3A39; padding: 8mm 10mm 6mm 10mm; font-size: var(--print-sm); line-height: 1.25; }
    .ffx-print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 4mm; border-bottom: 2px solid #394E36; margin-bottom: 4mm; }
    .ffx-print-logo { height: 35px; width: auto; max-width: 100px; object-fit: contain; }
    .ffx-print-title { text-align: right; }
    .ffx-print-title h1 { font-size: var(--print-lg); font-weight: 600; color: #394E36; margin: 0 0 1mm 0; letter-spacing: 1px; }
    .ffx-print-title p { font-size: var(--print-xs); color: #3C3A39; opacity: 0.7; margin: 0; }
    .ffx-print-event-details { background: #F3EEE4; padding: 2.5mm 3mm; border-radius: 1.5mm; margin-bottom: 3mm; }
    .ffx-print-event-details h2 { font-size: var(--print-xs); font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #394E36; margin: 0 0 1.5mm 0; }
    .ffx-print-event-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
    .ffx-print-event-item { display: flex; flex-direction: column; }
    .ffx-print-event-item label { font-size: var(--print-xs); text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.6; margin-bottom: 0.5mm; }
    .ffx-print-event-item span { font-size: var(--print-base); font-weight: 600; }
    .ffx-print-table { width: 100%; border-collapse: collapse; margin-bottom: 3mm; }
    .ffx-print-table th { background: #394E36; color: white; font-size: var(--print-xs); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; padding: 1.5mm 2mm; text-align: left; }
    .ffx-print-table th:nth-child(3), .ffx-print-table th:nth-child(4) { text-align: right; width: 20%; }
    .ffx-print-table td { padding: 1.5mm 2mm; border-bottom: 1px solid #F3EEE4; font-size: var(--print-sm); vertical-align: top; }
    .ffx-print-table td:nth-child(3), .ffx-print-table td:nth-child(4) { text-align: right; }
    .ffx-print-table .item-name { font-weight: 500; }
    .ffx-print-table .item-desc { font-size: var(--print-xs); opacity: 0.6; margin-top: 0.3mm; }
    .ffx-print-table .vat-note { font-size: var(--print-xs); opacity: 0.5; display: block; margin-top: 0.3mm; }
    .ffx-print-table tr.total-row { background: rgba(57, 78, 54, 0.08); }
    .ffx-print-table tr.total-row td { font-weight: 600; font-size: var(--print-base); border-bottom: none; padding-top: 2mm; padding-bottom: 2mm; }
    .ffx-print-table tr.highlight-row { background: #394E36; }
    .ffx-print-table tr.highlight-row td { color: white; font-weight: 600; font-size: var(--print-base); border-bottom: none; }
    .ffx-print-table tr.highlight-row .vat-note { color: white; opacity: 0.7; }
    .ffx-print-notes { background: #F6F4F4; padding: 2.5mm; border-radius: 1.5mm; margin-bottom: 3mm; }
    .ffx-print-notes h3 { font-size: var(--print-xs); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #394E36; margin: 0 0 1mm 0; }
    .ffx-print-notes ul { margin: 0; padding-left: 3mm; }
    .ffx-print-notes li { font-size: var(--print-xs); margin-bottom: 0.5mm; line-height: 1.3; }
    .ffx-print-footer { display: flex; justify-content: space-between; align-items: flex-end; padding-top: 2mm; border-top: 1px solid #F3EEE4; font-size: var(--print-xs); }
    .ffx-print-contact { line-height: 1.4; }
    .ffx-print-contact strong { color: #394E36; }
    .ffx-print-date { text-align: right; opacity: 0.6; }
    .ffx-print-transparency { margin-top: 2mm; padding: 2mm 2.5mm; border-left: 2px solid #394E36; background: rgba(57, 78, 54, 0.03); font-size: var(--print-xs); line-height: 1.35; }
    .ffx-print-transparency strong { color: #394E36; }
    @page { size: A4 portrait; margin: 0; }
    @media print {
      body { background: white; padding: 0; margin: 0; }
      .popup-actions { display: none !important; }
      .print-container { box-shadow: none; max-width: none; width: 210mm; }
      .ffx-print-event-details, .ffx-print-notes, .ffx-print-transparency,
      .ffx-print-table th, .ffx-print-table tr.total-row, .ffx-print-table tr.highlight-row { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="popup-actions">
    <button class="popup-btn primary" onclick="window.print()">
      <svg viewBox="0 0 24 24"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
      Printează
    </button>
    <button class="popup-btn primary" onclick="downloadPDF()">
      <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
      Descarcă PDF
    </button>
    <button class="popup-btn secondary" onclick="window.close()">
      <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      Închide
    </button>
  </div>
  <div class="print-container">
    <div class="ffx-print-document">
      <div class="ffx-print-header">
        <img src="https://images.squarespace-cdn.com/content/v1/662e3022c8ce4476f6ace1ef/9670e8dd-1ab4-4f97-85f0-4dd51ecfa38e/FFOX+FINAL-23.png" alt="Flying Fox" class="ffx-print-logo" crossorigin="anonymous">
        <div class="ffx-print-title">
          <h1>Estimare Preț</h1>
          <p>Flying Fox Secret Garden</p>
        </div>
      </div>
      <div class="ffx-print-event-details">
        <h2>Detalii Eveniment</h2>
        <div class="ffx-print-event-grid">
          <div class="ffx-print-event-item"><label>Tip eveniment</label><span>${calculatedValues.eventType}</span></div>
          <div class="ffx-print-event-item"><label>Data</label><span>${calculatedValues.eventDate}</span></div>
          <div class="ffx-print-event-item"><label>Număr meniuri</label><span>${calculatedValues.effectiveMenus}</span></div>
        </div>
      </div>
      <table class="ffx-print-table">
        <thead><tr><th>Descriere</th><th>Detalii</th><th>Fără TVA</th><th>Cu TVA</th></tr></thead>
        <tbody>
          <tr>
            <td><div class="item-name">Locație & servicii</div><div class="item-desc">Inclusiv flori & decorațiuni</div></td>
            <td>${calculatedValues.locationCalc}</td>
            <td>${calculatedValues.locationNet}</td>
            <td>${calculatedValues.locationGross}<span class="vat-note">TVA 21% inclus</span></td>
          </tr>
          <tr>
            <td><div class="item-name">Mâncare</div></td>
            <td>${calculatedValues.foodCalc}</td>
            <td>${calculatedValues.foodNet}</td>
            <td>${calculatedValues.foodGross}<span class="vat-note">TVA 11% inclus</span></td>
          </tr>
          <tr>
            <td><div class="item-name">Bar</div></td>
            <td>${calculatedValues.barCalc}</td>
            <td>${calculatedValues.barNet}</td>
            <td>${calculatedValues.barGross}<span class="vat-note">TVA 21% inclus</span></td>
          </tr>
          ${discountRowHTML}
          <tr class="total-row">
            <td><strong>Total eveniment</strong></td><td></td>
            <td>${calculatedValues.totalNet}</td><td>${calculatedValues.totalGross}</td>
          </tr>
          <tr class="highlight-row">
            <td><strong>Preț pe meniu</strong></td><td>${calculatedValues.menuCalc}</td>
            <td>${calculatedValues.perMenuNet}</td><td>${calculatedValues.perMenuGross}<span class="vat-note">TVA inclus</span></td>
          </tr>
        </tbody>
      </table>
      <div class="ffx-print-notes">
        <h3>Informații importante</h3>
        <ul>
          <li>Adulți: Meniu întreg | Copii 4-14 ani: 50% din meniu | Sub 4 ani: gratuit</li>
          <li>Avansul de ${DEPOSIT_EUR.toLocaleString('ro-RO')}€ + TVA ${Math.round(VAT.location * 100)}% se achită la rezervare</li>
          <li>Restul sumei se achită în câteva zile după eveniment</li>
        </ul>
      </div>
      <div class="ffx-print-transparency">
        <strong>Fără costuri ascunse.</strong> În cazul în care e tare frig afară, decidem împreună cu voi dacă să folosim încălzitoare cu gaz, la prețul de 125 RON (TVA inclus) de bucată. Dar asta e tot. Iubim transparența și corectitudinea, așa că păstrăm surprizele pentru experiențe, nu pentru calcule.
      </div>
      <div class="ffx-print-footer">
        <div class="ffx-print-contact"><strong>Flying Fox Secret Garden</strong><br>cristina@flyingfox.ro · flyingfox.ro</div>
        <div class="ffx-print-date">Estimare generată pe ${calculatedValues.generatedDate}<br><em>Prețurile pot suferi modificări</em></div>
      </div>
    </div>
  </div>
  <script>
    function downloadPDF() {
      const element = document.querySelector('.ffx-print-document');
      html2pdf().set({
        margin: 0,
        filename: 'Estimare-${calculatedValues.eventType}-${calculatedValues.eventDate.replace(/[,\s\/]/g, '-')}.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: 'avoid-all' }
      }).from(element).save();
    }
  <\/script>
<\/body>
<\/html>`;
      }

      function openPrintPopup() {
        calculatedValues.generatedDate = formatDate(new Date());
        calculatedValues.discountDesc = currentDiscount > 0 ? `Reducere ${formatCurrency(currentDiscount)}` : '';
        const printWindow = window.open('', '_blank', 'width=900,height=700,scrollbars=yes,resizable=yes');
        printWindow.document.write(generatePrintHTML());
        printWindow.document.close();
      }

      // ========================================
      // EVENT LISTENERS
      // ========================================
      calendarDays1.addEventListener('click', handleDayClick);
      calendarDays2.addEventListener('click', handleDayClick);

      prevMonthBtn.addEventListener('click', function() {
        if (this.disabled) return;
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        renderCalendar();
      });

      nextMonthBtn.addEventListener('click', function() {
        if (this.disabled) return;
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        renderCalendar();
      });

      nextYearBtn.addEventListener('click', function() {
        if (this.disabled) return;
        currentMonth.setFullYear(currentMonth.getFullYear() + 1);
        renderCalendar();
      });

      prevYearBtn.addEventListener('click', function() {
        if (this.disabled) return;
        currentMonth.setFullYear(currentMonth.getFullYear() - 1);
        renderCalendar(); // clampMonth keeps a year jump inside the season
      });

      // Desktop shows two months, mobile one: re-clamp when the layout flips
      mobileQuery.addEventListener('change', renderCalendar);

      // Touch swipe for single-month mobile view (also works on desktop touchscreens)
      let touchStartX = 0;
      let touchStartY = 0;
      calendarMonths.addEventListener('touchstart', function(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      calendarMonths.addEventListener('touchend', function(e) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
        if (dx < 0) {
          if (!nextMonthBtn.disabled) nextMonthBtn.click();
        } else if (!prevMonthBtn.disabled) {
          prevMonthBtn.click();
        }
      }, { passive: true });

      eventBtns.forEach(btn => {
        btn.addEventListener('click', function() {
          eventBtns.forEach(b => b.classList.remove('active'));
          this.classList.add('active');
          selectedType = this.dataset.type;
          updateProgressClasses();
          updateMenuNotice();
          calculate();
        });
      });

      menusInput.addEventListener('input', function() {
        const rawValue = parseFloat(this.value) || 0;
        menus = roundToHalf(rawValue);
        if (this.value !== '' && rawValue !== menus) {
          this.value = menus;
        }
        updateMenuNotice();
        calculate();
      });

      // Details toggle
      detailsToggle.addEventListener('click', function() {
        this.classList.toggle('open');
        detailsContent.classList.toggle('open');
        const label = this.querySelector('span');
        label.textContent = this.classList.contains('open') ? 'Ascunde detalii preț' : 'Vezi detalii preț';
      });

      printBtn.addEventListener('click', openPrintPopup);

      // ========================================
      // EVENT TYPE AUTO-DETECTION
      // ========================================
      if (FFX_EVENT_TYPE && pricing[FFX_EVENT_TYPE]) {
        const eventTypeGroup = document.querySelector('.ffx-event-btn')?.closest('.ffx-form-group');
        if (eventTypeGroup) {
          eventTypeGroup.style.display = 'none';
        }
        selectedType = FFX_EVENT_TYPE;
        const subtitleEl = document.getElementById('ffx-subtitle');
        if (subtitleEl) {
          const subtitleNames = { botez: 'botez', nunta: 'nuntă' };
          subtitleEl.textContent = `Estimare pentru ${subtitleNames[FFX_EVENT_TYPE]}`;
        }
      }

      // Initial progressive-disclosure state. Without a date selected, only the
      // calendar should be visible. has-type may already be set if the event
      // type is locked via config, but has-date won't be true until the visitor
      // picks a day.
      updateProgressClasses();

      // ========================================
      // INITIALIZE
      // ========================================
      // Update the static deposit note from config so Cristina only edits DEPOSIT_EUR.
      const depositNoteEl = document.getElementById('ffx-deposit-note');
      if (depositNoteEl) {
        depositNoteEl.textContent = `Avansul de ${DEPOSIT_EUR.toLocaleString('ro-RO')}€ + TVA ${Math.round(VAT.location * 100)}% se achită la rezervare`;
      }

      // Also update the static "AVANS" hero card before any date is selected.
      heroDepositNetEl.textContent = `€ ${DEPOSIT_EUR.toLocaleString('ro-RO')} + TVA`;
      heroDepositGrossEl.textContent = `€ ${Math.round(DEPOSIT_EUR * (1 + VAT.location)).toLocaleString('ro-RO')} cu TVA inclus`;

      loadDatesFromSheet().then(() => {
        // Mobile-only: nudge the calendar once after first render to suggest
        // the swipe gesture (taps still work via the arrows next to the title).
        if (window.innerWidth <= 640) {
          calendarMonths.classList.add('ffx-swipe-hint');
          setTimeout(() => calendarMonths.classList.remove('ffx-swipe-hint'), 1500);
        }
      });
})();
