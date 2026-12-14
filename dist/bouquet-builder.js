/*! Bouquet Builder v1.1.0 — конструктор букетов. */
(function () {
'use strict';
const VERSION = "1.1.0";
const CSS = ":host { all: initial; display: block; }\n*, *::before, *::after { box-sizing: border-box; }\n\n.bb {\n  /* Палитра: «холодильник флориста» — белый с оттенком эвкалипта, тёмная зелень стебля, акцент пиона */\n  --bb-bg: #F1F5F1;\n  --bb-surface: #FFFFFF;\n  --bb-ink: #1B2A22;\n  --bb-muted: #5A6B61;\n  --bb-faint: #8A9A90;\n  --bb-line: #D7E0D9;\n  --bb-sage: #9DB4A5;\n  --bb-sage-soft: #E3ECE6;\n  --bb-accent: #BE3468;\n  --bb-accent-ink: #FFFFFF;\n  --bb-accent-soft: #F8E3EB;\n  --bb-display: 'Lora', Georgia, 'Times New Roman', serif;\n  --bb-ui: 'Onest', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;\n  container-type: inline-size;\n  font-family: var(--bb-ui);\n  font-size: 15px;\n  line-height: 1.5;\n  color: var(--bb-ink);\n  background: var(--bb-bg);\n  border-radius: 24px;\n  padding: 12px;\n  -webkit-font-smoothing: antialiased;\n  text-align: left;\n}\n:where(.bb) :where(button, input, select, textarea) { font: inherit; color: inherit; }\n:where(.bb) button { cursor: pointer; }\n:where(.bb) button:disabled { cursor: not-allowed; }\n.bb :focus-visible { outline: 2px solid var(--bb-accent); outline-offset: 2px; }\n:where(.bb) :where(h2, h3, h4, p) { margin: 0; }\n:where(.bb) img { display: block; max-width: 100%; }\n.bb .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n\n/* ---------- Шапка и шаги ---------- */\n.bb-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 6px 6px 14px; }\n.bb-shop { font-family: var(--bb-display); font-size: 21px; font-weight: 600; letter-spacing: -0.01em; margin-right: auto; }\n.bb-steps ol { list-style: none; margin: 0; padding: 0; display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; position: relative; }\n.bb-steps button {\n  display: flex; align-items: center; gap: 7px; border: 0; background: none; padding: 7px 10px 7px 7px;\n  border-radius: 999px; color: var(--bb-muted); font-size: 14px; white-space: nowrap;\n}\n.bb-steps .n {\n  width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 12.5px; font-weight: 600;\n  border: 1.5px solid var(--bb-line); background: var(--bb-surface); color: var(--bb-muted);\n}\n.bb-steps button[aria-current=\"step\"] { color: var(--bb-ink); font-weight: 600; background: var(--bb-surface); }\n.bb-steps button[aria-current=\"step\"] .n { background: var(--bb-ink); border-color: var(--bb-ink); color: #fff; }\n.bb-steps button.done .n { background: var(--bb-sage-soft); border-color: var(--bb-sage); color: var(--bb-ink); }\n.bb-steps button:disabled { opacity: .45; }\n.bb-steps button:not(:disabled):hover { color: var(--bb-ink); }\n.bb-lang { display: flex; border: 1.5px solid var(--bb-line); border-radius: 999px; padding: 2px; background: var(--bb-surface); }\n.bb-lang button { border: 0; background: none; padding: 3px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--bb-muted); }\n.bb-lang button[aria-pressed=\"true\"] { background: var(--bb-ink); color: #fff; }\n\n/* ---------- Раскладка ---------- */\n.bb-head .bb-steps { order: 3; flex-basis: 100%; min-width: 0; }\n@container (max-width: 859px) {\n  .bb-stage .bb-receipt, .bb-stage .bb-nav, .bb-stage .bb-hint, .bb-stage .bb-tryinfo { display: none; }\n  .bb[data-step=\"4\"] .bb-stage .bb-receipt { display: block; }\n  .bb-canvas { height: clamp(230px, 38vh, 400px); }\n  .bb-fit { max-height: 66vh; }\n  .bb-intro h2 { font-size: 26px; }\n}\n.bb-main { display: flex; flex-direction: column-reverse; gap: 12px; }\n.bb-panel { background: var(--bb-surface); border-radius: 20px; padding: 22px 18px; min-width: 0; }\n.bb-stage { min-width: 0; }\n\n@container (min-width: 860px) {\n  .bb { padding: 18px; }\n  .bb-main { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 18px; align-items: start; }\n  .bb-panel { padding: 30px 30px 34px; }\n  .bb-stage { position: sticky; top: 12px; }\n  .bb-head .bb-steps { order: 0; flex-basis: auto; }\n  .bb-bar { display: none !important; }\n}\n\n/* ---------- Заголовки шага ---------- */\n.bb-intro { margin-bottom: 18px; max-width: 34em; }\n.bb-intro h2 { font-family: var(--bb-display); font-weight: 500; font-size: 30px; line-height: 1.15; letter-spacing: -0.015em; margin-bottom: 8px; }\n.bb-intro p { color: var(--bb-muted); }\n.bb-sub { font-family: var(--bb-display); font-weight: 500; font-size: 21px; margin: 26px 0 12px; }\n.bb-sub:first-child { margin-top: 0; }\n\n/* ---------- Фильтры ---------- */\n.bb-filters { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }\n.bb-chip {\n  border: 1.5px solid var(--bb-line); background: var(--bb-surface); border-radius: 999px; padding: 6px 14px;\n  font-size: 14px; color: var(--bb-muted);\n}\n.bb-chip[aria-pressed=\"true\"] { border-color: var(--bb-ink); color: var(--bb-ink); font-weight: 600; }\n\n/* ---------- Список цветов (прайс флориста) ---------- */\n.bb-flowers { list-style: none; margin: 0; padding: 0; }\n.bb-row {\n  display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 4px 14px; padding: 16px 0;\n  border-top: 1px solid var(--bb-line);\n}\n.bb-row:first-child { border-top: 0; }\n.bb-photo { width: 64px; height: 64px; border-radius: 14px; object-fit: cover; background: var(--bb-sage-soft); grid-row: span 2; }\n.bb-photo-svg { width: 64px; height: 64px; border-radius: 14px; background: var(--bb-sage-soft); display: grid; place-items: center; grid-row: span 2; }\n.bb-row-top { display: flex; align-items: baseline; gap: 10px; }\n.bb-row h3 { font-family: var(--bb-display); font-weight: 500; font-size: 19px; line-height: 1.25; }\n.bb-price { margin-left: auto; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.bb-price small { font-weight: 400; color: var(--bb-faint); font-size: 12.5px; }\n.bb-note { color: var(--bb-muted); font-size: 13.5px; }\n.bb-row-ctl { grid-column: 2; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 12px; margin-top: 6px; }\n.bb-swatches { display: flex; gap: 6px; flex-wrap: wrap; }\n.bb-sw {\n  position: relative; width: 32px; height: 32px; border-radius: 50%; border: 0; padding: 0; background: none;\n  display: grid; place-items: center;\n}\n.bb-sw .dot { width: 24px; height: 24px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 1px rgba(0,0,0,.14); }\n.bb-sw[aria-pressed=\"true\"] { box-shadow: 0 0 0 2px var(--bb-ink); }\n.bb-sw .cnt {\n  position: absolute; top: -5px; right: -7px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px;\n  background: var(--bb-accent); color: var(--bb-accent-ink); font-size: 11px; font-weight: 700; line-height: 18px; text-align: center;\n}\n.bb-cname { grid-column: 1; grid-row: 2; font-size: 13px; color: var(--bb-muted); min-width: 0; }\n.bb-stepper { grid-column: 2; grid-row: 1 / span 2; display: inline-flex; align-items: center; border: 1.5px solid var(--bb-line); border-radius: 999px; background: var(--bb-surface); }\n.bb-stepper button { width: 40px; height: 38px; border: 0; background: none; font-size: 20px; line-height: 1; border-radius: 999px; color: var(--bb-ink); }\n.bb-stepper button:disabled { color: var(--bb-line); }\n.bb-stepper output { min-width: 34px; text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; }\n.bb-row.has .bb-stepper { border-color: var(--bb-ink); }\n@container (max-width: 520px) { .bb-row-ctl, .bb-presets { grid-column: 1 / -1; } }\n.bb-presets { grid-column: 2; display: flex; gap: 4px; flex-wrap: wrap; margin-top: 6px; }\n.bb-presets button {\n  border: 1px solid var(--bb-line); background: none; border-radius: 8px; padding: 2px 9px; font-size: 13px;\n  font-variant-numeric: tabular-nums; color: var(--bb-muted);\n}\n.bb-presets button[aria-pressed=\"true\"] { border-color: var(--bb-accent); color: var(--bb-accent); font-weight: 600; }\n\n/* ---------- Сцена ---------- */\n.bb-stage-in { background: var(--bb-surface); border-radius: 20px; overflow: hidden; }\n.bb-canvas {\n  position: relative; height: clamp(300px, 46vh, 520px);\n  background:\n    radial-gradient(70% 55% at 50% 42%, #FFFFFF 0%, rgba(255,255,255,0) 70%),\n    linear-gradient(180deg, #F7FAF7 0%, #EAF1EC 72%, #E1EAE4 100%);\n  display: grid; place-items: center; padding: 14px;\n}\n.bb-canvas svg { width: 100%; height: 100%; display: block; }\n.bb-canvas.try { height: auto; display: flex; justify-content: center; align-items: flex-end; padding: 10px 6px 0; }\n.bb-fit { width: 100%; max-height: 76vh; min-height: 320px; max-width: 100%; }\n.bb-fit svg { width: 100%; height: 100%; display: block; }\n.bb-empty { text-align: center; color: var(--bb-muted); max-width: 18em; }\n.bb-empty svg { width: 120px; height: 140px; margin: 0 auto 10px; opacity: .5; }\n.bb-dims {\n  position: absolute; left: 14px; bottom: 12px; background: rgba(255,255,255,.86); border-radius: 10px; padding: 5px 10px;\n  font-size: 13px; color: var(--bb-muted); \n}\n.bb-dims b { color: var(--bb-ink); font-weight: 600; }\n.bb-badge {\n  position: absolute; right: 14px; top: 12px; background: var(--bb-ink); color: #fff; border-radius: 10px; padding: 5px 10px; font-size: 13px;\n}\n.bb-receipt { padding: 18px 20px 6px; }\n.bb-receipt-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }\n.bb-receipt-head h3 { font-family: var(--bb-display); font-weight: 500; font-size: 19px; }\n.bb-link { border: 0; background: none; padding: 0; color: var(--bb-muted); text-decoration: underline; text-underline-offset: 3px; font-size: 13.5px; margin-left: auto; }\n.bb-lines { list-style: none; margin: 0; padding: 0; font-size: 14px; }\n.bb-lines li { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto auto 28px; gap: 8px; align-items: center; padding: 5px 0; }\n.bb-lines .dot { width: 12px; height: 12px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 1px rgba(0,0,0,.15); }\n.bb-lines .q { color: var(--bb-muted); font-variant-numeric: tabular-nums; }\n.bb-lines .s { font-variant-numeric: tabular-nums; text-align: right; min-width: 72px; }\n.bb-lines .x { width: 28px; height: 28px; border: 0; background: none; border-radius: 50%; color: var(--bb-faint); font-size: 17px; }\n.bb-lines .x:hover { background: var(--bb-sage-soft); color: var(--bb-ink); }\n.bb-lines li.sub { color: var(--bb-muted); }\n.bb-total { display: flex; align-items: baseline; justify-content: space-between; border-top: 1px solid var(--bb-line); margin-top: 8px; padding: 12px 0 4px; }\n.bb-total span { color: var(--bb-muted); }\n.bb-total b { font-family: var(--bb-display); font-weight: 600; font-size: 28px; font-variant-numeric: tabular-nums; }\n.bb-total s { color: var(--bb-faint); margin-right: 8px; font-size: 15px; }\n.bb-odd { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 12px 20px 0; padding: 10px 12px; background: var(--bb-accent-soft); border-radius: 12px; font-size: 14px; }\n.bb-odd button { border: 0; background: none; padding: 0; font-weight: 600; color: var(--bb-accent); text-decoration: underline; text-underline-offset: 3px; }\n.bb-nav { display: flex; gap: 10px; padding: 14px 20px 20px; }\n.bb-btn {\n  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 22px;\n  border-radius: 999px; border: 1.5px solid var(--bb-ink); background: var(--bb-ink); color: #fff; font-weight: 600; text-decoration: none;\n}\n.bb-btn:hover:not(:disabled) { background: #2C3F34; }\n.bb-btn:disabled { opacity: .4; }\n.bb-btn.ghost { background: none; color: var(--bb-ink); }\n.bb-btn.ghost:hover:not(:disabled) { background: var(--bb-sage-soft); }\n.bb-btn.grow { flex: 1; }\n.bb-btn.wa { background: #1F8F55; border-color: #1F8F55; }\n.bb-hint { color: var(--bb-muted); font-size: 13.5px; padding: 0 20px 16px; margin-top: -8px; }\n\n/* ---------- Мобильная нижняя панель ---------- */\n.bb-bar {\n  position: sticky; bottom: 0; z-index: 5; margin: 12px -12px -12px; padding: 10px 12px calc(10px + env(safe-area-inset-bottom));\n  background: rgba(255,255,255,.96); border-top: 1px solid var(--bb-line); \n  display: flex; align-items: center; gap: 12px; border-radius: 0 0 24px 24px;\n}\n.bb-bar .mini { width: 44px; height: 52px; flex: none; }\n.bb-bar .mini svg { width: 100%; height: 100%; }\n.bb-bar .sum { display: flex; flex-direction: column; line-height: 1.2; margin-right: auto; }\n.bb-bar .sum b { font-family: var(--bb-display); font-size: 20px; font-variant-numeric: tabular-nums; }\n.bb-bar .sum small { color: var(--bb-muted); }\n\n/* ---------- Упаковка ---------- */\n.bb-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 10px; }\n.bb-tile {\n  position: relative; border: 1.5px solid var(--bb-line); background: var(--bb-surface); border-radius: 16px; padding: 10px 10px 12px;\n  text-align: left; display: flex; flex-direction: column; gap: 6px;\n}\n.bb-tile svg { width: 100%; height: auto; aspect-ratio: 1; border-radius: 10px; background: var(--bb-sage-soft); }\n.bb-tile .nm { font-weight: 600; font-size: 14px; line-height: 1.3; }\n.bb-tile .pr { color: var(--bb-muted); font-size: 13px; font-variant-numeric: tabular-nums; }\n.bb-tile[aria-pressed=\"true\"] { border-color: var(--bb-ink); box-shadow: inset 0 0 0 1px var(--bb-ink); }\n.bb-tile[aria-pressed=\"true\"]::after {\n  content: '✓'; position: absolute; top: 14px; right: 14px; width: 24px; height: 24px; border-radius: 50%; background: var(--bb-ink); color: #fff;\n  display: grid; place-items: center; font-size: 13px; font-weight: 700;\n}\n.bb-tile .none { width: 100%; aspect-ratio: 1; border-radius: 10px; border: 1.5px dashed var(--bb-line); display: grid; place-items: center; color: var(--bb-faint); font-size: 26px; }\n.bb-note-small { color: var(--bb-muted); font-size: 13.5px; margin-top: 10px; }\n\n/* ---------- Каталог ---------- */\n.bb-match { display: grid; grid-template-columns: 120px minmax(0,1fr); gap: 16px; padding: 16px; border-radius: 18px; background: var(--bb-sage-soft); margin-bottom: 8px; }\n.bb-match.exact { background: var(--bb-accent-soft); }\n.bb-match .pic { width: 120px; height: 150px; border-radius: 12px; background: #fff; overflow: hidden; display: grid; place-items: center; }\n.bb-match .pic svg, .bb-match .pic img { width: 100%; height: 100%; object-fit: cover; }\n.bb-match h3 { font-family: var(--bb-display); font-weight: 500; font-size: 20px; margin-bottom: 4px; }\n.bb-match .meta { color: var(--bb-muted); font-size: 14px; margin-bottom: 10px; }\n.bb-match .prices { display: flex; gap: 18px; margin-bottom: 12px; font-size: 14px; flex-wrap: wrap; }\n.bb-match .prices b { display: block; font-family: var(--bb-display); font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.bb-similar { list-style: none; margin: 0; padding: 0; }\n.bb-similar li { display: grid; grid-template-columns: 72px minmax(0,1fr) auto; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid var(--bb-line); }\n.bb-similar li:first-child { border-top: 0; }\n.bb-similar .pic { width: 72px; height: 88px; border-radius: 10px; background: var(--bb-sage-soft); overflow: hidden; }\n.bb-similar .pic svg, .bb-similar .pic img { width: 100%; height: 100%; object-fit: cover; }\n.bb-similar h4 { margin: 0; font-family: var(--bb-display); font-weight: 500; font-size: 17px; }\n.bb-similar p { color: var(--bb-muted); font-size: 13.5px; }\n.bb-ai { margin-top: 26px; padding: 18px; border-radius: 18px; border: 1.5px dashed var(--bb-sage); }\n.bb-ai h3 { font-family: var(--bb-display); font-weight: 500; font-size: 19px; margin-bottom: 4px; }\n.bb-ai p { color: var(--bb-muted); font-size: 14px; margin-bottom: 12px; }\n.bb-ai img { border-radius: 12px; margin-top: 12px; width: 100%; }\n.bb-ai details { margin-top: 12px; font-size: 13px; }\n.bb-ai summary { cursor: pointer; color: var(--bb-muted); }\n.bb-ai pre { white-space: pre-wrap; background: var(--bb-bg); border-radius: 10px; padding: 12px; font-size: 12px; line-height: 1.45; overflow: auto; max-height: 320px; }\n.bb-err { color: #A3243B; font-size: 14px; margin-top: 8px; }\n\n/* ---------- Примерка ---------- */\n.bb-field { margin-bottom: 22px; }\n.bb-label { display: block; font-weight: 600; font-size: 14px; margin-bottom: 8px; }\n.bb-seg { display: inline-flex; border: 1.5px solid var(--bb-line); border-radius: 999px; padding: 3px; background: var(--bb-surface); flex-wrap: wrap; }\n.bb-seg button { border: 0; background: none; padding: 8px 16px; border-radius: 999px; color: var(--bb-muted); font-weight: 500; min-height: 40px; }\n.bb-seg button[aria-pressed=\"true\"] { background: var(--bb-ink); color: #fff; }\n.bb-height { display: flex; align-items: center; gap: 16px; }\n.bb-height output { font-family: var(--bb-display); font-size: 34px; font-weight: 500; min-width: 3.6em; font-variant-numeric: tabular-nums; line-height: 1; }\n.bb-height output small { font-family: var(--bb-ui); font-size: 15px; color: var(--bb-muted); margin-left: 4px; }\n.bb-range { flex: 1; accent-color: var(--bb-accent); height: 28px; min-width: 0; }\n.bb-poses { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }\n.bb-pose { border: 1.5px solid var(--bb-line); background: var(--bb-surface); border-radius: 14px; padding: 6px 4px 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12.5px; line-height: 1.25; text-align: center; color: var(--bb-muted); }\n.bb-pose .pv { width: 100%; aspect-ratio: 3 / 4; background: linear-gradient(180deg, #F7FAF7, #E6EEE9); border-radius: 10px; overflow: hidden; }\n.bb-pose .pv svg { width: 100%; height: 100%; }\n.bb-pose[aria-pressed=\"true\"] { border-color: var(--bb-ink); color: var(--bb-ink); font-weight: 600; box-shadow: inset 0 0 0 1px var(--bb-ink); }\n.bb-tryinfo { padding: 12px 20px 0; color: var(--bb-muted); font-size: 14px; }\n\n/* ---------- Заказ ---------- */\n.bb-form { display: grid; gap: 14px; }\n.bb-form .two { display: grid; grid-template-columns: 1fr; gap: 14px; }\n@container (min-width: 560px) { .bb-form .two { grid-template-columns: 1fr 1fr; } }\n.bb-form label { display: grid; gap: 6px; font-size: 14px; font-weight: 600; }\n.bb-form input, .bb-form textarea {\n  width: 100%; min-height: 48px; border: 1.5px solid var(--bb-line); border-radius: 12px; padding: 10px 14px; background: var(--bb-surface);\n  font-weight: 400; font-size: 16px;\n}\n.bb-form textarea { min-height: 84px; resize: vertical; }\n.bb-form input:focus, .bb-form textarea:focus { outline: none; border-color: var(--bb-accent); box-shadow: 0 0 0 3px var(--bb-accent-soft); }\n.bb-form [aria-invalid=\"true\"] { border-color: #A3243B; }\n.bb-form .err { color: #A3243B; font-weight: 400; font-size: 13px; }\n.bb-done { text-align: left; }\n.bb-done h2 { font-family: var(--bb-display); font-weight: 500; font-size: 30px; margin-bottom: 8px; }\n.bb-done p { color: var(--bb-muted); margin-bottom: 18px; }\n.bb-actions { display: flex; gap: 10px; flex-wrap: wrap; }\n\n.bb-foot { padding: 12px 8px 2px; font-size: 12px; color: var(--bb-faint); }\n.bb-foot a { color: inherit; }\n.bb-loading { padding: 60px 20px; text-align: center; color: var(--bb-muted); }\n\n@media (prefers-reduced-motion: reduce) {\n  .bb *, .bb *::before, .bb *::after { animation: none !important; transition: none !important; }\n}\n\n/* ---------- Фото-ресурсы ---------- */\n.bb-photo.sprite { object-fit: contain; padding: 4px; background: radial-gradient(circle at 50% 45%, #FFFFFF 0%, var(--bb-sage-soft) 100%); }\n.bb-tex { display: block; width: 100%; aspect-ratio: 1; border-radius: 10px; background-size: cover; background-position: center; position: relative; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); overflow: hidden; }\n.bb-tex::after { content: ''; position: absolute; left: 0; right: 0; bottom: 18%; height: 9%; background: var(--rib); box-shadow: 0 1px 2px rgba(0,0,0,.2); }\n.bb-reset { margin-left: auto; border: 1.5px solid var(--bb-accent); color: var(--bb-accent); background: var(--bb-surface); border-radius: 999px; padding: 6px 14px; font-size: 14px; font-weight: 600; }\n.bb-reset:hover { background: var(--bb-accent-soft); }\n\n/* ---------- Готовые картинки (кэш отрисовки) ---------- */\n.bb-r { display: block; width: 100%; height: 100%; object-fit: contain; }\n.bb-canvas > .bb-r { position: absolute; inset: 14px; width: calc(100% - 28px); height: calc(100% - 28px); }\n.bb-fit .bb-r { object-fit: contain; object-position: 50% 100%; }\n.bb-pic.bb-r, .bb-match .pic .bb-r, .bb-similar .pic .bb-r { object-fit: contain; }\n.bb-row { content-visibility: auto; contain-intrinsic-size: auto 132px; }\n.bb-tex { background-color: var(--bb-sage-soft); }\n";
const DEFAULT_CATALOG = {"currency": "₸", "serviceFee": 1500, "flowers": [{"id": "rose", "group": "main", "render": "rose", "name": {"ru": "Роза", "kk": "Раушан гүл", "en": "single-headed hybrid tea roses"}, "note": {"ru": "Эквадор, стебель 60 см", "kk": "Эквадор, сабағы 60 см"}, "headCm": 6.5, "stemCm": 60, "price": 1200, "photo": "assets/flowers/rose.jpg", "colors": [{"id": "red", "hex": "#B3122E", "name": {"ru": "Красная", "kk": "Қызыл", "en": "deep red"}, "sprite": "assets/sprites/rose-red.webp", "thumb": "assets/thumbs/rose-red.webp"}, {"id": "pink", "hex": "#F09AB0", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "soft pink"}, "sprite": "assets/sprites/rose-pink.webp", "thumb": "assets/thumbs/rose-pink.webp"}, {"id": "white", "hex": "#F6F2EA", "name": {"ru": "Белая", "kk": "Ақ", "en": "pure white"}, "sprite": "assets/sprites/rose-white.webp", "thumb": "assets/thumbs/rose-white.webp"}, {"id": "cream", "hex": "#F2DFBC", "name": {"ru": "Кремовая", "kk": "Кремді", "en": "cream"}, "sprite": "assets/sprites/rose-cream.webp", "thumb": "assets/thumbs/rose-cream.webp"}, {"id": "yellow", "hex": "#F5C842", "name": {"ru": "Жёлтая", "kk": "Сары", "en": "bright yellow"}, "sprite": "assets/sprites/rose-yellow.webp", "thumb": "assets/thumbs/rose-yellow.webp"}, {"id": "peach", "hex": "#F5AE8A", "name": {"ru": "Персиковая", "kk": "Шабдалы", "en": "peach"}, "sprite": "assets/sprites/rose-peach.webp", "thumb": "assets/thumbs/rose-peach.webp"}, {"id": "burgundy", "hex": "#6A0F23", "name": {"ru": "Бордовая", "kk": "Қою қызыл", "en": "dark burgundy"}, "sprite": "assets/sprites/rose-burgundy.webp", "thumb": "assets/thumbs/rose-burgundy.webp"}, {"id": "lilac", "hex": "#C3A3D6", "name": {"ru": "Сиреневая", "kk": "Ақшыл күлгін", "en": "lavender lilac"}, "sprite": "assets/sprites/rose-lilac.webp", "thumb": "assets/thumbs/rose-lilac.webp"}], "photoCredit": "Фото: Laitche, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Red_rose_with_black_background.jpg"}, {"id": "spray-rose", "group": "accent", "render": "sprayRose", "name": {"ru": "Кустовая роза", "kk": "Бұталы раушан", "en": "spray roses (each stem with 4-6 small rose heads)"}, "note": {"ru": "4–6 бутонов на ветке", "kk": "Бір бұтақта 4–6 гүл"}, "headCm": 9, "stemCm": 50, "price": 1800, "photo": "assets/flowers/spray-rose.jpg", "colors": [{"id": "pink", "hex": "#F3A7BC", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/spray-rose-pink.webp", "thumb": "assets/thumbs/spray-rose-pink.webp"}, {"id": "white", "hex": "#F7F3EC", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/spray-rose-white.webp", "thumb": "assets/thumbs/spray-rose-white.webp"}, {"id": "peach", "hex": "#F7BE99", "name": {"ru": "Персиковая", "kk": "Шабдалы", "en": "peach"}, "sprite": "assets/sprites/spray-rose-peach.webp", "thumb": "assets/thumbs/spray-rose-peach.webp"}, {"id": "red", "hex": "#C21D3A", "name": {"ru": "Красная", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/spray-rose-red.webp", "thumb": "assets/thumbs/spray-rose-red.webp"}], "photoCredit": "Фото: Anna reg, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Rosa_Friesia.jpg"}, {"id": "peony", "group": "main", "render": "peony", "name": {"ru": "Пион", "kk": "Пион", "en": "fully opened lush peonies"}, "note": {"ru": "Сезонный, крупный бутон", "kk": "Маусымдық, ірі гүл"}, "headCm": 12, "stemCm": 55, "price": 3500, "photo": "assets/flowers/peony.jpg", "colors": [{"id": "pink", "hex": "#F2A2BE", "name": {"ru": "Розовый", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/peony-pink.webp", "thumb": "assets/thumbs/peony-pink.webp"}, {"id": "white", "hex": "#FAF2EC", "name": {"ru": "Белый", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/peony-white.webp", "thumb": "assets/thumbs/peony-white.webp"}, {"id": "coral", "hex": "#F28A74", "name": {"ru": "Коралловый", "kk": "Маржан", "en": "coral"}, "sprite": "assets/sprites/peony-coral.webp", "thumb": "assets/thumbs/peony-coral.webp"}, {"id": "burgundy", "hex": "#8C1D3D", "name": {"ru": "Бордовый", "kk": "Қою қызыл", "en": "burgundy"}, "sprite": "assets/sprites/peony-burgundy.webp", "thumb": "assets/thumbs/peony-burgundy.webp"}], "photoCredit": "Фото: Ulf Eliasson, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Lactiflora1b.UME.jpg"}, {"id": "tulip", "group": "main", "render": "tulip", "name": {"ru": "Тюльпан", "kk": "Қызғалдақ", "en": "tulips with closed cup-shaped heads"}, "note": {"ru": "Голландия, стебель 40 см", "kk": "Голландия, сабағы 40 см"}, "headCm": 5.5, "stemCm": 40, "price": 800, "photo": "assets/flowers/tulip.jpg", "colors": [{"id": "red", "hex": "#D3202F", "name": {"ru": "Красный", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/tulip-red.webp", "thumb": "assets/thumbs/tulip-red.webp"}, {"id": "yellow", "hex": "#F4C430", "name": {"ru": "Жёлтый", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/tulip-yellow.webp", "thumb": "assets/thumbs/tulip-yellow.webp"}, {"id": "pink", "hex": "#F28DB0", "name": {"ru": "Розовый", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/tulip-pink.webp", "thumb": "assets/thumbs/tulip-pink.webp"}, {"id": "white", "hex": "#F7F4EC", "name": {"ru": "Белый", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/tulip-white.webp", "thumb": "assets/thumbs/tulip-white.webp"}, {"id": "purple", "hex": "#6C3D9E", "name": {"ru": "Фиолетовый", "kk": "Күлгін", "en": "purple"}, "sprite": "assets/sprites/tulip-purple.webp", "thumb": "assets/thumbs/tulip-purple.webp"}, {"id": "orange", "hex": "#F27A2A", "name": {"ru": "Оранжевый", "kk": "Сарғылт", "en": "orange"}, "sprite": "assets/sprites/tulip-orange.webp", "thumb": "assets/thumbs/tulip-orange.webp"}], "photoCredit": "Фото: Igal Marcelo Zimmt, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Red_Strips_Tulips_(257149059).jpeg"}, {"id": "chrysanthemum", "group": "accent", "render": "chrysanthemum", "name": {"ru": "Хризантема кустовая", "kk": "Бұталы хризантема", "en": "spray pompon chrysanthemums"}, "note": {"ru": "Ветка с 5–7 соцветиями", "kk": "Бұтақта 5–7 гүл"}, "headCm": 10, "stemCm": 60, "price": 1500, "photo": "assets/flowers/chrysanthemum.jpg", "colors": [{"id": "white", "hex": "#F5F3EA", "center": "#C9D88A", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/chrysanthemum-white.webp", "thumb": "assets/thumbs/chrysanthemum-white.webp"}, {"id": "yellow", "hex": "#F3CF45", "name": {"ru": "Жёлтая", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/chrysanthemum-yellow.webp", "thumb": "assets/thumbs/chrysanthemum-yellow.webp"}, {"id": "lilac", "hex": "#C99AD0", "name": {"ru": "Сиреневая", "kk": "Ақшыл күлгін", "en": "lilac"}, "sprite": "assets/sprites/chrysanthemum-lilac.webp", "thumb": "assets/thumbs/chrysanthemum-lilac.webp"}, {"id": "green", "hex": "#C6DC7A", "name": {"ru": "Зелёная", "kk": "Жасыл", "en": "lime green"}, "sprite": "assets/sprites/chrysanthemum-green.webp", "thumb": "assets/thumbs/chrysanthemum-green.webp"}], "photoCredit": "Фото: WXchaser, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Chrysanthemumclose.jpg"}, {"id": "gerbera", "group": "main", "render": "gerbera", "name": {"ru": "Гербера", "kk": "Гербера", "en": "gerbera daisies"}, "note": {"ru": "Крупная ромашка, 10 см", "kk": "Ірі түймедақ, 10 см"}, "headCm": 10, "stemCm": 50, "price": 1000, "photo": "assets/flowers/gerbera.jpg", "colors": [{"id": "orange", "hex": "#F57C24", "center": "#3B2615", "name": {"ru": "Оранжевая", "kk": "Сарғылт", "en": "orange"}, "sprite": "assets/sprites/gerbera-orange.webp", "thumb": "assets/thumbs/gerbera-orange.webp"}, {"id": "pink", "hex": "#F06A97", "center": "#3B2615", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "hot pink"}, "sprite": "assets/sprites/gerbera-pink.webp", "thumb": "assets/thumbs/gerbera-pink.webp"}, {"id": "yellow", "hex": "#F7CD2E", "center": "#8A9A3A", "name": {"ru": "Жёлтая", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/gerbera-yellow.webp", "thumb": "assets/thumbs/gerbera-yellow.webp"}, {"id": "red", "hex": "#D6202E", "center": "#3B2615", "name": {"ru": "Красная", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/gerbera-red.webp", "thumb": "assets/thumbs/gerbera-red.webp"}, {"id": "white", "hex": "#F8F5EC", "center": "#9BAA45", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/gerbera-white.webp", "thumb": "assets/thumbs/gerbera-white.webp"}], "photoCredit": "Фото: Dmitry Makeev, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Unidentified_Gerbera.jpg"}, {"id": "chamomile", "group": "accent", "render": "chamomile", "name": {"ru": "Ромашка", "kk": "Түймедақ", "en": "chamomile daisies (matricaria sprays)"}, "note": {"ru": "Ветка с мелкими цветками", "kk": "Ұсақ гүлді бұтақ"}, "headCm": 9, "stemCm": 45, "price": 1100, "photo": "assets/flowers/chamomile.jpg", "colors": [{"id": "white", "hex": "#FBFAF5", "center": "#F2C230", "name": {"ru": "Белая", "kk": "Ақ", "en": "white with yellow centers"}, "sprite": "assets/sprites/chamomile-white.webp", "thumb": "assets/thumbs/chamomile-white.webp"}], "photoCredit": "Фото: Alvesgaspar, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Matricaria_February_2008-1.jpg"}, {"id": "sunflower", "group": "main", "render": "sunflower", "name": {"ru": "Подсолнух", "kk": "Күнбағыс", "en": "sunflowers"}, "note": {"ru": "Декоративный, 14 см", "kk": "Сәндік, 14 см"}, "headCm": 14, "stemCm": 60, "price": 1600, "photo": "assets/flowers/sunflower.jpg", "colors": [{"id": "yellow", "hex": "#F4B400", "center": "#4A2D14", "name": {"ru": "Жёлтый", "kk": "Сары", "en": "golden yellow"}, "sprite": "assets/sprites/sunflower-yellow.webp", "thumb": "assets/thumbs/sunflower-yellow.webp"}], "photoCredit": "Фото: Fir0002, GFDL 1.2, https://commons.wikimedia.org/wiki/File:Sunflower_sky_backdrop.jpg"}, {"id": "lily", "group": "main", "render": "lily", "name": {"ru": "Лилия", "kk": "Лалагүл", "en": "open oriental lilies"}, "note": {"ru": "Восточная, ароматная", "kk": "Шығыс түрі, хош иісті"}, "headCm": 15, "stemCm": 70, "price": 2800, "photo": "assets/flowers/lily.jpg", "colors": [{"id": "white", "hex": "#FBF8F1", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/lily-white.webp", "thumb": "assets/thumbs/lily-white.webp"}, {"id": "pink", "hex": "#E8638F", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink stargazer"}, "sprite": "assets/sprites/lily-pink.webp", "thumb": "assets/thumbs/lily-pink.webp"}, {"id": "yellow", "hex": "#F6D04D", "name": {"ru": "Жёлтая", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/lily-yellow.webp", "thumb": "assets/thumbs/lily-yellow.webp"}], "photoCredit": "Фото: Stan Shebs, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Lilium_candidum_1.jpg"}, {"id": "carnation", "group": "accent", "render": "carnation", "name": {"ru": "Гвоздика", "kk": "Қалампыр", "en": "carnations with ruffled petals"}, "note": {"ru": "Стойкая, до 3 недель", "kk": "3 аптаға дейін тұрады"}, "headCm": 6, "stemCm": 55, "price": 700, "photo": "assets/flowers/carnation.jpg", "colors": [{"id": "red", "hex": "#C81D32", "name": {"ru": "Красная", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/carnation-red.webp", "thumb": "assets/thumbs/carnation-red.webp"}, {"id": "white", "hex": "#F7F4EE", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/carnation-white.webp", "thumb": "assets/thumbs/carnation-white.webp"}, {"id": "pink", "hex": "#F3A0B8", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/carnation-pink.webp", "thumb": "assets/thumbs/carnation-pink.webp"}, {"id": "burgundy", "hex": "#701529", "name": {"ru": "Бордовая", "kk": "Қою қызыл", "en": "burgundy"}, "sprite": "assets/sprites/carnation-burgundy.webp", "thumb": "assets/thumbs/carnation-burgundy.webp"}, {"id": "peach", "hex": "#F4B696", "name": {"ru": "Персиковая", "kk": "Шабдалы", "en": "peach"}, "sprite": "assets/sprites/carnation-peach.webp", "thumb": "assets/thumbs/carnation-peach.webp"}], "photoCredit": "Фото: 草花写真館, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:W_carnation4051.jpg"}, {"id": "hydrangea", "group": "main", "render": "hydrangea", "name": {"ru": "Гортензия", "kk": "Гортензия", "en": "large mophead hydrangeas"}, "note": {"ru": "Шапка соцветия 18 см", "kk": "Гүл шоғыры 18 см"}, "headCm": 18, "stemCm": 50, "price": 4500, "photo": "assets/flowers/hydrangea.jpg", "colors": [{"id": "blue", "hex": "#8DB0E6", "name": {"ru": "Голубая", "kk": "Көгілдір", "en": "light blue"}, "sprite": "assets/sprites/hydrangea-blue.webp", "thumb": "assets/thumbs/hydrangea-blue.webp"}, {"id": "white", "hex": "#F4F4EE", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/hydrangea-white.webp", "thumb": "assets/thumbs/hydrangea-white.webp"}, {"id": "pink", "hex": "#EFA7C4", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/hydrangea-pink.webp", "thumb": "assets/thumbs/hydrangea-pink.webp"}, {"id": "lilac", "hex": "#B9A3DD", "name": {"ru": "Сиреневая", "kk": "Ақшыл күлгін", "en": "lilac"}, "sprite": "assets/sprites/hydrangea-lilac.webp", "thumb": "assets/thumbs/hydrangea-lilac.webp"}], "photoCredit": "Фото: Yercaud-elango, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Hydrangea_macrophylla-xavier_cottage-yercaud-salem-India.JPG"}, {"id": "orchid", "group": "main", "render": "orchid", "name": {"ru": "Орхидея", "kk": "Орхидея", "en": "phalaenopsis orchid flower sprays"}, "note": {"ru": "Ветка фаленопсиса", "kk": "Фаленопсис бұтағы"}, "headCm": 11, "stemCm": 55, "price": 3500, "photo": "assets/flowers/orchid.jpg", "colors": [{"id": "white", "hex": "#FAF8F4", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/orchid-white.webp", "thumb": "assets/thumbs/orchid-white.webp"}, {"id": "pink", "hex": "#E05AA0", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "magenta pink"}, "sprite": "assets/sprites/orchid-pink.webp", "thumb": "assets/thumbs/orchid-pink.webp"}, {"id": "purple", "hex": "#9B4FB0", "name": {"ru": "Фиолетовая", "kk": "Күлгін", "en": "purple"}, "sprite": "assets/sprites/orchid-purple.webp", "thumb": "assets/thumbs/orchid-purple.webp"}], "photoCredit": "Фото: André Karwath aka Aka, CC BY-SA 2.5, https://commons.wikimedia.org/wiki/File:Phalaenopsis_(aka).jpg"}, {"id": "iris", "group": "accent", "render": "iris", "name": {"ru": "Ирис", "kk": "Құртқашаш", "en": "bearded irises"}, "note": {"ru": "Весенний, 9 см", "kk": "Көктемгі, 9 см"}, "headCm": 9, "stemCm": 55, "price": 1000, "photo": "assets/flowers/iris.jpg", "colors": [{"id": "blue", "hex": "#5544B8", "name": {"ru": "Синий", "kk": "Көк", "en": "violet blue"}, "sprite": "assets/sprites/iris-blue.webp", "thumb": "assets/thumbs/iris-blue.webp"}, {"id": "white", "hex": "#F6F4F0", "name": {"ru": "Белый", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/iris-white.webp", "thumb": "assets/thumbs/iris-white.webp"}, {"id": "yellow", "hex": "#F3CC3C", "name": {"ru": "Жёлтый", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/iris-yellow.webp", "thumb": "assets/thumbs/iris-yellow.webp"}], "photoCredit": "Фото: User:GinoMM, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Iris_Germanica_2012-2.jpg"}, {"id": "ranunculus", "group": "accent", "render": "ranunculus", "name": {"ru": "Ранункулюс", "kk": "Сарғалдақ", "en": "double ranunculus with tightly layered petals"}, "note": {"ru": "Плотный многослойный бутон", "kk": "Тығыз көп қабатты гүл"}, "headCm": 6, "stemCm": 40, "price": 1500, "photo": "assets/flowers/ranunculus.jpg", "colors": [{"id": "white", "hex": "#F8F3EA", "name": {"ru": "Белый", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/ranunculus-white.webp", "thumb": "assets/thumbs/ranunculus-white.webp"}, {"id": "pink", "hex": "#F4A2B9", "name": {"ru": "Розовый", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/ranunculus-pink.webp", "thumb": "assets/thumbs/ranunculus-pink.webp"}, {"id": "peach", "hex": "#F7B48C", "name": {"ru": "Персиковый", "kk": "Шабдалы", "en": "peach"}, "sprite": "assets/sprites/ranunculus-peach.webp", "thumb": "assets/thumbs/ranunculus-peach.webp"}, {"id": "red", "hex": "#C8182F", "name": {"ru": "Красный", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/ranunculus-red.webp", "thumb": "assets/thumbs/ranunculus-red.webp"}, {"id": "yellow", "hex": "#F5CF47", "name": {"ru": "Жёлтый", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/ranunculus-yellow.webp", "thumb": "assets/thumbs/ranunculus-yellow.webp"}], "photoCredit": "Фото: JLPC, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Renoncule_a_FR_2013.jpg"}, {"id": "eustoma", "group": "accent", "render": "eustoma", "name": {"ru": "Эустома", "kk": "Эустома", "en": "lisianthus (eustoma) sprays with open blooms and buds"}, "note": {"ru": "Ветка с бутонами", "kk": "Бүршікті бұтақ"}, "headCm": 8, "stemCm": 60, "price": 1600, "photo": "assets/flowers/eustoma.jpg", "colors": [{"id": "white", "hex": "#F8F6F0", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/eustoma-white.webp", "thumb": "assets/thumbs/eustoma-white.webp"}, {"id": "lilac", "hex": "#C4A6DC", "name": {"ru": "Сиреневая", "kk": "Ақшыл күлгін", "en": "lilac"}, "sprite": "assets/sprites/eustoma-lilac.webp", "thumb": "assets/thumbs/eustoma-lilac.webp"}, {"id": "pink", "hex": "#F1A6C0", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/eustoma-pink.webp", "thumb": "assets/thumbs/eustoma-pink.webp"}, {"id": "purple", "hex": "#5E2C82", "name": {"ru": "Фиолетовая", "kk": "Күлгін", "en": "deep purple"}, "sprite": "assets/sprites/eustoma-purple.webp", "thumb": "assets/thumbs/eustoma-purple.webp"}], "photoCredit": "Фото: Wasir kasab, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Lisianthus_2025.jpg"}, {"id": "alstroemeria", "group": "accent", "render": "alstroemeria", "name": {"ru": "Альстромерия", "kk": "Альстромерия", "en": "alstroemeria (peruvian lily) clusters"}, "note": {"ru": "Соцветие из 4–5 цветков", "kk": "4–5 гүлден тұратын шоғыр"}, "headCm": 10, "stemCm": 60, "price": 1100, "photo": "assets/flowers/alstroemeria.jpg", "colors": [{"id": "pink", "hex": "#F19BB8", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/alstroemeria-pink.webp", "thumb": "assets/thumbs/alstroemeria-pink.webp"}, {"id": "white", "hex": "#F8F4EC", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/alstroemeria-white.webp", "thumb": "assets/thumbs/alstroemeria-white.webp"}, {"id": "orange", "hex": "#F59A3C", "name": {"ru": "Оранжевая", "kk": "Сарғылт", "en": "orange"}, "sprite": "assets/sprites/alstroemeria-orange.webp", "thumb": "assets/thumbs/alstroemeria-orange.webp"}, {"id": "lilac", "hex": "#C49BD8", "name": {"ru": "Сиреневая", "kk": "Ақшыл күлгін", "en": "lilac"}, "sprite": "assets/sprites/alstroemeria-lilac.webp", "thumb": "assets/thumbs/alstroemeria-lilac.webp"}], "photoCredit": "Фото: JJ Harrison (https://www.jjharrison.com.au/), CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Alstroemeria_aurantiaca.jpg"}, {"id": "gypsophila", "group": "filler", "render": "gypsophila", "name": {"ru": "Гипсофила", "kk": "Гипсофила", "en": "gypsophila (baby's breath) sprays"}, "note": {"ru": "Облако мелких цветков", "kk": "Ұсақ гүлдер бұлты"}, "headCm": 14, "stemCm": 55, "price": 1400, "photo": "assets/flowers/gypsophila.jpg", "colors": [{"id": "white", "hex": "#FBFBF7", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/gypsophila-white.webp", "thumb": "assets/thumbs/gypsophila-white.webp"}, {"id": "pink", "hex": "#F5C3D2", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "dyed pink"}, "sprite": "assets/sprites/gypsophila-pink.webp", "thumb": "assets/thumbs/gypsophila-pink.webp"}], "photoCredit": "Фото: Stefan.lefnaer, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Gypsophila_paniculata_sl17.jpg"}, {"id": "calla", "group": "main", "render": "calla", "name": {"ru": "Калла", "kk": "Калла", "en": "calla lilies"}, "note": {"ru": "Элегантная, 60 см", "kk": "Сәнді, 60 см"}, "headCm": 6, "stemCm": 60, "price": 2500, "photo": "assets/flowers/calla.jpg", "colors": [{"id": "white", "hex": "#FBF9F2", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/calla-white.webp", "thumb": "assets/thumbs/calla-white.webp"}, {"id": "yellow", "hex": "#F4CB3A", "name": {"ru": "Жёлтая", "kk": "Сары", "en": "yellow"}, "sprite": "assets/sprites/calla-yellow.webp", "thumb": "assets/thumbs/calla-yellow.webp"}, {"id": "burgundy", "hex": "#5C1430", "name": {"ru": "Бордовая", "kk": "Қою қызыл", "en": "dark burgundy"}, "sprite": "assets/sprites/calla-burgundy.webp", "thumb": "assets/thumbs/calla-burgundy.webp"}, {"id": "pink", "hex": "#EE8FB2", "name": {"ru": "Розовая", "kk": "Қызғылт", "en": "pink"}, "sprite": "assets/sprites/calla-pink.webp", "thumb": "assets/thumbs/calla-pink.webp"}], "photoCredit": "Фото: Eric Hunt, CC BY-SA 2.5, https://commons.wikimedia.org/wiki/File:Zantedeschia_aethiopica_-1.jpg"}, {"id": "anemone", "group": "accent", "render": "anemone", "name": {"ru": "Анемона", "kk": "Желайдар", "en": "anemones with dark centers"}, "note": {"ru": "С тёмной серединкой", "kk": "Ортасы қара"}, "headCm": 7, "stemCm": 35, "price": 1400, "photo": "assets/flowers/anemone.jpg", "colors": [{"id": "white", "hex": "#F9F7F2", "center": "#1E1A2B", "name": {"ru": "Белая", "kk": "Ақ", "en": "white"}, "sprite": "assets/sprites/anemone-white.webp", "thumb": "assets/thumbs/anemone-white.webp"}, {"id": "red", "hex": "#CC1F2D", "center": "#1E1A2B", "name": {"ru": "Красная", "kk": "Қызыл", "en": "red"}, "sprite": "assets/sprites/anemone-red.webp", "thumb": "assets/thumbs/anemone-red.webp"}, {"id": "purple", "hex": "#5B3A8E", "center": "#1E1A2B", "name": {"ru": "Фиолетовая", "kk": "Күлгін", "en": "purple"}, "sprite": "assets/sprites/anemone-purple.webp", "thumb": "assets/thumbs/anemone-purple.webp"}], "photoCredit": "Фото: Zachi Evenor, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Anemone-coronaria-2016-Zachi-Evenor.jpg"}, {"id": "eucalyptus", "group": "filler", "render": "eucalyptus", "name": {"ru": "Эвкалипт", "kk": "Эвкалипт", "en": "silver dollar eucalyptus branches"}, "note": {"ru": "Зелень с круглыми листьями", "kk": "Дөңгелек жапырақты көк"}, "headCm": 15, "stemCm": 55, "price": 1200, "photo": "assets/flowers/eucalyptus.jpg", "colors": [{"id": "sage", "hex": "#8FA89A", "name": {"ru": "Серебристый", "kk": "Күміс түсті", "en": "silvery sage green"}, "sprite": "assets/sprites/eucalyptus-sage.webp", "thumb": "assets/thumbs/eucalyptus-sage.webp"}], "photoCredit": "Фото: Photo by David J. Stang, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Eucalyptus_cinerea_3zz.jpg"}], "papers": [{"id": "kraft", "texture": "kraft", "color": "#B98B5C", "ribbon": "#F3EBDD", "price": 700, "name": {"ru": "Крафт", "kk": "Крафт", "en": "brown kraft paper"}, "img": "assets/papers/kraft.webp"}, {"id": "milk", "texture": "matte", "color": "#F3EEE4", "ribbon": "#B79E7E", "price": 900, "name": {"ru": "Молочная матовая", "kk": "Сүттей күңгірт", "en": "matte milk-white florist paper"}, "img": "assets/papers/milk.webp"}, {"id": "powder", "texture": "matte", "color": "#EFC6C4", "ribbon": "#B4566A", "price": 900, "name": {"ru": "Пудровая матовая", "kk": "Ұнтақ қызғылт", "en": "matte powder-pink florist paper"}, "img": "assets/papers/powder.webp"}, {"id": "cappuccino", "texture": "matte", "color": "#C7A68E", "ribbon": "#6B4635", "price": 900, "name": {"ru": "Капучино", "kk": "Капучино", "en": "matte cappuccino-beige florist paper"}, "img": "assets/papers/cappuccino.webp"}, {"id": "sage", "texture": "matte", "color": "#A9B9A2", "ribbon": "#F2EEE4", "price": 900, "name": {"ru": "Шалфей", "kk": "Шалфей", "en": "matte sage-green florist paper"}, "img": "assets/papers/sage.webp"}, {"id": "lavender", "texture": "matte", "color": "#C8BEDD", "ribbon": "#5F4E86", "price": 900, "name": {"ru": "Лавандовая", "kk": "Лаванда", "en": "matte lavender florist paper"}, "img": "assets/papers/lavender.webp"}, {"id": "bordeaux", "texture": "matte", "color": "#6C1D2E", "ribbon": "#F0D7D9", "price": 1000, "name": {"ru": "Бордо", "kk": "Бордо", "en": "matte bordeaux-red florist paper"}, "img": "assets/papers/bordeaux.webp"}, {"id": "black", "texture": "matte", "color": "#262321", "ribbon": "#E6D3A8", "price": 1000, "name": {"ru": "Чёрная матовая", "kk": "Қара күңгірт", "en": "matte black florist paper"}, "img": "assets/papers/black.webp"}, {"id": "newspaper", "texture": "newspaper", "color": "#ECE7DB", "ribbon": "#2A2725", "price": 1000, "name": {"ru": "Газетная", "kk": "Газет қағазы", "en": "newsprint-pattern wrapping paper"}, "img": "assets/papers/newspaper.webp"}], "films": [{"id": "clear", "style": "clear", "price": 400, "name": {"ru": "Прозрачная", "kk": "Мөлдір", "en": "clear transparent cellophane"}}, {"id": "frosted", "style": "frosted", "price": 500, "name": {"ru": "Матовая", "kk": "Күңгірт", "en": "frosted milky translucent film"}}, {"id": "holo", "style": "holo", "price": 700, "name": {"ru": "Перламутровая", "kk": "Інжу түсті", "en": "iridescent pearlescent film"}}], "bouquets": [{"id": "classic-25", "price": 31000, "paper": "kraft", "film": "clear", "photo": null, "name": {"ru": "Классика: 25 красных роз", "kk": "Классика: 25 қызыл раушан"}, "items": [{"flower": "rose", "color": "red", "qty": 25}]}, {"id": "roses-101", "price": 115000, "paper": "black", "film": null, "photo": null, "name": {"ru": "101 роза", "kk": "101 раушан"}, "items": [{"flower": "rose", "color": "red", "qty": 101}]}, {"id": "tenderness", "price": 23500, "paper": "powder", "film": "frosted", "photo": null, "name": {"ru": "Нежность", "kk": "Нәзіктік"}, "items": [{"flower": "rose", "color": "pink", "qty": 15}, {"flower": "gypsophila", "color": "white", "qty": 2}]}, {"id": "peony-cloud", "price": 29500, "paper": "milk", "film": "frosted", "photo": null, "name": {"ru": "Пионовое облако", "kk": "Пион бұлты"}, "items": [{"flower": "peony", "color": "pink", "qty": 7}, {"flower": "eucalyptus", "color": "sage", "qty": 2}]}, {"id": "spring-tulips", "price": 13500, "paper": "sage", "film": "clear", "photo": null, "name": {"ru": "Весенние тюльпаны", "kk": "Көктемгі қызғалдақтар"}, "items": [{"flower": "tulip", "color": "pink", "qty": 15}]}, {"id": "sunny", "price": 15500, "paper": "kraft", "film": null, "photo": null, "name": {"ru": "Солнечный", "kk": "Шуақты"}, "items": [{"flower": "sunflower", "color": "yellow", "qty": 5}, {"flower": "chamomile", "color": "white", "qty": 5}]}, {"id": "summer-garden", "price": 27000, "paper": "lavender", "film": "holo", "photo": null, "name": {"ru": "Летний сад", "kk": "Жазғы бақ"}, "items": [{"flower": "hydrangea", "color": "blue", "qty": 1}, {"flower": "eustoma", "color": "white", "qty": 3}, {"flower": "ranunculus", "color": "pink", "qty": 5}, {"flower": "eucalyptus", "color": "sage", "qty": 2}]}, {"id": "callas", "price": 25000, "paper": "black", "film": "clear", "photo": null, "name": {"ru": "Белые каллы", "kk": "Ақ каллалар"}, "items": [{"flower": "calla", "color": "white", "qty": 9}]}, {"id": "field", "price": 11500, "paper": "newspaper", "film": null, "photo": null, "name": {"ru": "Ромашковое поле", "kk": "Түймедақ даласы"}, "items": [{"flower": "chamomile", "color": "white", "qty": 9}]}, {"id": "gerbera-mix", "price": 13000, "paper": "cappuccino", "film": "clear", "photo": null, "name": {"ru": "Яркие герберы", "kk": "Жарқын герберлер"}, "items": [{"flower": "gerbera", "color": "orange", "qty": 5}, {"flower": "gerbera", "color": "pink", "qty": 4}]}], "ribbonImg": "assets/ribbon.webp", "ribbonKnot": [0.51, 0.315], "ribbonAspect": 0.7525, "mannequins": {"f-front": {"src": "assets/mannequin/f-front.webp", "w": 259, "h": 900, "top": 5, "bottom": 896, "cx": 129.5, "grip": [132, 302], "hand": [132, 302, 30, 42], "rot": 0}, "f-cradle": {"src": "assets/mannequin/f-cradle.webp", "w": 242, "h": 900, "top": 5, "bottom": 895, "cx": 128, "grip": [165, 305], "hand": [165, 305, 28, 22], "rot": -35}, "f-side": {"src": "assets/mannequin/f-side.webp", "w": 295, "h": 900, "top": 4, "bottom": 895, "cx": 127, "grip": [272, 418], "hand": [272, 418, 20, 26], "rot": 10}, "f-present": {"src": "assets/mannequin/f-present.webp", "w": 401, "h": 900, "top": 5, "bottom": 895, "cx": 126, "grip": [372, 365], "hand": [372, 365, 24, 24], "rot": 6}, "m-front": {"src": "assets/mannequin/m-front.webp", "w": 287, "h": 900, "top": 5, "bottom": 895, "cx": 144, "grip": [145, 320], "hand": [145, 320, 32, 48], "rot": 0}, "m-cradle": {"src": "assets/mannequin/m-cradle.webp", "w": 270, "h": 900, "top": 5, "bottom": 895, "cx": 134, "grip": [162, 317], "hand": [162, 317, 30, 24], "rot": -35}, "m-side": {"src": "assets/mannequin/m-side.webp", "w": 291, "h": 900, "top": 4, "bottom": 895, "cx": 137, "grip": [265, 422], "hand": [265, 422, 20, 28], "rot": 10}, "m-present": {"src": "assets/mannequin/m-present.webp", "w": 422, "h": 900, "top": 5, "bottom": 895, "cx": 137.5, "grip": [397, 362], "hand": [397, 362, 24, 26], "rot": 6}}};
const SCRIPT_BASE = (function () { try { const s = document.currentScript; return s && s.src ? s.src.replace(/[^/]*$/, '') : ''; } catch (e) { return ''; } })();
/* ===== util.js ===== */
/* ---------- Общие утилиты: цвет, случайные числа, геометрия ---------- */

function hexToRgb(hex) {
  let h = String(hex || '#000').replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// Тени у цветов окрашены, а не серые: смешиваем с тёплым сливовым тоном
const SHADOW_TINT = '#3E2A36';

function palette(hex, center) {
  const light = luminance(hex) > 0.8;
  return {
    base: hex,
    light: mix(hex, '#ffffff', 0.35),
    lighter: mix(hex, '#ffffff', 0.62),
    mid: mix(hex, SHADOW_TINT, light ? 0.08 : 0.12),
    dark: mix(hex, SHADOW_TINT, light ? 0.2 : 0.3),
    darker: mix(hex, SHADOW_TINT, light ? 0.34 : 0.5),
    line: mix(hex, SHADOW_TINT, light ? 0.3 : 0.45),
    center: center || null,
  };
}

const GREEN = { leaf: '#5F8B4C', leafDark: '#3F6534', leafLight: '#86AD6E', stem: '#5A7F44', stemDark: '#3D5B2E' };

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed) {
  let a = typeof seed === 'string' ? hashStr(seed) : seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n) => (Math.round(n * 10) / 10).toString();
const f2 = (n) => (Math.round(n * 100) / 100).toString();
const DEG = Math.PI / 180;

function polar(r, angDeg, cx = 0, cy = 0) {
  const a = (angDeg - 90) * DEG; // 0° = вверх
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// Сглаженный замкнутый контур через точки (Catmull-Rom -> Безье)
function smoothClosed(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f2(c1x)},${f2(c1y)} ${f2(c2x)},${f2(c2y)} ${f2(p2[0])},${f2(p2[1])}`;
  }
  return d + 'Z';
}

// Сглаженная открытая линия
function smoothOpen(pts, tension = 1) {
  let d = `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f2(c1x)},${f2(c1y)} ${f2(c2x)},${f2(c2y)} ${f2(p2[0])},${f2(p2[1])}`;
  }
  return d;
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fmtMoney(n, currency) {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return s + ' ' + (currency || '₸');
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function uid(prefix) { return (prefix || 'bb') + Math.random().toString(36).slice(2, 8); }

/* ===== i18n.js ===== */
/* ---------- Тексты интерфейса: русский и казахский ---------- */
const I18N = {
  ru: {
    steps: ['Цветы', 'Упаковка', 'Каталог', 'Примерка', 'Заказ'],
    loading: 'Загружаем каталог…',
    loadError: 'Не удалось загрузить каталог: {msg}',
    flowersTitle: 'Выберите цветы',
    flowersHint: 'Нажмите на оттенок и укажите количество. Сорта и цвета можно смешивать.',
    filterAll: 'Все', filterMain: 'Основные', filterAccent: 'Акцентные', filterFiller: 'Зелень',
    perStem: 'за шт.',
    inBouquet: 'в букете',
    more: 'Ещё',
    less: 'Меньше',
    addOne: 'Добавить: {name}',
    removeOne: 'Убрать: {name}',
    composition: 'Состав букета',
    emptyStage: 'Добавьте цветы — букет появится здесь',
    size: '≈ {w} × {h} см',
    sizeLabel: 'Размер с упаковкой',
    stems: '{n} шт.',
    oddHint: 'Для подарка принято нечётное число цветов.',
    oddAdd: 'Добавить ещё один',
    clear: 'Очистить',
    resetCart: 'Очистить корзину ({n} шт.)',
    remove: 'Убрать',
    wrapTitle: 'Упаковка',
    wrapHint: 'Бумага задаёт характер букета, плёнка защищает цветы и добавляет блеск.',
    paper: 'Бумага', film: 'Плёнка',
    noPaper: 'Без бумаги', noFilm: 'Без плёнки',
    ribbonNote: 'Лента подбирается к бумаге',
    matchExactTitle: 'Такой букет есть в каталоге',
    matchExactText: 'Флорист собирает его каждый день — можно заказать сразу.',
    matchNoneTitle: 'Соберём букет по вашему составу',
    matchNoneText: 'Готового букета с таким составом в каталоге нет. Флорист соберёт его вручную — как на эскизе.',
    catalogPrice: 'Цена в каталоге',
    yourPrice: 'По составу',
    chooseCatalog: 'Выбрать этот букет',
    chosenCatalog: 'Выбран букет из каталога',
    similarTitle: 'Похожие готовые букеты',
    similarText: 'Можно взять их состав за основу и изменить.',
    takeComposition: 'Взять этот состав',
    matchPct: 'совпадение {p}%',
    aiTitle: 'Реалистичное фото букета',
    aiText: 'Нейросеть нарисует фото только из выбранных цветов, бумаги и плёнки — без лишних растений.',
    aiButton: 'Создать фото',
    aiSoon: 'Фото от нейросети появится, когда магазин подключит генерацию.',
    aiWorking: 'Рисуем фото… обычно это занимает до минуты',
    aiError: 'Фото не получилось: {msg}. Попробуйте ещё раз.',
    aiPrompt: 'Промпт для нейросети',
    sketchNote: 'Эскиз показывает состав и пропорции. Живые цветы отличаются оттенками и формой.',
    tryTitle: 'Примерьте букет',
    tryHint: 'Укажите рост человека, которому дарите, — и увидите, как букет будет смотреться у него в руках.',
    woman: 'Женщина', man: 'Мужчина',
    height: 'Рост', cm: 'см',
    build: 'Телосложение', slim: 'Худощавое', regular: 'Среднее', plus: 'Плотное',
    pose: 'Как держит букет',
    poses: { front: 'Перед собой', cradle: 'На сгибе руки', side: 'В опущенной руке', present: 'Вручает' },
    tryInfo: 'Букет ≈ {w} × {h} см, рост {H} см',
    orderTitle: 'Оформление заказа',
    orderHint: 'Флорист перезвонит, чтобы подтвердить состав, время и оплату.',
    name: 'Ваше имя', phone: 'Телефон',
    delivery: 'Получение', deliver: 'Доставка', pickup: 'Самовывоз',
    address: 'Адрес доставки',
    date: 'Дата и время',
    card: 'Текст открытки',
    cardPh: 'Необязательно',
    comment: 'Комментарий',
    submit: 'Отправить заказ',
    sending: 'Отправляем…',
    sentTitle: 'Заказ отправлен',
    sentText: 'Флорист свяжется с вами по номеру {phone}, чтобы подтвердить заказ.',
    tooMany: 'Слишком много заказов подряд. Подождите 10 минут и попробуйте снова.',
    sendError: 'Заказ не отправился: {msg}. Позвоните нам или напишите в WhatsApp.',
    whatsapp: 'Написать в WhatsApp',
    newOrder: 'Собрать новый букет',
    needName: 'Укажите имя',
    needPhone: 'Укажите телефон',
    needAddress: 'Укажите адрес',
    needFlowers: 'Сначала добавьте хотя бы один цветок',
    lineFlowers: 'Цветы', lineWrap: 'Упаковка', lineService: 'Работа флориста', total: 'Итого',
    next: ['К упаковке', 'Проверить каталог', 'Примерить', 'К заказу'],
    back: 'Назад',
    credits: 'Фото цветов: Wikimedia Commons, свободные лицензии',
    waGreeting: 'Здравствуйте! Хочу заказать букет:',
    waWrap: 'Упаковка',
    waSize: 'Размер',
    waTotal: 'Итого',
    waCatalog: 'Букет из каталога',
  },
  kk: {
    steps: ['Гүлдер', 'Орау', 'Каталог', 'Өлшеп көру', 'Тапсырыс'],
    loading: 'Каталог жүктелуде…',
    loadError: 'Каталог жүктелмеді: {msg}',
    flowersTitle: 'Гүлдерді таңдаңыз',
    flowersHint: 'Реңкін басып, санын көрсетіңіз. Түрлері мен түстерін араластыруға болады.',
    filterAll: 'Барлығы', filterMain: 'Негізгі', filterAccent: 'Қосымша', filterFiller: 'Көк шөп',
    perStem: 'данасы',
    inBouquet: 'гүлшоқта',
    more: 'Көбірек',
    less: 'Азырақ',
    addOne: 'Қосу: {name}',
    removeOne: 'Алу: {name}',
    composition: 'Гүлшоқ құрамы',
    emptyStage: 'Гүл қосыңыз — гүлшоқ осында пайда болады',
    size: '≈ {w} × {h} см',
    sizeLabel: 'Орамымен өлшемі',
    stems: '{n} дана',
    oddHint: 'Сыйлыққа гүлдің тақ санын беру қабылданған.',
    oddAdd: 'Тағы біреуін қосу',
    clear: 'Тазалау',
    resetCart: 'Себетті тазалау ({n} дана)',
    remove: 'Алып тастау',
    wrapTitle: 'Орау',
    wrapHint: 'Қағаз гүлшоққа мінез береді, пленка гүлдерді қорғап, жылтыр қосады.',
    paper: 'Қағаз', film: 'Пленка',
    noPaper: 'Қағазсыз', noFilm: 'Пленкасыз',
    ribbonNote: 'Лента қағазға сай таңдалады',
    matchExactTitle: 'Мұндай гүлшоқ каталогта бар',
    matchExactText: 'Флорист оны күн сайын жинайды — бірден тапсырыс беруге болады.',
    matchNoneTitle: 'Гүлшоқты сіздің құрамыңыз бойынша жинаймыз',
    matchNoneText: 'Каталогта мұндай құрамды дайын гүлшоқ жоқ. Флорист оны эскиздегідей қолмен жинайды.',
    catalogPrice: 'Каталогтағы бағасы',
    yourPrice: 'Құрамы бойынша',
    chooseCatalog: 'Осы гүлшоқты таңдау',
    chosenCatalog: 'Каталогтан гүлшоқ таңдалды',
    similarTitle: 'Ұқсас дайын гүлшоқтар',
    similarText: 'Олардың құрамын негізге алып, өзгертуге болады.',
    takeComposition: 'Осы құрамды алу',
    matchPct: '{p}% сәйкес',
    aiTitle: 'Гүлшоқтың шынайы суреті',
    aiText: 'Нейросеть тек таңдалған гүлдерден, қағаз бен пленкадан сурет салады — артық өсімдіксіз.',
    aiButton: 'Сурет жасау',
    aiSoon: 'Дүкен генерацияны қосқанда нейросеть суреті пайда болады.',
    aiWorking: 'Сурет салынуда… әдетте бір минутқа дейін',
    aiError: 'Сурет шықпады: {msg}. Қайталап көріңіз.',
    aiPrompt: 'Нейросетке арналған промпт',
    sketchNote: 'Эскиз құрам мен пропорцияны көрсетеді. Тірі гүлдердің реңі мен пішіні өзгеше болуы мүмкін.',
    tryTitle: 'Гүлшоқты өлшеп көріңіз',
    tryHint: 'Сыйлайтын адамның бойын көрсетіңіз — гүлшоқ оның қолында қалай көрінетінін көресіз.',
    woman: 'Әйел', man: 'Ер адам',
    height: 'Бойы', cm: 'см',
    build: 'Дене бітімі', slim: 'Арық', regular: 'Орташа', plus: 'Толық',
    pose: 'Гүлшоқты қалай ұстайды',
    poses: { front: 'Алдында', cradle: 'Білегіне сүйеп', side: 'Түсірілген қолында', present: 'Сыйлап тұр' },
    tryInfo: 'Гүлшоқ ≈ {w} × {h} см, бойы {H} см',
    orderTitle: 'Тапсырыс беру',
    orderHint: 'Флорист құрамын, уақытын және төлемін растау үшін хабарласады.',
    name: 'Атыңыз', phone: 'Телефон',
    delivery: 'Алу тәсілі', deliver: 'Жеткізу', pickup: 'Өзі алып кету',
    address: 'Жеткізу мекенжайы',
    date: 'Күні мен уақыты',
    card: 'Ашықхат мәтіні',
    cardPh: 'Міндетті емес',
    comment: 'Пікір',
    submit: 'Тапсырысты жіберу',
    sending: 'Жіберілуде…',
    sentTitle: 'Тапсырыс жіберілді',
    sentText: 'Флорист тапсырысты растау үшін {phone} нөміріне хабарласады.',
    tooMany: 'Тапсырыс тым жиі жіберілді. 10 минуттан кейін қайталап көріңіз.',
    sendError: 'Тапсырыс жіберілмеді: {msg}. Бізге қоңырау шалыңыз немесе WhatsApp-қа жазыңыз.',
    whatsapp: 'WhatsApp-қа жазу',
    newOrder: 'Жаңа гүлшоқ жинау',
    needName: 'Атыңызды жазыңыз',
    needPhone: 'Телефонды жазыңыз',
    needAddress: 'Мекенжайды жазыңыз',
    needFlowers: 'Алдымен кем дегенде бір гүл қосыңыз',
    lineFlowers: 'Гүлдер', lineWrap: 'Орау', lineService: 'Флорист жұмысы', total: 'Барлығы',
    next: ['Орауға', 'Каталогты тексеру', 'Өлшеп көру', 'Тапсырысқа'],
    back: 'Артқа',
    credits: 'Гүл суреттері: Wikimedia Commons, еркін лицензиялар',
    waGreeting: 'Сәлеметсіз бе! Гүлшоққа тапсырыс бергім келеді:',
    waWrap: 'Орау',
    waSize: 'Өлшемі',
    waTotal: 'Барлығы',
    waCatalog: 'Каталогтағы гүлшоқ',
  },
};

function tr(lang, key, vars) {
  const dict = I18N[lang] || I18N.ru;
  let s = dict[key] != null ? dict[key] : I18N.ru[key];
  if (typeof s === 'string' && vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return s;
}

/* ===== data.js ===== */
/* ---------- Данные: каталог (локальный JSON или Supabase) и отправка заказов ---------- */

function resolveUrl(path, base) {
  if (!path) return null;
  if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
  return (base || '') + path;
}

function L(obj, lang) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.ru || obj.en || Object.values(obj)[0] || '';
}

function normalizeCatalog(raw, assetsBase) {
  const cat = {
    currency: raw.currency || '₸',
    serviceFee: raw.serviceFee || 0,
    flowers: (raw.flowers || []).map((f) => ({
      ...f,
      group: f.group || 'main',
      render: f.render || 'rose',
      headCm: +f.headCm || 6,
      stemCm: +f.stemCm || 50,
      price: +f.price || 0,
      photo: resolveUrl(f.photo, assetsBase),
      colors: (f.colors && f.colors.length ? f.colors : [{ id: 'default', hex: '#E35D84', name: { ru: 'Стандарт' } }])
        .map((c) => ({ ...c, sprite: resolveUrl(c.sprite, assetsBase), thumb: resolveUrl(c.thumb, assetsBase) })),
    })),
    papers: (raw.papers || []).map((p) => ({ ...p, price: +p.price || 0, img: resolveUrl(p.img, assetsBase) })),
    ribbonImg: resolveUrl(raw.ribbonImg, assetsBase),
    ribbonKnot: raw.ribbonKnot,
    ribbonAspect: raw.ribbonAspect,
    mannequins: raw.mannequins ? Object.fromEntries(Object.entries(raw.mannequins).map(([k, m]) => [k, { ...m, src: resolveUrl(m.src, assetsBase) }])) : null,
    films: (raw.films || []).map((p) => ({ ...p, price: +p.price || 0 })),
    bouquets: (raw.bouquets || []).map((b) => ({ ...b, photo: resolveUrl(b.photo, assetsBase), price: +b.price || 0 })),
  };
  cat.flowerMap = {};
  cat.colorMap = {};
  cat.flowers.forEach((f) => {
    cat.flowerMap[f.id] = f;
    cat.colorMap[f.id] = {};
    f.colors.forEach((c) => (cat.colorMap[f.id][c.id] = c));
  });
  cat.paperMap = {};
  cat.papers.forEach((p) => (cat.paperMap[p.id] = p));
  cat.filmMap = {};
  cat.films.forEach((p) => (cat.filmMap[p.id] = p));
  return cat;
}

/* ---- Supabase (REST, без SDK) ---- */
function sbHeaders(sb) {
  const h = { apikey: sb.anonKey, 'Content-Type': 'application/json' };
  // старый anon-ключ (JWT) идёт и в Authorization; новый sb_publishable_ — только в apikey
  if (/^eyJ/.test(sb.anonKey)) h.Authorization = 'Bearer ' + sb.anonKey;
  return h;
}
async function sbGet(sb, path) {
  const opts = { headers: sbHeaders(sb) };
  // приостановленная база может не отвечать — не ждём дольше 6 секунд
  if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) opts.signal = AbortSignal.timeout(6000);
  const r = await fetch(sb.url.replace(/\/$/, '') + '/rest/v1/' + path, opts);
  if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
  return r.json();
}
const names = (row, key) => ({ ru: row[key + '_ru'], kk: row[key + '_kk'] || row[key + '_ru'], en: row[key + '_en'] || row[key + '_ru'] });

async function loadFromSupabase(sb) {
  const [flowers, papers, films, bouquets, settings] = await Promise.all([
    sbGet(sb, 'flowers?select=*,flower_colors(*)&active=eq.true&order=sort.asc'),
    sbGet(sb, 'papers?select=*&active=eq.true&order=sort.asc'),
    sbGet(sb, 'films?select=*&active=eq.true&order=sort.asc'),
    sbGet(sb, 'bouquets?select=*,bouquet_items(*)&active=eq.true&order=sort.asc'),
    sbGet(sb, 'shop_settings?select=*').catch(() => []),
  ]);
  const st = {};
  settings.forEach((s) => (st[s.key] = s.value));
  return {
    currency: st.currency || '₸',
    serviceFee: +st.service_fee || 0,
    flowers: flowers.map((f) => ({
      id: f.id, group: f.grp, render: f.render, name: names(f, 'name'), note: names(f, 'note'),
      headCm: f.head_cm, stemCm: f.stem_cm, price: f.price, photo: f.photo_url,
      colors: (f.flower_colors || []).filter((c) => c.active !== false).sort((a, b) => (a.sort || 0) - (b.sort || 0))
        .map((c) => ({ id: c.color_key, hex: c.hex, center: c.center_hex || undefined, sprite: c.sprite_url || null, thumb: c.sprite_url ? c.sprite_url.replace('/sprites/', '/thumbs/') : null, name: names(c, 'name') })),
    })),
    papers: papers.map((p) => ({ id: p.id, texture: p.texture, color: p.color, ribbon: p.ribbon, price: p.price, img: p.texture_url || null, name: names(p, 'name') })),
    ribbonImg: DEFAULT_CATALOG.ribbonImg, ribbonKnot: DEFAULT_CATALOG.ribbonKnot, ribbonAspect: DEFAULT_CATALOG.ribbonAspect, mannequins: DEFAULT_CATALOG.mannequins,
    films: films.map((p) => ({ id: p.id, style: p.style, price: p.price, name: names(p, 'name') })),
    bouquets: bouquets.map((b) => ({
      id: b.id, price: b.price, photo: b.photo_url, paper: b.paper_id, film: b.film_id, name: names(b, 'name'),
      items: (b.bouquet_items || []).map((i) => ({ flower: i.flower_id, color: i.color_key, qty: i.qty })),
    })),
  };
}

async function loadCatalog(config) {
  let raw;
  if (config.catalog) raw = config.catalog;
  else if (config.supabase && config.supabase.url && config.supabase.anonKey) {
    try {
      raw = await loadFromSupabase(config.supabase);
      if (!raw.flowers.length) throw new Error('empty catalog');
    } catch (e) {
      console.warn('BouquetBuilder: база недоступна, показан встроенный каталог.', e);
      raw = DEFAULT_CATALOG;
    }
  }
  else if (config.catalogUrl) {
    const r = await fetch(config.catalogUrl);
    if (!r.ok) throw new Error('catalog ' + r.status);
    raw = await r.json();
  } else raw = DEFAULT_CATALOG;
  const cat = normalizeCatalog(raw, config.assetsBase);
  if (config.currency) cat.currency = config.currency;
  if (config.serviceFee != null) cat.serviceFee = config.serviceFee;
  return cat;
}

async function submitOrder(config, order, hostEl) {
  const result = { saved: false, id: null };
  if (config.supabase && config.supabase.url && config.supabase.anonKey) {
    const sb = config.supabase;
    const row = {
      customer_name: order.customer.name,
      phone: order.customer.phone,
      delivery_type: order.customer.delivery,
      address: order.customer.address || null,
      delivery_at: order.customer.date || null,
      card_text: order.customer.card || null,
      comment: order.customer.comment || null,
      items: order.items,
      paper_id: order.paper ? order.paper.id : null,
      film_id: order.film ? order.film.id : null,
      catalog_bouquet_id: order.catalogBouquetId || null,
      total: order.total,
      meta: { dims: order.dims, preview: order.person, lang: order.lang, source: location.href },
    };
    const r = await fetch(sb.url.replace(/\/$/, '') + '/rest/v1/orders', {
      method: 'POST',
      headers: { ...sbHeaders(sb), Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!r.ok) throw new Error('Supabase ' + r.status + ': ' + (await r.text()));
    result.saved = true;
  }
  if (config.orderEndpoint) {
    const r = await fetch(config.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
    if (!r.ok) throw new Error('Order endpoint ' + r.status);
    result.saved = true;
  }
  if (typeof config.onOrder === 'function') {
    await config.onOrder(order);
    result.saved = true;
  }
  if (hostEl) hostEl.dispatchEvent(new CustomEvent('bouquet:order', { detail: order, bubbles: true }));
  return result;
}

/* ===== core.js ===== */
/* ---------- Логика: цена, поиск в каталоге, промпт для нейросети ---------- */

function cleanItems(items) {
  return (items || []).filter((i) => i && i.qty > 0);
}

function compKey(items) {
  const m = {};
  cleanItems(items).forEach((i) => {
    const k = i.flower + ':' + i.color;
    m[k] = (m[k] || 0) + i.qty;
  });
  return Object.keys(m).sort().map((k) => k + ':' + m[k]).join('|');
}

function priceOf(sel, cat) {
  const items = cleanItems(sel.items);
  let flowers = 0;
  const lines = items.map((i) => {
    const f = cat.flowerMap[i.flower];
    const sum = f ? f.price * i.qty : 0;
    flowers += sum;
    return { ...i, unit: f ? f.price : 0, sum };
  });
  const paper = sel.paper && cat.paperMap[sel.paper] ? cat.paperMap[sel.paper].price : 0;
  const film = sel.film && cat.filmMap[sel.film] ? cat.filmMap[sel.film].price : 0;
  const service = items.length ? cat.serviceFee : 0;
  return { lines, flowers, wrap: paper + film, service, total: flowers + paper + film + service };
}

function stemsCount(items, cat, withFillers) {
  return cleanItems(items).reduce((a, i) => {
    const f = cat.flowerMap[i.flower];
    if (!withFillers && f && f.group === 'filler') return a;
    return a + i.qty;
  }, 0);
}

/* Совпадение с готовыми букетами.
 * exact — тот же состав (цветы, оттенки, количество), та же бумага и плёнка.
 * similar — взвешенное сходство состава + бонус за упаковку. */
function findMatches(sel, cat) {
  const A = {}, Af = {};
  cleanItems(sel.items).forEach((i) => {
    A[i.flower + ':' + i.color] = (A[i.flower + ':' + i.color] || 0) + i.qty;
    Af[i.flower] = (Af[i.flower] || 0) + i.qty;
  });
  const key = compKey(sel.items);
  const res = [];
  let exact = null;
  if (!key) return { exact, similar: [] };
  cat.bouquets.forEach((b) => {
    const B = {}, Bf = {};
    b.items.forEach((i) => {
      B[i.flower + ':' + i.color] = (B[i.flower + ':' + i.color] || 0) + i.qty;
      Bf[i.flower] = (Bf[i.flower] || 0) + i.qty;
    });
    const jac = (X, Y) => {
      let num = 0, den = 0;
      new Set([...Object.keys(X), ...Object.keys(Y)]).forEach((k) => {
        num += Math.min(X[k] || 0, Y[k] || 0);
        den += Math.max(X[k] || 0, Y[k] || 0);
      });
      return den ? num / den : 0;
    };
    const jc = jac(A, B), jf = jac(Af, Bf);
    const samePaper = (b.paper || null) === (sel.paper || null);
    const sameFilm = (b.film || null) === (sel.film || null);
    const score = 0.55 * jc + 0.25 * jf + 0.12 * (samePaper ? 1 : 0) + 0.08 * (sameFilm ? 1 : 0);
    if (key === compKey(b.items) && samePaper && sameFilm) exact = b;
    else res.push({ b, score });
  });
  res.sort((x, y) => y.score - x.score);
  return { exact, similar: res.filter((r) => r.score >= 0.3).slice(0, 3) };
}

/* Промпт для генерации фото. Главное правило: только выбранные позиции, реальные пропорции. */
function buildAIPrompt(sel, cat, dims) {
  const items = cleanItems(sel.items);
  const total = items.reduce((a, i) => a + i.qty, 0);
  const lines = items.map((i) => {
    const f = cat.flowerMap[i.flower];
    const c = (cat.colorMap[i.flower] || {})[i.color] || f.colors[0];
    const size = f.group === 'filler' ? `each sprig about ${f.headCm} cm` : `flower head about ${f.headCm} cm across`;
    return `- exactly ${i.qty} stem${i.qty > 1 ? 's' : ''} of ${L(f.name, 'en')}, color: ${L(c.name, 'en')} (${c.hex}), ${size}`;
  });
  const paper = sel.paper ? cat.paperMap[sel.paper] : null;
  const film = sel.film ? cat.filmMap[sel.film] : null;
  const hasGreen = items.some((i) => (cat.flowerMap[i.flower] || {}).group === 'filler');
  const p = [];
  p.push('Photorealistic product photograph of ONE hand-tied florist bouquet, made by a real flower shop.');
  p.push('');
  p.push(`FLOWERS — use ONLY the following, with exactly these counts (${total} stems in total):`);
  p.push(...lines);
  p.push('Do not add any other flower, bud, leaf, greenery, filler, berry, branch, feather or decoration that is not in this list.');
  if (!hasGreen) p.push('There is NO greenery in this bouquet: only the listed flowers and their own stems.');
  p.push('');
  if (paper) p.push(`WRAPPING: ${L(paper.name, 'en')} (${paper.color}), several sheets folded around the bouquet in Korean florist style, open at the top so the flower heads are fully visible.`);
  else p.push('WRAPPING: no wrapping paper; the stems are visible and tied together.');
  if (film) p.push(`OUTER LAYER: ${L(film.name, 'en')} over the ${paper ? 'paper' : 'stems'}.`);
  else p.push('OUTER LAYER: none, no cellophane or film.');
  p.push(`RIBBON: a satin ribbon bow at the binding point, color ${paper ? paper.ribbon : '#E9E2D6'}.`);
  p.push('');
  if (dims) p.push(`SIZE: the bouquet is about ${dims.width} cm wide and ${dims.height} cm tall including stems. All flowers are true to life size.`);
  p.push('PHOTO: the bouquet stands upright, centered, front view from slightly above, whole bouquet in frame including the stem ends, plain light neutral studio background, soft daylight, natural true colors, sharp focus.');
  p.push('No people, no hands, no vase, no text, no logo.');
  const negative = 'extra flowers, other flower species, greenery or leaves that are not listed, fillers, berries, artificial or plastic flowers, illustration, drawing, cartoon, 3d render, CGI, painting, text, watermark, logo, people, hands, vase, several bouquets, blurry, deformed petals, oversaturated colors';
  return { prompt: p.join('\n'), negative };
}

async function generateAIImage(config, sel, cat, dims) {
  const ai = config.ai || {};
  const { prompt, negative } = buildAIPrompt(sel, cat, dims);
  if (typeof ai.generate === 'function') return ai.generate({ prompt, negative, selection: sel });
  if (!ai.endpoint) throw new Error('AI not configured');
  const headers = { 'Content-Type': 'application/json' };
  if (config.supabase && config.supabase.anonKey) {
    headers.apikey = config.supabase.anonKey;
    headers.Authorization = 'Bearer ' + config.supabase.anonKey;
  }
  const r = await fetch(ai.endpoint, { method: 'POST', headers, body: JSON.stringify({ prompt, negative_prompt: negative, selection: sel }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const data = await r.json();
  return data.image || data.url || data.imageUrl;
}

/* ===== render-flowers.js ===== */
/* ---------- Отрисовка бутонов (SVG) ----------
 * Каждый бутон рисуется в своей системе координат: центр (0,0), диаметр ≈ 100.
 * 'face'  — вид спереди (сплющивается по нормали купола)
 * 'side'  — вид сбоку (тюльпан, калла): «верх» направлен наружу купола
 * 'sprig' — ветка (эвкалипт), 'cloud' — облако (гипсофила)
 */

function pBroad(L, W) {
  return `M0,0C${f1(W * 0.95)},${f1(-L * 0.12)} ${f1(W * 1.12)},${f1(-L * 0.86)} 0,${f1(-L)}C${f1(-W * 1.12)},${f1(-L * 0.86)} ${f1(-W * 0.95)},${f1(-L * 0.12)} 0,0Z`;
}
function pPoint(L, W) {
  return `M0,0C${f1(W)},${f1(-L * 0.22)} ${f1(W * 0.85)},${f1(-L * 0.68)} 0,${f1(-L)}C${f1(-W * 0.85)},${f1(-L * 0.68)} ${f1(-W)},${f1(-L * 0.22)} 0,0Z`;
}
function pNarrow(L, W) {
  return `M0,0C${f1(W)},${f1(-L * 0.1)} ${f1(W)},${f1(-L * 0.93)} 0,${f1(-L)}C${f1(-W)},${f1(-L * 0.93)} ${f1(-W)},${f1(-L * 0.1)} 0,0Z`;
}
function pRuffle(L, W, rnd, bumps = 4, depth = 0.07) {
  const pts = [[0, 0], [-W * 0.72, -L * 0.26], [-W, -L * 0.6]];
  const n = bumps * 2;
  for (let i = 1; i < n; i++) {
    const t = i / n, a = Math.PI * (1 - t);
    const k = i % 2 ? 1 + depth * (0.6 + rnd() * 0.8) : 1 - depth * 0.4;
    pts.push([Math.cos(a) * W * k, -L * 0.6 - Math.sin(a) * L * 0.4 * k]);
  }
  pts.push([W, -L * 0.6], [W * 0.72, -L * 0.26]);
  return smoothClosed(pts, 0.85);
}
function pathAt(d, ang, r0, fill, stroke, sw, extra) {
  return `<path d="${d}" transform="rotate(${f1(ang)})${r0 ? ` translate(0,${f1(-r0)})` : ''}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra || ''}/>`;
}
function radialGrad(id, stops, r = 50, cx = 0, cy = 0) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">${stops
    .map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`)
    .join('')}</radialGradient>`;
}
function leaf(len, w, ang, x, y, col) {
  const d = `M0,0C${f1(w)},${f1(-len * 0.3)} ${f1(w * 0.8)},${f1(-len * 0.75)} 0,${f1(-len)}C${f1(-w * 0.8)},${f1(-len * 0.75)} ${f1(-w)},${f1(-len * 0.3)} 0,0Z`;
  return `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})"><path d="${d}" fill="${col || GREEN.leaf}" stroke="${GREEN.leafDark}" stroke-width=".8"/><path d="M0,0L0,${f1(-len * 0.9)}" stroke="${GREEN.leafDark}" stroke-width=".6" opacity=".6"/></g>`;
}

/* ---- Роза ---- */
function drawRose(c, rnd, id) {
  let s = radialGrad(id + 'g', [[0, c.darker], [0.5, c.dark], [1, c.base]], 34);
  const rot = rnd() * 72;
  for (let i = 0; i < 5; i++) {
    const a = rot + i * 72 + (rnd() - 0.5) * 12;
    s += pathAt(pBroad(46 + rnd() * 5, 26), a, 1, c.base, c.line, 0.9);
    s += `<path d="M-15,-38Q0,-49 15,-38" transform="rotate(${f1(a)})" fill="none" stroke="${c.lighter}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = rot + 36 + i * 72 + (rnd() - 0.5) * 14;
    s += pathAt(pBroad(36 + rnd() * 4, 21), a, 1, c.mid, c.line, 0.8);
  }
  s += `<circle r="26" fill="url(#${id}g)"/>`;
  let r = 25, a = rot;
  for (let k = 0; k < 7; k++) {
    const off = r * 0.2;
    const [ox, oy] = polar(off, a);
    const col = mix(c.dark, c.darker, k / 6);
    s += `<circle cx="${f1(ox)}" cy="${f1(oy)}" r="${f1(r)}" fill="${col}" stroke="${c.light}" stroke-width="${f1(1.4 - k * 0.12)}" stroke-opacity=".55"/>`;
    // светлый загнутый край лепестка
    const p1 = polar(r * 0.96, a + 120, ox, oy), p2 = polar(r * 0.96, a + 240, ox, oy);
    s += `<path d="M${f1(p1[0])},${f1(p1[1])}A${f1(r)},${f1(r)} 0 0 1 ${f1(p2[0])},${f1(p2[1])}" fill="none" stroke="${c.lighter}" stroke-width="${f1(2 - k * 0.2)}" stroke-linecap="round" opacity=".45"/>`;
    r *= 0.76; a += 137;
  }
  return s;
}

function drawSprayRose(c, rnd, id) {
  let s = '';
  s += leaf(20, 8, -150, -10, 10) + leaf(18, 7, 140, 12, 12) + leaf(16, 6, 30, 24, -20);
  const heads = [[-14, 8, 0.48], [16, 4, 0.45], [0, -16, 0.5], [-26, -14, 0.36], [24, -24, 0.3]];
  heads.forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${drawRose(c, rnd, id + 'r' + i)}</g>`;
  });
  // бутон
  s += `<g transform="translate(-30,22) rotate(-35)"><ellipse rx="5" ry="8" fill="${c.dark}"/><path d="M-5,2Q0,10 5,2L3,9Q0,12 -3,9Z" fill="${GREEN.leaf}"/></g>`;
  return s;
}

/* ---- Пион ---- */
function drawPeony(c, rnd, id) {
  let s = radialGrad(id + 'g', [[0, c.dark], [0.6, c.mid], [1, c.base]], 40);
  const rot = rnd() * 40;
  for (let i = 0; i < 8; i++) s += pathAt(pRuffle(48 + rnd() * 3, 22, rnd, 4, 0.07), rot + i * 45 + rnd() * 8, 0, c.base, c.line, 0.7);
  s += `<circle r="34" fill="url(#${id}g)" opacity=".55"/>`;
  for (let i = 0; i < 10; i++) s += pathAt(pRuffle(38 + rnd() * 3, 16, rnd, 3, 0.09), rot + 18 + i * 36 + rnd() * 10, 0, c.light, c.line, 0.6);
  for (let i = 0; i < 12; i++) s += pathAt(pRuffle(27 + rnd() * 3, 11, rnd, 3, 0.1), rot + 7 + i * 30 + rnd() * 10, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 12; i++) s += pathAt(pRuffle(17 + rnd() * 3, 7, rnd, 2, 0.12), rot + i * 30 + rnd() * 14, 0, c.mid, c.line, 0.5);
  for (let i = 0; i < 7; i++) s += pathAt(pBroad(9 + rnd() * 2, 5), rot + i * 51, 0, c.dark, c.line, 0.4);
  // световые блики на краях
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60 + 20;
    s += `<path d="M-10,-41Q0,-47 10,-41" transform="rotate(${f1(a)})" stroke="${c.lighter}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>`;
  }
  return s;
}

/* ---- Ранункулюс ---- */
function drawRanunculus(c, rnd, id) {
  let s = `<circle r="49" fill="${c.mid}"/>`;
  const radii = [49, 43, 37, 31.5, 26.5, 22, 17.5, 13.5, 10, 7];
  radii.forEach((R, k) => {
    const L = R * 0.55, W = L * 0.78;
    const n = Math.max(5, Math.round((2 * Math.PI * (R - L * 0.5)) / (W * 1.55)));
    const off = rnd() * 360;
    const fill = k % 2 ? c.base : c.light;
    for (let i = 0; i < n; i++) s += pathAt(pBroad(L, W), off + (i * 360) / n, R - L, mix(fill, c.dark, k * 0.03), c.line, 0.55);
  });
  s += `<circle r="4.5" fill="${luminance(c.base) > 0.55 ? '#7E9B4F' : c.darker}"/>`;
  return s;
}

/* ---- Эустома ---- */
function eustomaBloom(c, rnd, id) {
  let s = '';
  const rot = rnd() * 72;
  for (let i = 0; i < 5; i++) s += pathAt(pBroad(46, 30), rot + i * 72, 0, i % 2 ? c.base : c.mid, c.line, 0.8);
  for (let i = 0; i < 5; i++) {
    s += `<path d="M-6,-12Q4,-30 -4,-44" transform="rotate(${f1(rot + i * 72 + 14)})" stroke="${c.dark}" stroke-width="1" fill="none" opacity=".5"/>`;
  }
  s += radialGrad(id + 'g', [[0, '#D8E6A8'], [0.6, c.light], [1, c.base, 0]], 22);
  s += `<circle r="22" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 5; i++) {
    const [x, y] = polar(7, rot + i * 72 + 36);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="#B8C56A" stroke-width="1.2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#E6C64A"/>`;
  }
  s += `<circle r="3" fill="#9DB35A"/>`;
  return s;
}
function drawEustoma(c, rnd, id) {
  let s = leaf(22, 7, -140, -8, 14) + leaf(20, 6, 150, 10, 14);
  s += `<g transform="translate(-6,4) scale(.72)">${eustomaBloom(c, rnd, id + 'a')}</g>`;
  s += `<g transform="translate(24,-20) scale(.42)">${eustomaBloom(c, rnd, id + 'b')}</g>`;
  // закрученные бутоны
  [[-30, -22, -30], [10, -38, 15]].forEach(([x, y, a]) => {
    s += `<g transform="translate(${x},${y}) rotate(${a})"><path d="M0,10C6,4 5,-10 0,-16C-5,-10 -6,4 0,10Z" fill="${c.mid}" stroke="${c.line}" stroke-width=".7"/><path d="M-1,9C3,2 2,-8 0,-15" stroke="${c.dark}" stroke-width=".8" fill="none"/><path d="M-4,8Q0,14 4,8" fill="${GREEN.leaf}"/></g>`;
  });
  return s;
}

/* ---- Гвоздика ---- */
function drawCarnation(c, rnd, id) {
  let s = '';
  const layers = [50, 42, 34, 25, 16];
  layers.forEach((R, k) => {
    const n = 46 - k * 6, pts = [];
    const ph = rnd() * 6;
    for (let j = 0; j < n; j++) {
      const ang = (j / n) * 360;
      const lobe = 1 + 0.07 * Math.sin((ang * DEG) * 6 + ph);
      const rr = R * lobe * (j % 2 ? 0.9 : 1) * (1 + (rnd() - 0.5) * 0.08);
      pts.push(polar(rr, ang));
    }
    const d = 'M' + pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z';
    const fill = k % 2 ? c.mid : c.base;
    s += `<path d="${d}" fill="${mix(fill, c.dark, k * 0.05)}" stroke="${c.line}" stroke-width=".6" stroke-linejoin="round"/>`;
    for (let q = 0; q < 6; q++) {
      const a = rnd() * 360, r1 = R * 0.55, r2 = R * 0.92;
      const p1 = polar(r1, a), p2 = polar(r2, a + 10);
      s += `<path d="M${f1(p1[0])},${f1(p1[1])}L${f1(p2[0])},${f1(p2[1])}" stroke="${c.dark}" stroke-width=".7" opacity=".45"/>`;
    }
  });
  return s;
}

/* ---- Гортензия ---- */
function drawHydrangea(c, rnd, id) {
  let s = `<circle r="47" fill="${c.dark}"/>`;
  const N = 46, florets = [];
  for (let i = 0; i < N; i++) {
    const r = 44 * Math.sqrt((i + 0.5) / N), a = i * 137.508;
    const [x, y] = polar(r, a);
    florets.push([x, y, r]);
  }
  florets.sort((a, b) => b[2] - a[2]);
  florets.forEach(([x, y, r]) => {
    const k = 1 - (r / 44) * 0.25;
    const t = rnd();
    const fill = t < 0.33 ? c.base : t < 0.66 ? c.light : c.mid;
    const rot = rnd() * 90, sz = (8.5 + rnd() * 2) * k;
    s += `<g transform="translate(${f1(x)},${f1(y)}) rotate(${f1(rot)})">`;
    for (let p = 0; p < 4; p++) s += pathAt(pBroad(sz, sz * 0.62), p * 90, 0, fill, c.line, 0.5);
    s += `<circle r="1.3" fill="${c.darker}"/></g>`;
  });
  return s;
}

/* ---- Ромашковые: гербера, подсолнух, ромашка, анемона ---- */
function drawGerbera(c, rnd, id) {
  const ctr = c.center || '#3B2615';
  let s = '';
  const rot = rnd() * 15;
  for (let i = 0; i < 24; i++) s += pathAt(pNarrow(48 + rnd() * 2, 5.6), rot + i * 15, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 22; i++) s += pathAt(pNarrow(36, 4.4), rot + 7 + i * (360 / 22), 0, c.mid, c.line, 0.5);
  s += radialGrad(id + 'g', [[0, mix(ctr, '#ffffff', 0.25)], [0.7, ctr], [1, mix(ctr, '#000', 0.3)]], 16);
  s += `<circle r="16" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 30; i++) {
    const [x, y] = polar(17, i * 12);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.5" fill="${mix(c.base, '#F7D24A', 0.6)}"/>`;
  }
  return s;
}
function drawSunflower(c, rnd, id) {
  const ctr = c.center || '#4A2D14';
  let s = '';
  const rot = rnd() * 16;
  for (let i = 0; i < 22; i++) s += pathAt(pPoint(49, 8.5), rot + i * (360 / 22), 12, c.mid, c.line, 0.6);
  for (let i = 0; i < 22; i++) s += pathAt(pPoint(42, 8), rot + 8 + i * (360 / 22), 12, c.base, c.line, 0.6);
  s += `<circle r="25" fill="${mix(ctr, '#8A5A1E', 0.3)}"/>`;
  s += `<circle r="21" fill="${ctr}"/>`;
  for (let i = 0; i < 90; i++) {
    const r = 20 * Math.sqrt((i + 0.5) / 90), [x, y] = polar(r, i * 137.508);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="${mix(ctr, '#A0702E', 0.45)}"/>`;
  }
  return s;
}
function daisy(c, rnd, id, rays = 18) {
  const ctr = c.center || '#F2C230';
  let s = '';
  const rot = rnd() * 20;
  for (let i = 0; i < rays; i++) s += pathAt(pNarrow(46 + rnd() * 4, 6), rot + (i * 360) / rays + rnd() * 4, 6, c.base, c.line, 0.7);
  s += radialGrad(id + 'g', [[0, mix(ctr, '#ffffff', 0.35)], [0.65, ctr], [1, mix(ctr, '#8A5A10', 0.45)]], 18, -4, -4);
  s += `<circle r="16" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 26; i++) {
    const r = 14 * Math.sqrt((i + 0.5) / 26), [x, y] = polar(r, i * 137.5);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.3" fill="${mix(ctr, '#B07818', 0.4)}" opacity=".7"/>`;
  }
  return s;
}
function drawChamomile(c, rnd, id) {
  let s = '';
  s += `<path d="M0,40C-4,20 -18,6 -24,-6M0,40C2,18 18,4 22,-10M0,40C0,20 2,0 0,-20" stroke="${GREEN.stem}" stroke-width="1.6" fill="none"/>`;
  [[-22, 2, 0.42], [20, -6, 0.4], [-2, -22, 0.44], [-26, -28, 0.3], [24, -34, 0.28], [4, 6, 0.34]].forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${daisy(c, rnd, id + 'd' + i, 16)}</g>`;
  });
  return s;
}
function drawAnemone(c, rnd, id) {
  const ctr = c.center || '#1E1A2B';
  let s = '';
  const rot = rnd() * 60;
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60 + (rnd() - 0.5) * 8;
    s += pathAt(pBroad(47, 27), a, 0, i % 2 ? c.base : c.mid, c.line, 0.8);
    for (let v = -2; v <= 2; v++) s += `<path d="M0,-14Q${v * 4},-30 ${v * 6},-42" transform="rotate(${f1(a)})" stroke="${c.dark}" stroke-width=".6" fill="none" opacity=".35"/>`;
  }
  s += `<circle r="13" fill="${ctr}"/>`;
  s += `<circle r="7" fill="${mix(ctr, '#3A4A7A', 0.35)}"/>`;
  for (let i = 0; i < 34; i++) {
    const r = 14 + rnd() * 5, [x, y] = polar(r, i * 10.6 + rnd() * 4);
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + rnd() * 0.8)}" fill="${ctr}"/>`;
  }
  return s;
}

/* ---- Хризантема (помпон) ---- */
function pompon(c, rnd, id) {
  let s = `<circle r="44" fill="${c.dark}"/>`;
  const rings = [[48, 22, 7], [38, 18, 6], [28, 14, 5], [18, 9, 4]];
  rings.forEach(([R, n, W], k) => {
    const off = rnd() * 30;
    for (let i = 0; i < n; i++) s += pathAt(pBroad(R * 0.6, W), off + (i * 360) / n, R * 0.4, k % 2 ? c.base : c.light, c.line, 0.5);
  });
  s += `<circle r="6" fill="${c.center || mix(c.base, '#9DB35A', 0.4)}"/>`;
  return s;
}
function drawChrysanthemum(c, rnd, id) {
  let s = leaf(20, 9, -130, -18, 20) + leaf(18, 8, 135, 18, 20);
  [[-18, 4, 0.42], [18, 0, 0.4], [0, -22, 0.42], [-28, -26, 0.3], [26, -30, 0.28]].forEach(([x, y, k], i) => {
    s += `<g transform="translate(${x},${y}) scale(${k})">${pompon(c, rnd, id + 'p' + i)}</g>`;
  });
  return s;
}

/* ---- Лилия ---- */
function drawLily(c, rnd, id) {
  let s = '';
  const rot = rnd() * 60;
  const spots = luminance(c.base) < 0.75;
  for (let i = 0; i < 3; i++) s += pathAt(pPoint(50, 15), rot + i * 120, 0, c.mid, c.line, 0.8);
  for (let i = 0; i < 3; i++) s += pathAt(pPoint(48, 13), rot + 60 + i * 120, 0, c.base, c.line, 0.8);
  for (let i = 0; i < 6; i++) {
    const a = rot + i * 60;
    s += `<path d="M0,-6L0,-40" transform="rotate(${f1(a)})" stroke="${c.lighter}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    if (spots) for (let q = 0; q < 6; q++) {
      const [x, y] = polar(10 + rnd() * 20, a + (rnd() - 0.5) * 18);
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.8 + rnd() * 0.9)}" fill="${c.darker}"/>`;
    }
  }
  s += radialGrad(id + 'g', [[0, '#DDE8A0'], [1, '#DDE8A0', 0]], 14);
  s += `<circle r="14" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 6; i++) {
    const a = rot + 30 + i * 60, [x, y] = polar(24, a);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="#C8D28A" stroke-width="1.1"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2" ry="4.2" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="#8E4A1E"/>`;
  }
  s += `<circle r="2.4" fill="#9DB35A"/>`;
  return s;
}

/* ---- Альстромерия ---- */
function alstroBloom(c, rnd) {
  let s = '';
  const rot = rnd() * 60;
  for (let i = 0; i < 3; i++) s += pathAt(pBroad(24, 11), rot + i * 120, 0, c.base, c.line, 0.6);
  for (let i = 0; i < 3; i++) {
    const a = rot + 60 + i * 120;
    s += pathAt(pPoint(21, 7.5), a, 0, i === 0 ? mix(c.base, '#F4C542', 0.55) : c.mid, c.line, 0.6);
    for (let q = 0; q < 4; q++) s += `<path d="M${(q - 1.5) * 1.6},-6L${(q - 1.5) * 2},-${f1(11 + rnd() * 4)}" transform="rotate(${f1(a)})" stroke="#4A2030" stroke-width=".7" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const [x, y] = polar(9, rot + i * 72);
    s += `<line x1="0" y1="0" x2="${f1(x)}" y2="${f1(y)}" stroke="${c.dark}" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="#7A4A2A"/>`;
  }
  return s;
}
function drawAlstroemeria(c, rnd, id) {
  let s = leaf(22, 6, -150, -12, 18) + leaf(20, 6, 155, 12, 18);
  [[-18, 8], [18, 6], [0, -18], [-22, -28], [22, -26]].forEach(([x, y], i) => {
    s += `<g transform="translate(${x},${y}) scale(${i > 2 ? 0.8 : 1})">${alstroBloom(c, rnd)}</g>`;
  });
  return s;
}

/* ---- Орхидея ---- */
function orchidBloom(c, rnd) {
  let s = '';
  s += pathAt(pPoint(22, 9), 0, 0, c.mid, c.line, 0.6);
  s += pathAt(pPoint(20, 8), 145, 0, c.mid, c.line, 0.6);
  s += pathAt(pPoint(20, 8), -145, 0, c.mid, c.line, 0.6);
  s += pathAt(pBroad(23, 16), 72, 0, c.base, c.line, 0.6);
  s += pathAt(pBroad(23, 16), -72, 0, c.base, c.line, 0.6);
  s += `<path d="M-6,3C-9,10 -5,17 0,18C5,17 9,10 6,3Z" fill="${c.darker}"/><ellipse cx="0" cy="5" rx="4" ry="3" fill="#F1C84B"/><circle r="2.6" fill="${c.lighter}"/>`;
  return s;
}
function drawOrchid(c, rnd, id) {
  let s = `<path d="M-40,30C-20,10 0,-8 30,-30" stroke="${GREEN.stem}" stroke-width="1.8" fill="none"/>`;
  s += `<g transform="translate(-22,16)">${orchidBloom(c, rnd)}</g>`;
  s += `<g transform="translate(4,-2) scale(.95)">${orchidBloom(c, rnd)}</g>`;
  s += `<g transform="translate(24,-24) scale(.78)">${orchidBloom(c, rnd)}</g>`;
  s += `<ellipse cx="36" cy="-36" rx="4" ry="5" fill="${c.mid}" stroke="${c.line}" stroke-width=".5"/><ellipse cx="42" cy="-42" rx="2.8" ry="3.4" fill="${mix(c.mid, GREEN.leafLight, 0.4)}"/>`;
  return s;
}

/* ---- Ирис ---- */
function drawIris(c, rnd, id) {
  let s = '';
  const falls = [180, 60, -60];
  falls.forEach((a) => {
    s += pathAt(pBroad(46, 21), a, 0, c.mid, c.line, 0.8);
    s += `<g transform="rotate(${a})"><path d="M0,-4L0,-26" stroke="#F2C13A" stroke-width="4" stroke-linecap="round"/><path d="M0,-5L0,-24" stroke="#F7E08A" stroke-width="1.6" stroke-dasharray="1.5 1.5"/>`;
    for (let q = 0; q < 6; q++) s += `<path d="M${q % 2 ? 3 : -3},-${8 + q * 3}L${q % 2 ? 9 : -9},-${12 + q * 4}" stroke="${c.darker}" stroke-width=".7" opacity=".6"/>`;
    s += '</g>';
  });
  [0, 120, -120].forEach((a) => (s += pathAt(pBroad(36, 16), a, 0, c.light, c.line, 0.7)));
  [0, 120, -120].forEach((a) => (s += pathAt(pPoint(22, 6), a + 180, 0, c.base, c.line, 0.6)));
  s += `<circle r="5" fill="${c.dark}"/>`;
  return s;
}

/* ---- Тюльпан (вид сбоку) ---- */
function drawTulip(c, rnd, id) {
  const lean = (rnd() - 0.5) * 10;
  let s = `<g transform="rotate(${f1(lean)})">`;
  s += `<path d="M0,48L0,30" stroke="${GREEN.stem}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M0,34C-22,32 -30,6 -24,-26C-18,-36 -10,-42 -2,-46C2,-30 4,-10 0,34Z" fill="${c.dark}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M0,34C22,32 30,6 24,-26C18,-36 10,-42 2,-46C-2,-30 -4,-10 0,34Z" fill="${c.mid}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M0,36C-17,33 -20,8 -15,-20C-9,-34 -2,-40 4,-44C11,-36 17,-22 17,-4C17,18 12,32 0,36Z" fill="${c.base}" stroke="${c.line}" stroke-width=".8"/>`;
  s += `<path d="M-8,-24C-11,-8 -10,12 -6,26" stroke="${c.lighter}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M2,-38C6,-20 6,10 2,30" stroke="${c.dark}" stroke-width=".9" fill="none" opacity=".5"/>`;
  return s + '</g>';
}

/* ---- Калла (вид сбоку) ---- */
function drawCalla(c, rnd, id) {
  const lean = (rnd() - 0.5) * 10;
  let s = `<g transform="rotate(${f1(lean)})">`;
  s += `<path d="M0,50C-1,40 -2,30 -3,22" stroke="${GREEN.stem}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M-3,24C-10,8 -24,-14 -20,-32C-12,-46 10,-50 26,-44C20,-36 18,-30 14,-20C10,-6 6,10 3,24Z" fill="${c.base}" stroke="${c.line}" stroke-width=".9"/>`;
  s += `<path d="M-18,-31C-10,-42 10,-46 24,-43C14,-38 4,-34 -4,-28C-10,-24 -16,-26 -18,-31Z" fill="${c.dark}" opacity=".55"/>`;
  s += `<path d="M-4,-22C-6,-28 -4,-34 0,-36C3,-33 3,-26 1,-20Z" fill="#F0C430"/>`;
  s += `<path d="M-12,-20C-10,-4 -6,10 -2,20" stroke="${c.lighter}" stroke-width="2.5" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += `<path d="M24,-44C30,-50 34,-54 38,-60" stroke="${c.base}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  return s + '</g>';
}

/* ---- Гипсофила ---- */
function drawGypsophila(c, rnd, id) {
  let s = '';
  const tips = [];
  for (let i = 0; i < 24; i++) {
    const a = -95 + rnd() * 190, r = 14 + rnd() * 34;
    tips.push(polar(r, a, 0, 0));
  }
  tips.forEach(([x, y]) => (s += `<path d="M0,40Q${f1(x * 0.4)},${f1(10)} ${f1(x)},${f1(y)}" stroke="${GREEN.stem}" stroke-width=".7" fill="none" opacity=".8"/>`));
  tips.forEach(([x, y]) => {
    const n = 7 + Math.floor(rnd() * 5);
    for (let k = 0; k < n; k++) {
      const dx = (rnd() - 0.5) * 16, dy = (rnd() - 0.5) * 13;
      s += `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${f1(2.2 + rnd() * 1.6)}" fill="${c.base}" stroke="${c.dark}" stroke-width=".45"/>`;
    }
  });
  return s;
}

/* ---- Эвкалипт ---- */
function drawEucalyptus(c, rnd, id) {
  const bend = (rnd() - 0.5) * 20;
  let s = `<path d="M0,50Q${f1(bend)},0 ${f1(bend * 0.4)},-50" stroke="#6E7E6A" stroke-width="1.6" fill="none"/>`;
  for (let i = 0; i < 9; i++) {
    const t = i / 9, y = 40 - t * 88, x = bend * (2 * t * (1 - t)) * 1.1 + bend * 0.4 * t * t;
    const side = i % 2 ? 1 : -1, r = 12 - t * 6;
    const lx = x + side * r * 0.85, ly = y - 2;
    s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(lx)}" y2="${f1(ly)}" stroke="#6E7E6A" stroke-width=".8"/>`;
    s += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1(r)}" ry="${f1(r * 0.88)}" fill="${i % 3 === 0 ? c.light : c.base}" stroke="${c.dark}" stroke-width=".7"/>`;
    s += `<ellipse cx="${f1(lx - r * 0.25)}" cy="${f1(ly - r * 0.25)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.3)}" fill="${c.lighter}" opacity=".45"/>`;
  }
  return s;
}

const FLOWER_ART = {
  rose: { kind: 'face', draw: drawRose },
  sprayRose: { kind: 'face', draw: drawSprayRose },
  peony: { kind: 'face', draw: drawPeony },
  tulip: { kind: 'side', draw: drawTulip, aspect: 1.5 },
  chrysanthemum: { kind: 'face', draw: drawChrysanthemum },
  gerbera: { kind: 'face', draw: drawGerbera },
  chamomile: { kind: 'face', draw: drawChamomile },
  sunflower: { kind: 'face', draw: drawSunflower },
  lily: { kind: 'face', draw: drawLily },
  carnation: { kind: 'face', draw: drawCarnation },
  hydrangea: { kind: 'face', draw: drawHydrangea },
  orchid: { kind: 'face', draw: drawOrchid },
  iris: { kind: 'face', draw: drawIris },
  ranunculus: { kind: 'face', draw: drawRanunculus },
  eustoma: { kind: 'face', draw: drawEustoma },
  alstroemeria: { kind: 'face', draw: drawAlstroemeria },
  gypsophila: { kind: 'cloud', draw: drawGypsophila },
  calla: { kind: 'side', draw: drawCalla, aspect: 1.6 },
  anemone: { kind: 'face', draw: drawAnemone },
  eucalyptus: { kind: 'sprig', draw: drawEucalyptus, aspect: 1.4 },
};

function flowerArt(renderKey) {
  return FLOWER_ART[renderKey] || FLOWER_ART.rose;
}

/* Определение бутона для <defs>: variant 0..1 — обычные, 2 — затенённый (обратная сторона купола) */
function flowerDef(defId, flower, color, variant) {
  const art = flowerArt(flower.render);
  let hex = color.hex;
  if (variant === 2) hex = mix(hex, SHADOW_TINT, 0.28);
  const c = palette(hex, color.center);
  const rnd = rng(flower.id + '|' + color.id + '|' + variant);
  return `<g id="${defId}">${art.draw(c, rnd, defId)}</g>`;
}

/* Маленькая иконка цветка для интерфейса (одиночный бутон, без купола) */
function flowerIconSVG(flower, color, size = 40) {
  const id = uid('fi');
  const art = flowerArt(flower.render);
  return `<svg viewBox="-56 -56 112 112" width="${size}" height="${size}" aria-hidden="true">${flowerDef(id, flower, color, 0).replace(`<g id="${id}">`, '<g>')}</svg>`;
}

/* ===== render-bouquet.js ===== */
/* ---------- Сборка букета: купол из бутонов, стебли, бумага, плёнка, лента ----------
 * Все размеры в сантиметрах. Точка связки (где завязана лента) = (0,0), ось Y вниз.
 * Бутоны лежат на сферической «шапке» вокруг точки связки — так устроен
 * настоящий спиральный букет: стебли расходятся лучами из одной точки.
 */

const GOLDEN = 137.50776;
const VIEW_ELEV = 52 * DEG; // камера смотрит на купол спереди-сверху (как на фото букета)
const DIR_ELEV = 14 * DEG;  // для направления «боковых» цветов (тюльпан, калла) — чтобы смотрели вверх-наружу

function expandUnits(sel, cat) {
  const units = [];
  (sel.items || []).forEach((it) => {
    const flower = cat.flowerMap[it.flower];
    if (!flower) return;
    const color = (cat.colorMap[it.flower] || {})[it.color] || flower.colors[0];
    for (let k = 0; k < it.qty; k++) units.push({ flower, color, k, n: it.qty });
  });
  return units;
}

function orderUnits(units) {
  const keyed = units.map((u, i) => {
    let f = (u.k + 0.5) / u.n;
    if (u.flower.group === 'filler') f = 0.12 + f * 0.88;
    else if (u.flower.headCm >= 12) f *= 0.7;
    return [f + ((hashStr(u.flower.id + u.color.id) % 97) / 97) * 0.002, u];
  });
  keyed.sort((a, b) => a[0] - b[0]);
  return keyed.map((x) => x[1]);
}

function cellCm(u) {
  return u.flower.headCm * (u.flower.group === 'filler' ? 0.62 : 0.93);
}

function layoutHeads(units) {
  const ordered = orderUnits(units);
  const areas = ordered.map((u) => cellCm(u) ** 2);
  const A = areas.reduce((a, b) => a + b, 0) || 1;
  const R = Math.sqrt(A / Math.PI);
  const Rs = Math.max(R / 0.8, 14);
  const cap = R / Rs;
  const ce = Math.cos(VIEW_ELEV), se = Math.sin(VIEW_ELEV);
  const cd = Math.cos(DIR_ELEV), sd = Math.sin(DIR_ELEV);
  let cum = 0;
  const heads = ordered.map((u, i) => {
    const r = ordered.length === 1 ? 0 : R * Math.sqrt((cum + areas[i] / 2) / A);
    cum += areas[i];
    const th = i * GOLDEN * DEG + 0.3;
    const ph = (r / R) * cap;
    const filler = u.flower.group === 'filler';
    const rad = Rs * (filler ? 1.06 : 1);
    const nX = Math.sin(ph) * Math.cos(th), nU = Math.cos(ph), nD = Math.sin(ph) * Math.sin(th);
    const X = rad * nX, U = rad * nU, D = rad * nD;
    return {
      u,
      x: X,
      y: -(U * ce - D * se),
      depth: D * ce + U * se,
      nx: nX,
      ny: -(nU * ce - nD * se), // экранная ось Y вниз
      nz: nD * ce + nU * se,
      dy: -(nU * cd - nD * sd) - 0.25, // направление для боковых цветов
    };
  });
  // поднимаем «шапку» над точкой связки: между низом шапки и лентой видна часть стеблей/бумаги
  let ymin = 0, ymax = 0;
  heads.forEach((h, i) => {
    const r = h.u.flower.headCm / 2;
    if (!i) { ymin = h.y - r; ymax = h.y + r; }
    ymin = Math.min(ymin, h.y - r); ymax = Math.max(ymax, h.y + r);
  });
  const half = (ymax - ymin) / 2;
  const lift = half + clamp(Rs * 0.55, 10, 24);
  const shift = -lift - (ymin + ymax) / 2;
  heads.forEach((h) => (h.y += shift));
  heads.sort((a, b) => a.depth - b.depth);
  return { heads, R, Rs, lift };
}

/* ---------- Текстуры бумаги ---------- */
function paperPaint(paper, P) {
  // возвращает {defs, fill} — заливка для листа бумаги
  const base = paper.color;
  if (paper.img) {
    const T = 34; // размер плитки текстуры, см
    return {
      defs: `<pattern id="${P}pp" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><rect width="${T}" height="${T}" fill="${base}"/><image href="${esc(paper.img)}" width="${T}" height="${T}" preserveAspectRatio="xMidYMid slice"/></pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  if (paper.texture === 'kraft') {
    const r = rng('kraft' + base);
    let fib = '';
    for (let i = 0; i < 26; i++) {
      const x = r() * 6, y = r() * 6, l = 0.5 + r() * 1.3, a = r() * 180;
      const col = r() > 0.5 ? mix(base, '#3A2414', 0.28) : mix(base, '#ffffff', 0.25);
      const [x2, y2] = [x + Math.cos(a * DEG) * l, y + Math.sin(a * DEG) * l];
      fib += `<line x1="${f2(x)}" y1="${f2(y)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="${col}" stroke-width=".05" opacity=".7"/>`;
    }
    return {
      defs: `<pattern id="${P}pp" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${base}"/>${fib}</pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  if (paper.texture === 'newspaper') {
    const r = rng('news');
    let t = '';
    for (let col = 0; col < 3; col++) {
      let y = 0.6;
      if (col === 0) { t += `<rect x="0.4" y="0.4" width="8.5" height=".55" fill="#3A3836" opacity=".75"/>`; y = 1.4; }
      while (y < 9.4) {
        const w = 3.6 - r() * (r() > 0.85 ? 1.8 : 0.2);
        t += `<rect x="${f2(0.4 + col * 4.4)}" y="${f2(y)}" width="${f2(w)}" height=".14" fill="#4A4744" opacity=".55"/>`;
        y += 0.32;
      }
    }
    return {
      defs: `<pattern id="${P}pp" width="13.6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="13.6" height="10" fill="${base}"/>${t}</pattern>`,
      fill: `url(#${P}pp)`,
    };
  }
  return { defs: '', fill: base };
}

function sheetShade(P) {
  return (
    `<linearGradient id="${P}sb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1a0f0a" stop-opacity=".38"/><stop offset=".6" stop-color="#1a0f0a" stop-opacity=".14"/><stop offset="1" stop-color="#1a0f0a" stop-opacity=".02"/></linearGradient>` +
    `<linearGradient id="${P}sf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1a0f0a" stop-opacity=".16"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".22"/></linearGradient>`
  );
}

function filmPaint(film, P) {
  if (film.style === 'holo') {
    return {
      defs: `<linearGradient id="${P}fh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B8E0" stop-opacity=".34"/><stop offset=".35" stop-color="#B8E8F7" stop-opacity=".3"/><stop offset=".65" stop-color="#F7F0B0" stop-opacity=".3"/><stop offset="1" stop-color="#C9B8F7" stop-opacity=".34"/></linearGradient>`,
      fill: `url(#${P}fh)`, stroke: '#ffffff', sop: 0.85,
    };
  }
  if (film.style === 'frosted') return { defs: '', fill: 'rgba(255,255,255,.46)', stroke: '#ffffff', sop: 0.9 };
  return { defs: '', fill: 'rgba(255,255,255,.13)', stroke: '#ffffff', sop: 0.75 };
}

/* Вспомогательный лист «веером» за букетом. Лист смотрит вверх, основание в точке связки */
/* peak: -1..1 — где «уголок» листа (лист сложен по диагонали, как в корейской упаковке) */
function backSheetPath(L, wt, peak = 0) {
  const px = peak * wt * 0.3, lyL = -L * (0.9 - peak * 0.05), lyR = -L * (0.9 + peak * 0.05);
  return `M-2.4,1.2Q${f2(-wt * 0.66)},${f2(-L * 0.45)} ${f2(-wt * 0.5)},${f2(lyL)}Q${f2(px - wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(px)},${f2(-L - wt * 0.12)}Q${f2(px + wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(wt * 0.5)},${f2(lyR)}Q${f2(wt * 0.66)},${f2(-L * 0.45)} 2.4,1.2Z`;
}
function backLipPath(L, wt, peak = 0) {
  const h = clamp(L * 0.05, 0.8, 2);
  const px = peak * wt * 0.3, lyL = -L * (0.9 - peak * 0.05), lyR = -L * (0.9 + peak * 0.05);
  return `M${f2(-wt * 0.5)},${f2(lyL)}Q${f2(px - wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(px)},${f2(-L - wt * 0.12)}Q${f2(px + wt * 0.22)},${f2(-L - wt * 0.08)} ${f2(wt * 0.5)},${f2(lyR)}L${f2(wt * 0.47)},${f2(lyR + h)}Q${f2(px + wt * 0.2)},${f2(-L - wt * 0.08 + h)} ${f2(px)},${f2(-L - wt * 0.12 + h)}Q${f2(px - wt * 0.2)},${f2(-L - wt * 0.08 + h)} ${f2(-wt * 0.47)},${f2(lyL + h)}Z`;
}

function rayToEllipse(a, cy, hw, hh) {
  const dx = Math.sin(a), dy = -Math.cos(a);
  const A = (dx * dx) / (hw * hw) + (dy * dy) / (hh * hh);
  const B = (-2 * dy * cy) / (hh * hh);
  const C = (cy * cy) / (hh * hh) - 1;
  const disc = B * B - 4 * A * C;
  if (disc < 0) return Math.hypot(hw, cy);
  return (-B + Math.sqrt(disc)) / (2 * A);
}

/* ---------- Главная функция: собрать букет ---------- */
function buildBouquet(sel, cat, P) {
  P = P || uid('b');
  const units = expandUnits(sel, cat);
  const paper = sel.paper ? cat.paperMap[sel.paper] : null;
  const film = sel.film ? cat.filmMap[sel.film] : null;
  const box = { x0: -6, y0: -6, x1: 6, y1: 6 };
  const grow = (x, y) => { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); };

  let defs = sheetShade(P);
  let back = '', mid = '', heads = '', front = '';

  /* бутоны */
  const lay = layoutHeads(units);
  const needed = {};
  let top = -10, bot = -4, hw = 6;
  lay.heads.forEach((h) => {
    const r = h.u.flower.headCm / 2;
    top = Math.min(top, h.y - r);
    bot = Math.max(bot, h.y + r * 0.6);
    hw = Math.max(hw, Math.abs(h.x) + r);
  });
  const cy = (top + bot) / 2, hh = Math.max(6, (bot - top) / 2);

  /* стебли выше связки (видны, если нет бумаги или в просветах) */
  const stemCol = GREEN.stem;
  lay.heads.forEach((h, i) => {
    if (i % (units.length > 60 ? 2 : 1)) return;
    mid += `<path d="M0,0L${f2(h.x * 0.92)},${f2(h.y * 0.92)}" stroke="${i % 3 ? stemCol : GREEN.stemDark}" stroke-width="${f2(h.u.flower.group === 'filler' ? 0.3 : 0.55)}" stroke-linecap="round"/>`;
  });

  defs += `<filter id="${P}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="0.5" stdDeviation="0.7" flood-color="#1b1410" flood-opacity=".38"/></filter>` +
    `<filter id="${P}dk"><feComponentTransfer><feFuncR type="linear" slope=".7"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".72"/></feComponentTransfer></filter>`;
  let photoHeads = '';
  lay.heads.forEach((h, i) => {
    const u = h.u;
    const art = flowerArt(u.flower.render);
    const ang = Math.atan2(h.ny, h.nx) / DEG; // направление нормали на экране
    const back = h.nz < 0.05;
    if (u.color.sprite) {
      /* фото бутона */
      const r = rng(P.length + u.flower.id + u.color.id + i);
      const S = u.flower.headCm * 1.12 * (0.9 + r() * 0.18);
      const flt = back ? ` filter="url(#${P}dk)"` : '';
      const tall = art.kind === 'side' || art.kind === 'sprig' || art.kind === 'cloud';
      if (!tall) {
        const fz = clamp(Math.abs(h.nz), 0.66, 1);
        const hasDir = Math.hypot(h.nx, h.ny) > 0.08;
        const spin = Math.round((r() - 0.5) * 70);
        photoHeads += `<g transform="translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(hasDir ? ang - 90 : 0)}) scale(1,${f2(fz)}) rotate(${f1(-(hasDir ? ang - 90 : 0) + spin)})"><image href="${esc(u.color.sprite)}" x="${f2(-S / 2)}" y="${f2(-S / 2)}" width="${f2(S)}" height="${f2(S)}"${flt}/></g>`;
      } else {
        const wdt = art.kind === 'side' ? S * 1.15 : S * 0.95, hgt = art.kind === 'side' ? S * 2.1 : S * 1.25;
        const dang = Math.atan2(h.dy, h.nx * 0.9) / DEG;
        photoHeads += `<g transform="translate(${f2(h.x)},${f2(h.y)}) rotate(${f1((dang + 90) * (art.kind === 'side' ? 0.8 : 1))})"><image href="${esc(u.color.sprite)}" x="${f2(-wdt / 2)}" y="${f2(-hgt * 0.78)}" width="${f2(wdt)}" height="${f2(hgt)}" preserveAspectRatio="xMidYMax meet"${flt}/></g>`;
      }
    } else {
      /* запасной вариант: рисунок */
      const variant = back ? 2 : (i % 2);
      const key = `${u.flower.id}__${u.color.id}__${variant}`;
      const defId = P + 'h' + hashStr(key).toString(36);
      if (!needed[defId]) { needed[defId] = true; defs += flowerDef(defId, u.flower, u.color, variant); }
      const s = (u.flower.headCm / 100) * (art.scaleK || 1);
      const spin = (hashStr(P.length + key + i) % 360);
      let tr;
      if (art.kind === 'face') {
        const fz = clamp(Math.abs(h.nz), 0.32, 1);
        const hasDir = Math.hypot(h.nx, h.ny) > 0.08;
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(hasDir ? ang - 90 : 0)}) scale(${f2(s)},${f2(s * fz)}) rotate(${spin})`;
      } else if (art.kind === 'cloud') {
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1((Math.atan2(h.dy, h.nx) / DEG + 90) * 0.6)}) scale(${f2(s)},${f2(s * 0.85)})`;
      } else {
        const sideK = art.kind === 'side' ? (art.aspect ? 1.55 : 1) : 1;
        const dang = Math.atan2(h.dy, h.nx * 0.9) / DEG;
        tr = `translate(${f2(h.x)},${f2(h.y)}) rotate(${f1(dang + 90)}) scale(${f2(s * sideK)})`;
      }
      photoHeads += `<use href="#${defId}" transform="${tr}"/>`;
    }
    const rr = u.flower.headCm * 0.6;
    grow(h.x - rr, h.y - rr);
    grow(h.x + rr, h.y + rr);
  });
  heads = `<g filter="url(#${P}sh)">${photoHeads}</g>`;

  /* стебли ниже связки */
  const avgStem = units.length ? units.reduce((a, u) => a + u.flower.stemCm, 0) / units.length : 50;
  const below = clamp(avgStem - lay.lift - 4, 9, 30);
  const nStems = Math.min(units.length || 5, 34);
  const spread = clamp(1.2 + nStems * 0.22, 1.5, 7.5);
  defs += `<linearGradient id="${P}st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E6230"/><stop offset=".5" stop-color="#6E9A52"/><stop offset="1" stop-color="#3E6230"/></linearGradient>`;
  let stems = '';
  for (let i = 0; i < nStems; i++) {
    const t = nStems === 1 ? 0 : i / (nStems - 1) - 0.5;
    const r = rng(P + 's' + i);
    const ex = t * spread * 2 + (r() - 0.5) * 0.6, ey = below - r() * 2.2;
    stems += `<path d="M${f2(t * 1.4)},0L${f2(ex)},${f2(ey)}" stroke="${i % 4 ? (i % 2 ? '#5E8A46' : '#4F7A3B') : '#3F6531'}" stroke-width=".7" stroke-linecap="butt"/>`;
    stems += `<ellipse cx="${f2(ex)}" cy="${f2(ey)}" rx=".35" ry=".16" fill="#C9DCA4"/>`;
  }
  grow(-spread - 1, below + 1);
  grow(spread + 1, below + 1);

  /* бумага: задние листы веером */
  const big = hw > 26;
  if (paper) {
    const pp = paperPaint(paper, P);
    defs += pp.defs;
    const n = big ? 7 : 5;
    const sp = big ? 46 : 40;
    const angs = [];
    for (let i = 0; i < n; i++) angs.push(-sp + (i * 2 * sp) / (n - 1));
    angs.sort((a, b) => Math.abs(a) - Math.abs(b));
    angs.forEach((a, i) => {
      const r = rng(P + 'p' + i);
      const aa = (a + (r() - 0.5) * 6) * DEG;
      const L = rayToEllipse(aa, cy, hw, hh) + 0.5 + hw * 0.04 + r() * hw * 0.05;
      const wt = clamp(hw * 0.66, 8, 44);
      const peak = (r() - 0.5) * 1.6 + (a > 0 ? 0.35 : a < 0 ? -0.35 : 0);
      const lip = mix(paper.color, '#ffffff', 0.18);
      const d = backSheetPath(L, wt, peak);
      back += `<g transform="rotate(${f1(aa / DEG)})"><path d="${d}" fill="${pp.fill}" stroke="${mix(paper.color, '#000', 0.25)}" stroke-width=".12"/><path d="${d}" fill="url(#${P}sb)"/><path d="${backLipPath(L, wt, peak)}" fill="${lip}" opacity=".8"/></g>`;
      const tip = [Math.sin(aa) * (L + wt * 0.2), -Math.cos(aa) * (L + wt * 0.2)];
      grow(tip[0] - wt * 0.5 * Math.cos(aa), tip[1] - wt * 0.3);
      grow(tip[0] + wt * 0.5 * Math.cos(aa), tip[1] - wt * 0.3);
    });
  }

  /* плёнка: сзади */
  let filmBack = '', filmFront = '';
  if (film) {
    const fp = filmPaint(film, P);
    defs += fp.defs;
    const angs = [-34, 34, 0];
    angs.forEach((a, i) => {
      const aa = a * DEG;
      const L = (rayToEllipse(aa, cy, hw, hh) + 0.5 + hw * 0.04) * 1.04;
      const wt = clamp(hw * 0.85, 11, 54);
      filmBack += `<g transform="rotate(${a})"><path d="${backSheetPath(L, wt)}" fill="${fp.fill}" stroke="${fp.stroke}" stroke-opacity=".5" stroke-width=".12"/><path d="M${f2(-wt * 0.3)},${f2(-L * 0.85)}Q${f2(-wt * 0.36)},${f2(-L * 0.5)} -1.2,-2" stroke="#fff" stroke-width=".5" fill="none" opacity=".3" stroke-linecap="round"/></g>`;
      grow(Math.sin(aa) * L - wt * 0.5, -Math.cos(aa) * L - wt * 0.25);
      grow(Math.sin(aa) * L + wt * 0.5, -Math.cos(aa) * L - wt * 0.25);
    });
  }

  /* передние листы: «улыбка» — по бокам выше, в центре ниже */
  const frontSheets = (pad, ySide, yMid, paint, stroke, sw, shade, extra) => {
    let s = '';
    [-1, 1].forEach((side) => {
      const ox = side * (hw * 0.9 + pad), ix = -side * hw * 0.22;
      const d = `M${f2(side * -2.6)},1.4Q${f2(side * (hw * 0.42 + pad))},${f2(ySide * 0.5)} ${f2(ox)},${f2(ySide)}Q${f2(side * hw * 0.28)},${f2(yMid + hh * 0.12)} ${f2(ix)},${f2(yMid)}Q${f2(-side * hw * 0.08)},${f2(yMid * 0.45)} ${f2(side * 2.4)},1.4Z`;
      s += `<path d="${d}" fill="${paint}" stroke="${stroke}" stroke-width="${sw}"/>`;
      if (shade) s += `<path d="${d}" fill="url(#${shade})"/>`;
      if (extra) s += extra(side, ox, ySide, ix, yMid);
      grow(ox, ySide);
    });
    return s;
  };

  if (paper) {
    const pp = paperPaint(paper, P);
    const edge = mix(paper.color, '#000', 0.28);
    front += frontSheets(0.6, cy + hh * 0.38, cy + hh * 0.8, pp.fill, edge, 0.14, P + 'sf', (side, ox, ys) =>
      `<path d="M${f2(side * -1.2)},0.6Q${f2(side * hw * 0.45)},${f2(ys * 0.5)} ${f2(ox * 0.82)},${f2(ys * 0.92)}" stroke="${edge}" stroke-width=".1" fill="none" opacity=".55"/>`);
    // «юбка» под связкой
    front += `<path d="M-2.7,0.8L2.8,0.8Q3.8,4.5 5.4,8.6Q3.2,9.6 1.4,8.7Q0,9.8 -1.6,8.8Q-3.4,9.7 -5.3,8.5Q-3.9,4.5 -2.7,0.8Z" fill="${pp.fill}" stroke="${edge}" stroke-width=".12"/><path d="M-2.7,0.8L2.8,0.8Q3.8,4.5 5.4,8.6Q3.2,9.6 1.4,8.7Q0,9.8 -1.6,8.8Q-3.4,9.7 -5.3,8.5Q-3.9,4.5 -2.7,0.8Z" fill="url(#${P}sb)" opacity=".7"/>`;
  }
  if (film) {
    const fp = filmPaint(film, P);
    filmFront = frontSheets(2, cy + hh * 0.05, cy + hh * 0.55, fp.fill, fp.stroke, 0.1, null, (side, ox, ys) =>
      `<path d="M${f2(side * -1)},0Q${f2(side * hw * 0.5)},${f2(ys * 0.45)} ${f2(ox * 0.9)},${f2(ys * 0.95)}" stroke="#fff" stroke-width=".5" fill="none" opacity=".35" stroke-linecap="round"/>`);
  }

  /* лента */
  const ribbonCol = paper ? paper.ribbon : film ? '#E9E2D6' : '#C9B79A';
  const k = clamp(hw / 24, 0.65, 1.3);
  const rd = mix(ribbonCol, '#000', 0.22), rl = mix(ribbonCol, '#fff', 0.3);
  let bow;
  if (cat.ribbonImg) {
    const [rr, gg, bb] = hexToRgb(ribbonCol).map((v) => (v / 255).toFixed(3));
    defs += `<filter id="${P}rb" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${rr} 0 0 0 0 0 ${gg} 0 0 0 0 0 ${bb} 0 0 0 0 0 1 0"/><feDropShadow dx="0" dy=".3" stdDeviation=".35" flood-opacity=".3"/></filter>`;
    const BW = 17 * k, BH = BW * (cat.ribbonAspect || 1), kc = cat.ribbonKnot || [0.5, 0.42];
    bow = `<image href="${esc(cat.ribbonImg)}" x="${f2(-BW * kc[0])}" y="${f2(1 - BH * kc[1])}" width="${f2(BW)}" height="${f2(BH)}" preserveAspectRatio="none" filter="url(#${P}rb)"/>`;
  } else bow = `<g transform="translate(0,1.2) scale(${f2(k)})">
    <path d="M-0.6,0.6L-4.4,10.5L-3.1,9.6L-2.2,11.4L0.6,1Z" fill="${rd}"/>
    <path d="M0.6,0.6L3.8,11L4.6,9.3L6,10.3L1.2,0.4Z" fill="${ribbonCol}"/>
    <path d="M0,0C-5,-5.2 -10.5,-4.4 -10,0.4C-9.4,4.4 -4.2,3.6 0,0Z" fill="${ribbonCol}" stroke="${rd}" stroke-width=".18"/>
    <path d="M0,0C5,-5.2 10.5,-4.4 10,0.4C9.4,4.4 4.2,3.6 0,0Z" fill="${ribbonCol}" stroke="${rd}" stroke-width=".18"/>
    <path d="M-1.4,-0.6C-4.8,-3.4 -8.2,-2.6 -8.4,-0.2" stroke="${rl}" stroke-width=".45" fill="none" stroke-linecap="round"/>
    <path d="M1.4,-0.6C4.8,-3.4 8.2,-2.6 8.4,-0.2" stroke="${rl}" stroke-width=".45" fill="none" stroke-linecap="round"/>
    <ellipse rx="1.7" ry="2" fill="${rd}"/><ellipse rx="1.1" ry="1.4" fill="${ribbonCol}"/>
  </g>`;
  const band = `<rect x="${f2(-3.2)}" y="-0.6" width="6.4" height="2.4" rx=".6" fill="${ribbonCol}" stroke="${rd}" stroke-width=".12"/>`;
  grow(-11 * k, 12 * k);
  grow(11 * k, 12 * k);

  const body = `${filmBack}${back}${stems}${mid}${heads}${front}${filmFront}${units.length || paper ? band + bow : ''}`;
  const dims = { width: Math.round(box.x1 - box.x0), height: Math.round(box.y1 - box.y0) };
  return { defs, body, box, dims, units, hw, hh, cy, empty: units.length === 0 };
}

/* Отдельный SVG для витрины (с тенью на столе) */
function bouquetSVG(sel, cat, opts = {}) {
  const P = opts.prefix || uid('b');
  const b = buildBouquet(sel, cat, P);
  const pad = opts.pad != null ? opts.pad : 4;
  let { x0, y0, x1, y1 } = b.box;
  // симметричный кадр по X, чтобы букет стоял по центру
  const mx = Math.max(-x0, x1);
  x0 = -mx - pad; x1 = mx + pad; y0 -= pad; y1 += pad + 3;
  const w = x1 - x0, h = y1 - y0;
  const shadow = `<ellipse cx="0" cy="${f2(y1 - pad - 1)}" rx="${f2(Math.max(8, mx * 0.55))}" ry="${f2(Math.max(1.2, mx * 0.06))}" fill="#1F2B24" opacity=".10"/>`;
  return {
    svg: `<svg viewBox="${f2(x0)} ${f2(y0)} ${f2(w)} ${f2(h)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(opts.label || '')}" preserveAspectRatio="xMidYMid meet"><defs>${b.defs}</defs>${opts.noShadow ? '' : shadow}${b.body}</svg>`,
    dims: b.dims,
    empty: b.empty,
  };
}

/* Образцы материалов для выбора */
function paperSwatchSVG(paper) {
  if (paper.img) return `<span class="bb-tex" style="background-image:url('${esc(paper.img)}');--rib:${paper.ribbon}"></span>`;
  const P = uid('sw');
  const pp = paperPaint(paper, P);
  const edge = mix(paper.color, '#000', 0.25);
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><defs>${pp.defs}${sheetShade(P)}</defs>
    <path d="M2,18L4,3L17,1.6L18,17Z" fill="${pp.fill}" stroke="${edge}" stroke-width=".15"/>
    <path d="M2,18L4,3L17,1.6L18,17Z" fill="url(#${P}sf)"/>
    <path d="M17,1.6L18,17L12.5,13.5Z" fill="${mix(paper.color, '#000', 0.12)}" opacity=".6"/>
    <path d="M7,19C9,14 11,14 13,19" stroke="${paper.ribbon}" stroke-width="1.2" fill="none"/></svg>`;
}
function filmSwatchSVG(film) {
  const P = uid('fs');
  const fp = filmPaint(film, P);
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><defs>${fp.defs}</defs>
    <circle cx="8" cy="9" r="4" fill="#E35D84"/><circle cx="13" cy="11" r="3.4" fill="#F2C14E"/><circle cx="9.5" cy="13.4" r="3" fill="#8FA89A"/>
    <path d="M1.5,18.5L3,2L17.5,1.5L18.5,18Z" fill="${fp.fill}" stroke="#ffffff" stroke-width=".35"/>
    <path d="M5,16L6,4M14,15L15.5,3.5" stroke="#fff" stroke-width=".4" opacity=".8"/></svg>`;
}

/* ===== render-mannequin.js ===== */
/* ---------- Манекен (женщина / мужчина) с букетом в руках ----------
 * Всё в сантиметрах: земля y = 0, вверх — отрицательный y. Пропорции — доли роста H.
 * Букет и манекен в одном масштабе, поэтому видно реальный размер букета относительно человека.
 */

const BODY = {
  f: {
    shoulderY: 0.818, shoulderX: 0.108, neckW: 0.05, chestX: 0.092, chestY: 0.735, waistX: 0.07, waistY: 0.615,
    hipX: 0.104, hipY: 0.52, crotchY: 0.468, hipJX: 0.054, kneeX: 0.042, ankleX: 0.034,
    headH: 0.128, headW: 0.09, armR0: 0.028, armR1: 0.019, armR2: 0.013, thighR: 0.056, kneeR: 0.029, ankleR: 0.014,
    skin: ['#D8CDC3', '#F4EEE8', '#F8F3EE', '#DCD2C8'], line: '#BCAFA2', hair: '#4E3D34',
  },
  m: {
    shoulderY: 0.822, shoulderX: 0.128, neckW: 0.062, chestX: 0.112, chestY: 0.735, waistX: 0.086, waistY: 0.61,
    hipX: 0.095, hipY: 0.52, crotchY: 0.47, hipJX: 0.056, kneeX: 0.05, ankleX: 0.044,
    headH: 0.125, headW: 0.094, armR0: 0.034, armR1: 0.024, armR2: 0.016, thighR: 0.056, kneeR: 0.033, ankleR: 0.017,
    skin: ['#CFC9C2', '#ECE8E3', '#F1EEEA', '#D4CEC7'], line: '#B2AAA0', hair: '#3A322D',
  },
};
const LIMB = { upper: 0.172, fore: 0.155, hand: 0.1 };
const BUILD_K = { slim: 0.9, regular: 1, plus: 1.2 };
const POSES = ['front', 'cradle', 'side', 'present'];

function capsule(p1, p2, r1, r2) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  const a = [p1[0] + nx * r1, p1[1] + ny * r1], b = [p2[0] + nx * r2, p2[1] + ny * r2];
  const c = [p2[0] - nx * r2, p2[1] - ny * r2], e = [p1[0] - nx * r1, p1[1] - ny * r1];
  return `M${f2(a[0])},${f2(a[1])}L${f2(b[0])},${f2(b[1])}A${f2(r2)},${f2(r2)} 0 0 0 ${f2(c[0])},${f2(c[1])}L${f2(e[0])},${f2(e[1])}A${f2(r1)},${f2(r1)} 0 0 0 ${f2(a[0])},${f2(a[1])}Z`;
}

function solveArm(S, T, a, b, prefer) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  const maxd = a + b - 0.01;
  if (d > maxd) { T = [S[0] + (dx / d) * maxd, S[1] + (dy / d) * maxd]; dx = T[0] - S[0]; dy = T[1] - S[1]; d = maxd; }
  const A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const base = Math.atan2(dy, dx);
  const e1 = [S[0] + a * Math.cos(base + A), S[1] + a * Math.sin(base + A)];
  const e2 = [S[0] + a * Math.cos(base - A), S[1] + a * Math.sin(base - A)];
  let E;
  if (prefer === 'down') E = e1[1] > e2[1] ? e1 : e2;
  else E = Math.abs(e1[0]) > Math.abs(e2[0]) ? e1 : e2; // локоть наружу
  return { S, E, T };
}

function poseSpec(pose, H, B, k) {
  const sx = B.shoulderX * H * k, sy = -B.shoulderY * H;
  const SR = [-sx, sy], SL = [sx, sy];
  const up = LIMB.upper * H, fo = LIMB.fore * H;
  const hang = (S, side) => solveArm(S, [S[0] + side * 0.03 * H * k, S[1] + (up + fo) * 0.995], up, fo, 'out');
  switch (pose) {
    case 'cradle': {
      const R = solveArm(SR, [0.04 * H, -0.555 * H], up, fo * 0.92, 'down');
      return { arms: [hang(SL, 1)], hold: [R], grip: R.T, rot: -36, gripOffset: [0, 0] };
    }
    case 'side': {
      const Lh = solveArm(SL, [sx + 0.07 * H, -0.505 * H], up, fo, 'out');
      return { arms: [hang(SR, -1)], hold: [Lh], grip: Lh.T, rot: 12 };
    }
    case 'present': {
      const Lh = solveArm(SL, [sx + 0.28 * H, sy + 0.13 * H], up, fo, 'down');
      return { arms: [hang(SR, -1)], hold: [Lh], grip: Lh.T, rot: 6 };
    }
    default: {
      const R = solveArm(SR, [-0.012 * H, -0.6 * H], up, fo * 0.7, 'out');
      const Lf = solveArm(SL, [0.012 * H, -0.585 * H], up, fo * 0.7, 'out');
      return { arms: [], hold: [R, Lf], grip: [0, -0.597 * H], rot: 0 };
    }
  }
}

function drawArm(arm, B, H, k, P, withHand) {
  const r0 = B.armR0 * H * k, r1 = B.armR1 * H * k, r2 = B.armR2 * H * k;
  let s = `<path d="${capsule(arm.S, arm.E, r0, r1)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  s += `<path d="${capsule(arm.E, arm.T, r1, r2)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  if (withHand) s += drawHand(arm, B, H, k);
  return s;
}
function drawHand(arm, B, H, k) {
  const dx = arm.T[0] - arm.E[0], dy = arm.T[1] - arm.E[1], ang = Math.atan2(dy, dx) / DEG - 90;
  const hl = LIMB.hand * H * 0.3, hw = B.armR2 * H * k * 1.5;
  return `<g transform="translate(${f2(arm.T[0])},${f2(arm.T[1])}) rotate(${f1(ang)})"><ellipse cx="0" cy="${f2(hl * 0.25)}" rx="${f2(hw)}" ry="${f2(hl)}" fill="${B.skin[2]}" stroke="${B.line}" stroke-width=".25"/><ellipse cx="${f2(hw * 0.7)}" cy="${f2(-hl * 0.15)}" rx="${f2(hw * 0.4)}" ry="${f2(hl * 0.45)}" transform="rotate(-25 ${f2(hw * 0.7)} ${f2(-hl * 0.15)})" fill="${B.skin[1]}" stroke="${B.line}" stroke-width=".2"/></g>`;
}

function drawBody(gender, H, k, P) {
  const B = BODY[gender];
  const X = (v) => v * H * k, Y = (v) => -v * H;
  const right = [
    [X(B.neckW / 2), Y(B.shoulderY + 0.028)],
    [X(B.shoulderX * 0.72), Y(B.shoulderY + 0.012)],
    [X(B.shoulderX + B.armR0 * 0.5), Y(B.shoulderY - 0.012)],
    [X(B.chestX * 1.02), Y(B.shoulderY - 0.06)],
    [X(B.chestX * (gender === 'f' ? 1.04 : 1)), Y(B.chestY)],
    [X(B.waistX + (B.chestX - B.waistX) * 0.45), Y((B.chestY + B.waistY) / 2)],
    [X(B.waistX), Y(B.waistY)],
    [X(B.hipX), Y(B.hipY)],
    [X(B.hipX * 0.88), Y(B.crotchY + 0.012)],
    [X(0.012), Y(B.crotchY)],
  ];
  const left = right.slice().reverse().map(([x, y]) => [-x, y]);
  const torso = smoothClosed(right.concat(left), 0.9);
  let s = '';
  // ноги
  [-1, 1].forEach((sd) => {
    const hip = [sd * X(B.hipJX), Y(0.505)], knee = [sd * X(B.kneeX), Y(0.285)], ank = [sd * X(B.ankleX), Y(0.045)];
    s += `<path d="${capsule(hip, knee, B.thighR * H * k, B.kneeR * H * k)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="${capsule(knee, ank, B.kneeR * H * k, B.ankleR * H * k)}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<ellipse cx="${f2(ank[0] + sd * 0.012 * H)}" cy="${f2(-0.014 * H)}" rx="${f2(0.034 * H)}" ry="${f2(0.014 * H)}" fill="${B.skin[3]}" stroke="${B.line}" stroke-width=".25"/>`;
  });
  s += `<path d="${torso}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
  // шея и голова
  const headCy = Y(1 - B.headH / 2), hw = (B.headW * H) / 2, hh = (B.headH * H) / 2;
  s += `<path d="${capsule([0, Y(B.shoulderY + 0.02)], [0, Y(1 - B.headH * 0.8)], X(B.neckW / 2), X(B.neckW / 2) * 0.9)}" fill="url(#${P}sk)"/>`;
  const head = smoothClosed([[0, headCy - hh], [hw, headCy - hh * 0.35], [hw * 0.82, headCy + hh * 0.45], [0, headCy + hh], [-hw * 0.82, headCy + hh * 0.45], [-hw, headCy - hh * 0.35]], 1);
  if (gender === 'f') {
    // каре + пучок
    s += `<ellipse cx="0" cy="${f2(headCy - hh * 0.95)}" rx="${f2(hw * 0.5)}" ry="${f2(hh * 0.32)}" fill="${B.hair}"/>`;
    s += `<path d="${head}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="M${f2(-hw * 1.06)},${f2(headCy + hh * 0.25)}C${f2(-hw * 1.2)},${f2(headCy - hh * 0.9)} ${f2(-hw * 0.4)},${f2(headCy - hh * 1.18)} ${f2(hw * 0.2)},${f2(headCy - hh * 1.08)}C${f2(hw * 0.9)},${f2(headCy - hh)} ${f2(hw * 1.22)},${f2(headCy - hh * 0.4)} ${f2(hw * 1.06)},${f2(headCy + hh * 0.25)}C${f2(hw * 0.9)},${f2(headCy - hh * 0.3)} ${f2(hw * 0.4)},${f2(headCy - hh * 0.62)} ${f2(-hw * 0.2)},${f2(headCy - hh * 0.6)}C${f2(-hw * 0.7)},${f2(headCy - hh * 0.5)} ${f2(-hw * 0.95)},${f2(headCy - hh * 0.2)} ${f2(-hw * 1.06)},${f2(headCy + hh * 0.25)}Z" fill="${B.hair}"/>`;
  } else {
    s += `<path d="${head}" fill="url(#${P}sk)" stroke="${B.line}" stroke-width=".25"/>`;
    s += `<path d="M${f2(-hw * 1.02)},${f2(headCy - hh * 0.05)}C${f2(-hw * 1.1)},${f2(headCy - hh * 1.05)} ${f2(hw * 1.1)},${f2(headCy - hh * 1.12)} ${f2(hw * 1.02)},${f2(headCy - hh * 0.05)}C${f2(hw * 0.9)},${f2(headCy - hh * 0.5)} ${f2(-hw * 0.5)},${f2(headCy - hh * 0.62)} ${f2(-hw * 1.02)},${f2(headCy - hh * 0.05)}Z" fill="${B.hair}"/>`;
  }
  return s;
}

function rotPt([x, y], deg) {
  const a = deg * DEG;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}

/* Фото-манекен: всё пересчитывается из пикселей картинки в сантиметры */
function photoPose(cat, gender, pose, H, kx) {
  const m = cat && cat.mannequins && cat.mannequins[gender + '-' + pose];
  if (!m) return null;
  const s = H / (m.bottom - m.top);
  const X = (px) => (px - m.cx) * s * kx, Y = (py) => (py - m.bottom) * s;
  return {
    m, s,
    img: { x: X(0), y: Y(0), w: m.w * s * kx, h: m.h * s },
    grip: [X(m.grip[0]), Y(m.grip[1])],
    rot: m.rot,
    hand: { cx: X(m.hand[0]), cy: Y(m.hand[1]), rx: m.hand[2] * s * kx, ry: m.hand[3] * s },
  };
}

/* Рамка сцены. poses — какие позы учитывать (для миниатюр — все, чтобы масштаб совпадал) */
function stageBox(person, bq, poses, cat) {
  const H = person.height, B = BODY[person.gender], k = BUILD_K[person.build] || 1;
  let x0 = -0.2 * H, x1 = 0.2 * H, y0 = -H - 8, y1 = 4;
  (poses || POSES).forEach((p) => {
    const ph = photoPose(cat, person.gender, p, H, k);
    if (ph) { x0 = Math.min(x0, ph.img.x); x1 = Math.max(x1, ph.img.x + ph.img.w); }
    const sp = ph ? { grip: ph.grip, rot: ph.rot } : poseSpec(p, H, B, k);
    const g = [sp.grip[0], sp.grip[1]];
    const b = bq.box;
    [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach((pt) => {
      const [rx, ry] = rotPt(pt, sp.rot);
      x0 = Math.min(x0, g[0] + rx); x1 = Math.max(x1, g[0] + rx);
      y0 = Math.min(y0, g[1] + ry); y1 = Math.max(y1, g[1] + ry);
    });
  });
  return { x0: x0 - 30, x1: x1 + 8, y0: Math.min(y0, -H - 12) - 6, y1: Math.max(y1, 0) + 6 };
}

function mannequinSVG(person, sel, cat, opts = {}) {
  const P = uid('m');
  const H = clamp(+person.height || 165, 100, 220);
  const gender = person.gender === 'm' ? 'm' : 'f';
  const B = BODY[gender], k = BUILD_K[person.build] || 1;
  const bq = buildBouquet(sel, cat, P + 'q');
  const box = opts.box || stageBox({ ...person, height: H, gender }, bq, [person.pose || 'front'], cat);
  const ph = photoPose(cat, gender, person.pose || 'front', H, k);
  const sp = ph ? { grip: ph.grip, rot: ph.rot } : poseSpec(person.pose || 'front', H, B, k);
  const sk = B.skin;
  let defs = `<linearGradient id="${P}sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${sk[0]}"/><stop offset=".42" stop-color="${sk[1]}"/><stop offset=".6" stop-color="${sk[2]}"/><stop offset="1" stop-color="${sk[3]}"/></linearGradient>`;
  defs += bq.defs;

  let s = '';
  // линейка роста
  if (!opts.mini) {
    const rx = box.x0 + 12;
    s += `<g class="ruler" font-family="Arial, Helvetica, sans-serif" font-size="${f1(Math.max(3.2, H * 0.022))}" fill="#6B7A71">`;
    s += `<line x1="${f1(rx)}" y1="0" x2="${f1(rx)}" y2="${f1(-Math.ceil((H + 5) / 10) * 10)}" stroke="#A9B8AE" stroke-width=".3"/>`;
    for (let c = 0; c <= H + 5; c += 10) {
      const big = c % 50 === 0;
      s += `<line x1="${f1(rx)}" y1="${-c}" x2="${f1(rx + (big ? 4 : 2))}" y2="${-c}" stroke="#A9B8AE" stroke-width=".3"/>`;
      if (big && c) s += `<text x="${f1(rx - 1.5)}" y="${-c + 1.2}" text-anchor="end">${c}</text>`;
    }
    s += `<line x1="${f1(rx + 4)}" y1="${f1(-H)}" x2="${f1(-B.headW * H * 0.6)}" y2="${f1(-H)}" stroke="#7F9486" stroke-width=".3" stroke-dasharray="1.6 1.4"/>`;
    s += `<text x="${f1(rx + 5)}" y="${f1(-H - 2)}" fill="#33473C" font-weight="600">${Math.round(H)} см</text>`;
    s += '</g>';
  }
  s += `<ellipse cx="0" cy="0" rx="${f1(0.17 * H)}" ry="${f1(0.016 * H)}" fill="#1F2B24" opacity=".10"/>`;
  const bqG = bq.empty ? '' : `<g transform="translate(${f2(sp.grip[0])},${f2(sp.grip[1])}) rotate(${sp.rot})">${bq.body}</g>`;
  if (ph) {
    const im = ph.img, hd = ph.hand;
    const img = `<image href="${esc(ph.m.src)}" x="${f2(im.x)}" y="${f2(im.y)}" width="${f2(im.w)}" height="${f2(im.h)}" preserveAspectRatio="none"`;
    defs += `<clipPath id="${P}hc"><ellipse cx="${f2(hd.cx)}" cy="${f2(hd.cy)}" rx="${f2(hd.rx)}" ry="${f2(hd.ry)}"/></clipPath>`;
    s += `${img}/>${bqG}`;
    // кисть поверх стеблей: пальцы обхватывают букет
    if (!bq.empty) s += `${img} clip-path="url(#${P}hc)"/>`;
  } else {
    sp.arms.forEach((a) => (s += drawArm(a, B, H, k, P, true)));
    s += drawBody(gender, H, k, P);
    sp.hold.forEach((a) => (s += drawArm(a, B, H, k, P, false)));
    s += bqG;
    sp.hold.forEach((a) => (s += drawHand(a, B, H, k)));
  }

  const w = box.x1 - box.x0, h = box.y1 - box.y0;
  return `<svg viewBox="${f1(box.x0)} ${f1(box.y0)} ${f1(w)} ${f1(h)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${esc(opts.label || '')}"><defs>${defs}</defs>${s}</svg>`;
}

function mannequinBox(person, sel, cat, poses) {
  const H = clamp(+person.height || 165, 100, 220);
  const gender = person.gender === 'm' ? 'm' : 'f';
  return stageBox({ ...person, height: H, gender }, buildBouquet(sel, cat, 'tmp'), poses, cat);
}

/* ===== render-cache.js ===== */
/* ---------- Кэш отрисовки ----------
 * Тяжёлый SVG (100+ фото-бутонов с тенями) один раз превращается в обычную картинку
 * (SVG со встроенными фото -> Blob URL). На телефоне это рисуется мгновенно и не мигает:
 * новая картинка подставляется только когда полностью готова.
 * Каждое фото встраивается в картинку ОДИН раз (<symbol>), бутоны ссылаются на него через <use>.
 */
const RC = {
  data: new Map(), // url фото -> Promise<{uri, w, h}>
  jobs: new Map(), // ключ -> Promise<url>
  ready: new Map(), // ключ -> url (LRU)
  meta: new Map(), // ключ -> любые данные (размеры и т. п.)
  failed: false, // если фото нельзя встроить (CORS) — рисуем SVG прямо в DOM, как раньше
  limit: 60,
};

function rcAsset(url) {
  if (!RC.data.has(url)) {
    RC.data.set(url, fetch(url, { mode: 'cors' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
      .then((b) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); }))
      .then((uri) => new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ uri, w: im.naturalWidth || 100, h: im.naturalHeight || 100 });
        im.onerror = () => res({ uri, w: 100, h: 100 });
        im.src = uri;
      })));
  }
  return RC.data.get(url);
}

const RC_IMG = /<image\b([^>]*?)\/>/g;
function rcAttr(attrs, name) {
  const m = attrs.match(new RegExp('\\s' + name + '="([^"]*)"'));
  return m ? m[1] : null;
}

async function rcInline(svg) {
  const urls = new Set();
  svg.replace(RC_IMG, (m, a) => { const h = rcAttr(a, 'href'); if (h && !h.startsWith('data:')) urls.add(h); return m; });
  const assets = {};
  await Promise.all([...urls].map(async (u) => { assets[u] = await rcAsset(u.replace(/&amp;/g, '&')); }));
  const syms = new Map();
  let defs = '';
  const out = svg.replace(RC_IMG, (m, a) => {
    const href = rcAttr(a, 'href');
    const as = href && assets[href];
    if (!as) return m;
    const par = rcAttr(a, 'preserveAspectRatio') || 'xMidYMid meet';
    const sk = href + '|' + par;
    if (!syms.has(sk)) {
      const id = 'rcs' + syms.size;
      syms.set(sk, id);
      defs += `<symbol id="${id}" viewBox="0 0 ${as.w} ${as.h}" preserveAspectRatio="${par}"><image width="${as.w}" height="${as.h}" href="${as.uri}"/></symbol>`;
    }
    const rest = a.replace(/\s(href|preserveAspectRatio)="[^"]*"/g, '');
    return `<use href="#${syms.get(sk)}"${rest}/>`;
  });
  return out.replace(/<svg\b([^>]*)>/, (m) => `${m}<defs>${defs}</defs>`);
}

function rcTouch(key, url) {
  RC.ready.delete(key);
  RC.ready.set(key, url);
  while (RC.ready.size > RC.limit) {
    const [k, u] = RC.ready.entries().next().value;
    RC.ready.delete(k); RC.jobs.delete(k); RC.meta.delete(k);
    try { URL.revokeObjectURL(u); } catch (e) { /* */ }
  }
}

/* key -> Promise<url>. build() возвращает строку SVG. */
function rcGet(key, build) {
  if (RC.ready.has(key)) { const u = RC.ready.get(key); rcTouch(key, u); return Promise.resolve(u); }
  if (RC.jobs.has(key)) return RC.jobs.get(key);
  const job = (async () => {
    let svg = build();
    if (!/xmlns=/.test(svg)) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    svg = await rcInline(svg);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const im = new Image();
    im.src = url;
    try { await im.decode(); } catch (e) { /* покажем как есть */ }
    rcTouch(key, url);
    return url;
  })();
  job.catch((e) => { RC.failed = true; RC.jobs.delete(key); console.warn('BouquetBuilder: рисую без кэша —', e && e.message); });
  RC.jobs.set(key, job);
  return job;
}

function rcSync(key) { return RC.ready.get(key) || null; }

/* Небольшие вычисления (размеры), которые нужны сразу, — запоминаем по ключу */
function rcMemo(key, fn) {
  if (RC.meta.size > 400) RC.meta.clear();
  if (!RC.meta.has(key)) RC.meta.set(key, fn());
  return RC.meta.get(key);
}

/* ===== ui.js ===== */
/* ---------- Интерфейс конструктора ---------- */

const PRESETS_MAIN = [1, 3, 5, 7, 9, 11, 15, 25, 51, 101];
const PRESETS_SMALL = [1, 2, 3, 5, 7];
const DEFAULT_HEIGHT = { f: 165, m: 178 };

class BouquetApp {
  constructor(host, config) {
    this.host = host;
    this.config = config;
    this.root = config.shadow === false ? host : host.shadowRoot || host.attachShadow({ mode: 'open' });
    this.storeKey = 'bouquet-builder:' + (config.storageKey || location.host || 'local');
    const saved = config.persist === false ? null : this.load();
    this.state = {
      step: 0,
      lang: config.lang || 'ru',
      filter: 'all',
      items: [],
      paper: null,
      film: null,
      pick: {},
      catalogId: null,
      person: { gender: 'f', height: 165, build: 'regular', pose: 'front' },
      customer: { name: '', phone: '', delivery: 'deliver', address: '', date: '', card: '', comment: '' },
      errors: {},
      order: null, // {status, msg, data}
      ai: null, // {status, url, msg}
      ...(saved || {}),
    };
    if (saved && saved.step > 3) this.state.step = 3;
    this.state.order = null;
    this.state.ai = null;
    this.state.errors = {};
  }

  /* ---- хранение ---- */
  load() {
    try { return JSON.parse(localStorage.getItem(this.storeKey) || 'null'); } catch (e) { return null; }
  }
  save() {
    if (this.config.persist === false) return;
    const { items, paper, film, person, lang, step, pick, catalogId } = this.state;
    try { localStorage.setItem(this.storeKey, JSON.stringify({ items, paper, film, person, lang, step, pick, catalogId })); } catch (e) { /* приватный режим */ }
  }

  t(key, vars) { return tr(this.state.lang, key, vars); }
  L(obj) { return L(obj, this.state.lang); }
  money(n) { return fmtMoney(n, this.cat ? this.cat.currency : '₸'); }
  get sel() { return { items: cleanItems(this.state.items), paper: this.state.paper, film: this.state.film }; }

  /* ---- запуск ---- */
  async init() {
    const style = document.createElement('style');
    style.textContent = CSS + (this.config.css || '');
    this.root.innerHTML = '';
    this.root.appendChild(style);
    this.el = document.createElement('div');
    this.el.className = 'bb';
    const th = this.config.theme || {};
    Object.keys(th).forEach((k) => this.el.style.setProperty('--bb-' + k, th[k]));
    this.root.appendChild(this.el);
    this.el.innerHTML = `<div class="bb-loading">${esc(this.t('loading'))}</div>`;
    try {
      this.cat = await loadCatalog(this.config);
    } catch (e) {
      this.el.innerHTML = `<div class="bb-loading">${esc(this.t('loadError', { msg: e.message }))}</div>`;
      return;
    }
    // убрать из сохранённого состава то, чего больше нет в каталоге
    this.state.items = this.state.items.filter((i) => this.cat.flowerMap[i.flower] && this.cat.colorMap[i.flower][i.color]);
    if (this.state.paper && !this.cat.paperMap[this.state.paper]) this.state.paper = null;
    if (this.state.film && !this.cat.filmMap[this.state.film]) this.state.film = null;
    if (!saved(this)) {
      this.state.paper = this.cat.papers[0] ? this.cat.papers[0].id : null;
      this.state.film = this.cat.films[0] ? this.cat.films[0].id : null;
    }
    if (!this.state.items.length) this.state.step = 0;
    this.el.innerHTML = `<header class="bb-head" data-r="head"></header><main class="bb-main"><section class="bb-panel" data-r="panel" aria-live="off"></section><aside class="bb-stage" data-r="stage"></aside></main><div class="bb-bar" data-r="bar"></div><div class="bb-foot" data-r="foot"></div>`;
    this.regions = {};
    this.el.querySelectorAll('[data-r]').forEach((n) => (this.regions[n.dataset.r] = n));
    this.el.addEventListener('click', (e) => this.onClick(e));
    this.el.addEventListener('input', (e) => this.onInput(e));
    this.el.addEventListener('change', (e) => this.onChange(e));
    this.el.addEventListener('submit', (e) => this.onSubmit(e));
    this.render();
    function saved(app) { return !!app.load(); }
  }

  /* ---- обновление ---- */
  set(patch, regions) {
    Object.assign(this.state, patch);
    this.save();
    this.render(regions);
  }

  render(regions) {
    const all = !regions;
    const want = (r) => all || regions.indexOf(r) >= 0;
    const fk = this.root.activeElement && this.root.activeElement.getAttribute && this.root.activeElement.getAttribute('data-fk');
    this.el.setAttribute('lang', this.state.lang === 'kk' ? 'kk' : 'ru');
    this.el.setAttribute('data-step', this.state.step);
    if (want('head')) {
      this.regions.head.innerHTML = this.renderHead();
      const ol = this.regions.head.querySelector('.bb-steps ol');
      const cur = ol && ol.querySelector('[aria-current="step"]');
      if (cur && ol.scrollWidth > ol.clientWidth) ol.scrollLeft = cur.parentNode.offsetLeft - ol.clientWidth / 2 + cur.offsetWidth / 2;
    }
    if (want('panel')) this.regions.panel.innerHTML = this.renderPanel();
    const prev = (sel) => { const i = this.el.querySelector(sel); return i ? i.getAttribute('src') : null; };
    this._prevMain = prev('img.bb-main'); this._prevMini = prev('img.bb-mini'); this._prevTry = prev('img.bb-try');
    if (want('stage')) this.regions.stage.innerHTML = this.renderStage();
    if (want('bar')) this.regions.bar.innerHTML = this.renderBar();
    if (want('foot')) this.regions.foot.innerHTML = this.renderFoot();
    if (fk) {
      const n = this.el.querySelector(`[data-fk="${fk}"]`);
      if (n) n.focus({ preventScroll: true });
    }
  }

  canGo(step) { return step === 0 || cleanItems(this.state.items).length > 0; }

  goStep(n) {
    if (!this.canGo(n)) return;
    this.set({ step: n, errors: {} });
    const top = this.el.getBoundingClientRect().top;
    if (top < 0) this.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---- состав ---- */
  qtyOf(f, c) {
    const it = this.state.items.find((i) => i.flower === f && i.color === c);
    return it ? it.qty : 0;
  }
  setQty(f, c, q) {
    q = clamp(Math.round(q), 0, 999);
    let items = this.state.items.slice();
    const idx = items.findIndex((i) => i.flower === f && i.color === c);
    if (idx >= 0) items[idx] = { ...items[idx], qty: q };
    else if (q > 0) items.push({ flower: f, color: c, qty: q });
    items = items.filter((i) => i.qty > 0);
    this.state.ai = null;
    Object.assign(this.state, { items, catalogId: null });
    this.save();
    this.keepFocus(() => {
      if (this.state.step === 0) this.patchFlower(f); else this.render(['panel']);
      this.render(['head', 'stage', 'bar']);
    });
  }
  pulse() {}
  pickColor(f) {
    const p = this.state.pick[f];
    const fl = this.cat.flowerMap[f];
    if (p && this.cat.colorMap[f][p]) return p;
    const inB = this.state.items.find((i) => i.flower === f);
    return inB ? inB.color : fl.colors[0].id;
  }
  flowerLabel(f, c) {
    const fl = this.cat.flowerMap[f];
    const col = this.cat.colorMap[f][c];
    return fl.colors.length > 1 ? `${this.L(fl.name)}, ${this.L(col.name).toLowerCase()}` : this.L(fl.name);
  }

  /* ---- отрисовка в картинку (кэш) ---- */
  bqKey(sel) { return 'b|' + compKey(sel.items) + '|' + (sel.paper || '') + '|' + (sel.film || ''); }
  personKey(p) { return [p.gender, p.height, p.build].join('|'); }
  /* <img>, которая получит готовую картинку, как только она отрисуется. placeholder — что показывать пока */
  rimg(key, build, cls, placeholder, fallback) {
    if (RC.failed) return fallback ? fallback() : build();
    const u = rcSync(key);
    if (!u) rcGet(key, build).then((url) => this.fillImg(key, url)).catch(() => this.render());
    const src = u || placeholder;
    return `<img class="bb-r ${cls || ''}" data-rk="${esc(key)}" alt="" decoding="async"${src ? ` src="${src}"` : ''}>`;
  }
  fillImg(key, url) {
    if (!this.el) return;
    this.el.querySelectorAll('img[data-rk]').forEach((i) => { if (i.dataset.rk === key && i.getAttribute('src') !== url) i.src = url; });
  }
  bouquetImg(sel, cls, placeholder, opts) {
    const key = this.bqKey(sel) + (opts && opts.mini ? '|mini' : '');
    return this.rimg(key, () => bouquetSVG(sel, this.cat, { pad: opts && opts.mini ? 1 : 4, noShadow: !!(opts && opts.mini) }).svg, cls, placeholder,
      () => bouquetSVG(sel, this.cat, { pad: opts && opts.mini ? 1 : 4, noShadow: !!(opts && opts.mini) }).svg);
  }
  dimsOf(sel) { return rcMemo('d|' + this.bqKey(sel), () => buildBouquet(sel, this.cat, 'd').dims); }
  /* Точечное обновление строки цветка — без перерисовки всего списка (фото не мигают) */
  patchFlower(fid) {
    const li = this.regions.panel.querySelector(`li[data-row="${fid}"]`);
    if (!li || this.state.step !== 0) { this.render(['panel']); return; }
    const tmp = document.createElement('ul');
    tmp.innerHTML = this.flowerRow(this.cat.flowerMap[fid]);
    const nli = tmp.firstElementChild;
    const op = li.querySelector('.bb-photo'), np = nli.querySelector('.bb-photo');
    if (op && np && op.getAttribute('src') === np.getAttribute('src')) np.replaceWith(op);
    li.replaceWith(nli);
    const fl = this.regions.panel.querySelector('.bb-filters');
    if (fl) fl.outerHTML = this.filtersHTML();
  }
  keepFocus(fn) {
    const fk = this.root.activeElement && this.root.activeElement.getAttribute && this.root.activeElement.getAttribute('data-fk');
    fn();
    if (fk) { const n = this.el.querySelector(`[data-fk="${fk}"]`); if (n) n.focus({ preventScroll: true }); }
  }

  /* ---- события ---- */
  onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b || !this.el.contains(b) || b.disabled) return;
    const d = b.dataset;
    // Басылған батырма экранда сол орнында қалуы керек (iPhone Safari бетті өзі ұстамайды)
    const keep = ['step', 'next', 'prev', 'clear', 'take', 'choose', 'new', 'lang'].indexOf(d.act) < 0 && d.fk;
    const top0 = keep ? b.getBoundingClientRect().top : 0;
    this.handleAct(d);
    if (keep) {
      const fix = () => {
        const n = this.el.querySelector(`[data-fk="${d.fk}"]`);
        if (!n) return;
        const dy = n.getBoundingClientRect().top - top0;
        if (Math.abs(dy) > 1) window.scrollBy(0, dy);
      };
      fix();
      requestAnimationFrame(fix);
    }
  }
  handleAct(d) {
    switch (d.act) {
      case 'step': this.goStep(+d.n); break;
      case 'next': this.goStep(this.state.step + 1); break;
      case 'prev': this.goStep(this.state.step - 1); break;
      case 'lang': this.set({ lang: d.v }); break;
      case 'filter': this.set({ filter: d.v }, ['panel']); break;
      case 'color': this.state.pick = { ...this.state.pick, [d.f]: d.c }; this.save(); this.keepFocus(() => this.patchFlower(d.f)); break;
      case 'inc': this.setQty(d.f, d.c, this.qtyOf(d.f, d.c) + 1); break;
      case 'dec': this.setQty(d.f, d.c, this.qtyOf(d.f, d.c) - 1); break;
      case 'preset': this.setQty(d.f, d.c, +d.q); break;
      case 'remove': this.setQty(d.f, d.c, 0); break;
      case 'clear': this.state.ai = null; this.set({ items: [], catalogId: null, step: 0 }); break;
      case 'odd': {
        const main = cleanItems(this.state.items).filter((i) => this.cat.flowerMap[i.flower].group !== 'filler').sort((a, b2) => b2.qty - a.qty)[0];
        if (main) this.setQty(main.flower, main.color, main.qty + 1);
        break;
      }
      case 'paper': this.state.ai = null; this.set({ paper: d.v || null, catalogId: null }, ['panel', 'stage', 'bar']); this.pulse(); break;
      case 'film': this.state.ai = null; this.set({ film: d.v || null, catalogId: null }, ['panel', 'stage', 'bar']); this.pulse(); break;
      case 'take': {
        const bq = this.cat.bouquets.find((x) => x.id === d.id);
        if (bq) { this.state.ai = null; this.set({ items: bq.items.map((i) => ({ ...i })), paper: bq.paper || null, film: bq.film || null, catalogId: null }); }
        break;
      }
      case 'choose': this.set({ catalogId: d.id, step: 3 }); break;
      case 'gender': this.set({ person: { ...this.state.person, gender: d.v, height: DEFAULT_HEIGHT[d.v] } }, ['panel', 'stage']); break;
      case 'build': this.set({ person: { ...this.state.person, build: d.v } }, ['panel', 'stage']); break;
      case 'pose': this.set({ person: { ...this.state.person, pose: d.v } }, ['panel', 'stage']); break;
      case 'ai': this.runAI(); break;
      case 'deliv': this.state.customer.delivery = d.v; this.render(['panel']); break;
      case 'wa': this.openWhatsApp(); break;
      case 'new': this.state.order = null; this.state.ai = null; this.set({ items: [], catalogId: null, step: 0 }); break;
      default: break;
    }
  }
  onInput(e) {
    const n = e.target;
    if (n.name === 'height') {
      this.state.person.height = +n.value;
      const out = this.el.querySelector('[data-out="height"]');
      if (out) out.innerHTML = `${n.value}<small>${esc(this.t('cm'))}</small>`;
      clearTimeout(this._hT);
      this._hT = setTimeout(() => this.render(['stage']), 90);
    } else if (n.form && n.form.dataset.form === 'order' && n.name in this.state.customer) {
      this.state.customer[n.name] = n.value;
      if (this.state.errors[n.name]) { delete this.state.errors[n.name]; n.removeAttribute('aria-invalid'); }
    }
  }
  onChange(e) {
    if (e.target.name === 'height') { this.save(); this.render(['panel', 'stage']); }
  }
  onSubmit(e) {
    if (!e.target.dataset || e.target.dataset.form !== 'order') return;
    e.preventDefault();
    this.sendOrder();
  }

  /* ---- нейросеть ---- */
  async runAI() {
    const dims = buildBouquet(this.sel, this.cat, 'ai').dims;
    this.state.ai = { status: 'busy' };
    this.render(['panel']);
    try {
      const url = await generateAIImage(this.config, this.sel, this.cat, dims);
      this.state.ai = { status: 'done', url };
    } catch (err) {
      this.state.ai = { status: 'error', msg: err.message };
    }
    this.render(['panel']);
  }

  /* ---- заказ ---- */
  buildOrder() {
    const sel = this.sel, cat = this.cat, lang = this.state.lang;
    const price = priceOf(sel, cat);
    const bq = this.state.catalogId ? cat.bouquets.find((b) => b.id === this.state.catalogId) : null;
    const paper = sel.paper ? cat.paperMap[sel.paper] : null;
    const film = sel.film ? cat.filmMap[sel.film] : null;
    return {
      id: 'BB-' + Date.now().toString(36).toUpperCase(),
      createdAt: new Date().toISOString(),
      lang,
      items: price.lines.map((l) => ({
        flower: l.flower, color: l.color, qty: l.qty, unitPrice: l.unit, sum: l.sum,
        name: L(cat.flowerMap[l.flower].name, lang), colorName: L(cat.colorMap[l.flower][l.color].name, lang),
      })),
      paper: paper ? { id: paper.id, name: L(paper.name, lang), price: paper.price } : null,
      film: film ? { id: film.id, name: L(film.name, lang), price: film.price } : null,
      catalogBouquetId: bq ? bq.id : null,
      catalogBouquetName: bq ? L(bq.name, lang) : null,
      price: { flowers: price.flowers, wrap: price.wrap, service: price.service, composed: price.total },
      total: bq ? bq.price : price.total,
      currency: cat.currency,
      dims: buildBouquet(sel, cat, 'o').dims,
      person: { ...this.state.person },
      customer: { ...this.state.customer },
    };
  }
  validate() {
    const c = this.state.customer, er = {};
    if (!c.name.trim()) er.name = this.t('needName');
    if (c.phone.replace(/\D/g, '').length < 10) er.phone = this.t('needPhone');
    if (c.delivery === 'deliver' && !c.address.trim()) er.address = this.t('needAddress');
    return er;
  }
  async sendOrder() {
    const er = this.validate();
    if (!cleanItems(this.state.items).length) er.flowers = this.t('needFlowers');
    if (Object.keys(er).length) {
      this.state.errors = er;
      this.render(['panel']);
      const first = this.el.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    const data = this.buildOrder();
    this.state.order = { status: 'busy', data };
    this.render(['panel']);
    try {
      const res = await submitOrder(this.config, data, this.host);
      this.state.order = { status: 'done', data, saved: res.saved };
    } catch (err) {
      this.state.order = { status: 'error', data, msg: err.message };
      this.state.order.tooMany = /too_many_orders/.test(err.message);
    }
    this.render(['panel']);
  }
  waText(o) {
    const t = (k) => this.t(k);
    const lines = [t('waGreeting')];
    if (o.catalogBouquetName) lines.push(`${t('waCatalog')}: ${o.catalogBouquetName}`);
    o.items.forEach((i) => lines.push(`— ${i.name}${i.colorName && this.cat.flowerMap[i.flower].colors.length > 1 ? ', ' + i.colorName.toLowerCase() : ''} × ${i.qty}`));
    const wrap = [o.paper && o.paper.name, o.film && o.film.name].filter(Boolean).join(', ');
    if (wrap) lines.push(`${t('waWrap')}: ${wrap}`);
    lines.push(`${t('waSize')}: ≈ ${o.dims.width} × ${o.dims.height} см`);
    lines.push(`${t('waTotal')}: ${this.money(o.total)}`);
    const c = o.customer;
    if (c.name) lines.push(`${t('name')}: ${c.name}`);
    if (c.delivery === 'deliver' && c.address) lines.push(`${t('address')}: ${c.address}`);
    if (c.delivery === 'pickup') lines.push(t('pickup'));
    if (c.date) lines.push(`${t('date')}: ${c.date.replace('T', ' ')}`);
    if (c.card) lines.push(`${t('card')}: ${c.card}`);
    if (c.comment) lines.push(`${t('comment')}: ${c.comment}`);
    lines.push(`№ ${o.id}`);
    return lines.join('\n');
  }
  openWhatsApp() {
    const num = String(this.config.whatsapp || '').replace(/\D/g, '');
    if (!num) return;
    const o = (this.state.order && this.state.order.data) || this.buildOrder();
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(this.waText(o)), '_blank', 'noopener');
  }

  /* ================= Рендер ================= */
  renderHead() {
    const st = this.state;
    const steps = this.t('steps').map((s, i) => {
      const dis = !this.canGo(i);
      return `<li><button type="button" data-act="step" data-n="${i}" data-fk="step${i}" class="${i < st.step ? 'done' : ''}" ${i === st.step ? 'aria-current="step"' : ''} ${dis ? 'disabled' : ''}><span class="n">${i + 1}</span><span class="t">${esc(s)}</span></button></li>`;
    }).join('');
    const langs = [['ru', 'RU'], ['kk', 'KZ']].map(([v, l]) => `<button type="button" data-act="lang" data-v="${v}" aria-pressed="${st.lang === v}">${l}</button>`).join('');
    return `<div class="bb-shop">${esc(this.config.shopName || '')}</div><nav class="bb-steps" aria-label="Steps"><ol>${steps}</ol></nav><div class="bb-lang" role="group" aria-label="Language">${langs}</div>`;
  }

  renderPanel() {
    switch (this.state.step) {
      case 1: return this.panelWrap();
      case 2: return this.panelCatalog();
      case 3: return this.panelTry();
      case 4: return this.panelOrder();
      default: return this.panelFlowers();
    }
  }

  panelFlowers() {
    const st = this.state, cat = this.cat;
    const rows = cat.flowers.filter((f) => st.filter === 'all' || f.group === st.filter).map((f) => this.flowerRow(f)).join('');
    return `<div class="bb-intro"><h2>${esc(this.t('flowersTitle'))}</h2><p>${esc(this.t('flowersHint'))}</p></div>
      ${this.filtersHTML()}<ul class="bb-flowers">${rows}</ul>`;
  }

  filtersHTML() {
    const st = this.state, cat = this.cat;
    const filters = [['all', 'filterAll'], ['main', 'filterMain'], ['accent', 'filterAccent'], ['filler', 'filterFiller']]
      .filter(([v]) => v === 'all' || cat.flowers.some((f) => f.group === v))
      .map(([v, k]) => `<button type="button" class="bb-chip" data-act="filter" data-v="${v}" data-fk="flt${v}" aria-pressed="${st.filter === v}">${esc(this.t(k))}</button>`).join('');
    const n = stemsCount(st.items, cat, true);
    const reset = n ? `<button type="button" class="bb-reset" data-act="clear" data-fk="reset">${esc(this.t('resetCart', { n }))}</button>` : '';
    return `<div class="bb-filters">${filters}${reset}</div>`;
  }

  flowerRow(f) {
    const cid = this.pickColor(f.id);
    const col = this.cat.colorMap[f.id][cid];
    const q = this.qtyOf(f.id, cid);
    const totalF = this.state.items.filter((i) => i.flower === f.id).reduce((a, i) => a + i.qty, 0);
    const name = this.L(f.name);
    const label = this.flowerLabel(f.id, cid);
    const sw = f.colors.map((c) => {
      const cq = this.qtyOf(f.id, c.id);
      return `<button type="button" class="bb-sw" style="--c:${c.hex}" data-act="color" data-f="${f.id}" data-c="${c.id}" data-fk="sw-${f.id}-${c.id}" aria-pressed="${c.id === cid}" title="${esc(this.L(c.name))}" aria-label="${esc(this.L(c.name))}${cq ? ', ' + cq : ''}"><span class="dot"></span>${cq ? `<span class="cnt">${cq}</span>` : ''}</button>`;
    }).join('');
    const photo = col.sprite
      ? `<img class="bb-photo sprite" src="${esc(col.thumb || col.sprite)}" alt="" loading="lazy" decoding="async" width="64" height="64">`
      : f.photo
      ? `<img class="bb-photo" src="${esc(f.photo)}" alt="" loading="lazy" ${f.photoCredit ? `title="${esc(f.photoCredit)}"` : ''}>`
      : `<span class="bb-photo-svg">${flowerIconSVG(f, col, 54)}</span>`;
    const presets = (f.group === 'main' ? PRESETS_MAIN : PRESETS_SMALL).map((n) =>
      `<button type="button" data-act="preset" data-f="${f.id}" data-c="${cid}" data-q="${n}" data-fk="pr-${f.id}-${n}" aria-pressed="${q === n}">${n}</button>`).join('');
    return `<li class="bb-row ${totalF ? 'has' : ''}" data-row="${f.id}">
      ${photo}
      <div><div class="bb-row-top"><h3>${esc(name)}</h3><span class="bb-price">${this.money(f.price)} <small>${esc(this.t('perStem'))}</small></span></div>
      <p class="bb-note">${esc(this.L(f.note))}</p></div>
      <div class="bb-row-ctl">
        <div class="bb-swatches" role="group" aria-label="${esc(name)}">${sw}</div>
        <span class="bb-cname">${esc(this.L(col.name))}</span>
        <span class="bb-stepper"><button type="button" data-act="dec" data-f="${f.id}" data-c="${cid}" data-fk="dec-${f.id}" ${q ? '' : 'disabled'} aria-label="${esc(this.t('removeOne', { name: label }))}">−</button><output aria-live="polite">${q}</output><button type="button" data-act="inc" data-f="${f.id}" data-c="${cid}" data-fk="inc-${f.id}" aria-label="${esc(this.t('addOne', { name: label }))}">+</button></span>
      </div>
      ${q ? `<div class="bb-presets">${presets}</div>` : ''}
    </li>`;
  }

  panelWrap() {
    const st = this.state, cat = this.cat;
    const papers = cat.papers.map((p) => `<button type="button" class="bb-tile" data-act="paper" data-v="${p.id}" data-fk="pa-${p.id}" aria-pressed="${st.paper === p.id}">${paperSwatchSVG(p)}<span class="nm">${esc(this.L(p.name))}</span><span class="pr">${this.money(p.price)}</span></button>`).join('');
    const films = cat.films.map((p) => `<button type="button" class="bb-tile" data-act="film" data-v="${p.id}" data-fk="fi-${p.id}" aria-pressed="${st.film === p.id}">${filmSwatchSVG(p)}<span class="nm">${esc(this.L(p.name))}</span><span class="pr">${this.money(p.price)}</span></button>`).join('');
    const none = (act, label, on) => `<button type="button" class="bb-tile" data-act="${act}" data-v="" data-fk="${act}-none" aria-pressed="${on}"><span class="none">∅</span><span class="nm">${esc(label)}</span><span class="pr">0</span></button>`;
    return `<div class="bb-intro"><h2>${esc(this.t('wrapTitle'))}</h2><p>${esc(this.t('wrapHint'))}</p></div>
      <h3 class="bb-sub">${esc(this.t('paper'))}</h3><div class="bb-tiles">${papers}${none('paper', this.t('noPaper'), !st.paper)}</div>
      <p class="bb-note-small">${esc(this.t('ribbonNote'))}</p>
      <h3 class="bb-sub">${esc(this.t('film'))}</h3><div class="bb-tiles">${films}${none('film', this.t('noFilm'), !st.film)}</div>`;
  }

  bouquetPic(b) {
    if (b.photo) return `<img src="${esc(b.photo)}" alt="" loading="lazy">`;
    return this.bouquetImg({ items: b.items, paper: b.paper, film: b.film }, 'bb-pic', null, { mini: true });
  }
  compText(items) {
    return items.map((i) => `${this.flowerLabel(i.flower, i.color)} × ${i.qty}`).join(', ');
  }

  panelCatalog() {
    const cat = this.cat, sel = this.sel;
    const m = findMatches(sel, cat);
    const price = priceOf(sel, cat);
    let html = '';
    if (m.exact) {
      const b = m.exact, chosen = this.state.catalogId === b.id;
      html += `<div class="bb-intro"><h2>${esc(this.t('matchExactTitle'))}</h2><p>${esc(this.t('matchExactText'))}</p></div>
      <div class="bb-match exact"><div class="pic">${this.bouquetPic(b)}</div><div>
        <h3>${esc(this.L(b.name))}</h3><p class="meta">${esc(this.compText(b.items))}</p>
        <div class="prices"><span>${esc(this.t('catalogPrice'))}<b>${this.money(b.price)}</b></span>${b.price !== price.total ? `<span>${esc(this.t('yourPrice'))}<b>${this.money(price.total)}</b></span>` : ''}</div>
        <button type="button" class="bb-btn" data-act="choose" data-id="${b.id}" data-fk="choose">${esc(chosen ? this.t('chosenCatalog') : this.t('chooseCatalog'))}</button>
      </div></div>`;
    } else {
      html += `<div class="bb-intro"><h2>${esc(this.t('matchNoneTitle'))}</h2><p>${esc(this.t('matchNoneText'))}</p></div>`;
      const aiOn = !!(this.config.ai && (this.config.ai.endpoint || typeof this.config.ai.generate === 'function'));
      html += aiOn || this.config.debug ? this.aiBlock() : `<p class="bb-note-small">${esc(this.t('sketchNote'))}</p>`;
    }
    if (m.similar.length) {
      html += `<h3 class="bb-sub">${esc(this.t('similarTitle'))}</h3><p class="bb-note-small" style="margin:-6px 0 8px">${esc(this.t('similarText'))}</p><ul class="bb-similar">`;
      m.similar.forEach(({ b, score }) => {
        html += `<li><div class="pic">${this.bouquetPic(b)}</div><div><h4>${esc(this.L(b.name))}</h4><p>${esc(this.compText(b.items))}</p><p>${this.money(b.price)}, ${esc(this.t('matchPct', { p: Math.round(score * 100) }))}</p></div>
          <button type="button" class="bb-btn ghost" data-act="take" data-id="${b.id}">${esc(this.t('takeComposition'))}</button></li>`;
      });
      html += '</ul>';
    }
    return html;
  }

  aiBlock() {
    const ai = this.state.ai;
    const enabled = !!(this.config.ai && (this.config.ai.endpoint || typeof this.config.ai.generate === 'function'));
    const dims = this.dimsOf(this.sel);
    let body = `<h3>${esc(this.t('aiTitle'))}</h3><p>${esc(this.t('aiText'))}</p>`;
    if (!enabled) body += `<p><b>${esc(this.t('aiSoon'))}</b></p>`;
    else if (ai && ai.status === 'busy') body += `<p aria-live="polite">${esc(this.t('aiWorking'))}</p>`;
    else body += `<button type="button" class="bb-btn" data-act="ai" data-fk="ai">${esc(this.t('aiButton'))}</button>`;
    if (ai && ai.status === 'done' && ai.url) body += `<img src="${esc(ai.url)}" alt="${esc(this.t('aiTitle'))}">`;
    if (ai && ai.status === 'error') body += `<p class="bb-err">${esc(this.t('aiError', { msg: ai.msg }))}</p>`;
    if (this.config.debug) {
      const p = buildAIPrompt(this.sel, this.cat, dims);
      body += `<details><summary>${esc(this.t('aiPrompt'))}</summary><pre>${esc(p.prompt)}\n\nNEGATIVE: ${esc(p.negative)}</pre></details>`;
    }
    return `<div class="bb-ai">${body}</div>`;
  }

  panelTry() {
    const p = this.state.person;
    const seg = (act, opts, cur) => `<div class="bb-seg" role="group">${opts.map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}" data-fk="${act}-${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
    const sel = this.sel, base = 'mt|' + this.bqKey(sel) + '|' + this.personKey(p);
    const box = rcMemo('box|' + base, () => mannequinBox(p, sel, this.cat));
    const poses = POSES.map((po) => `<button type="button" class="bb-pose" data-act="pose" data-v="${po}" data-fk="pose-${po}" aria-pressed="${p.pose === po}"><span class="pv">${this.rimg(base + '|' + po, () => mannequinSVG({ ...p, pose: po }, sel, this.cat, { box, mini: true }), 'bb-thumb')}</span>${esc(this.t('poses')[po])}</button>`).join('');
    const minH = p.gender === 'm' ? 150 : 140, maxH = p.gender === 'm' ? 205 : 195;
    return `<div class="bb-intro"><h2>${esc(this.t('tryTitle'))}</h2><p>${esc(this.t('tryHint'))}</p></div>
      <div class="bb-field">${seg('gender', [['f', this.t('woman')], ['m', this.t('man')]], p.gender)}</div>
      <div class="bb-field"><label class="bb-label" for="bb-h">${esc(this.t('height'))}</label>
        <div class="bb-height"><output data-out="height">${p.height}<small>${esc(this.t('cm'))}</small></output>
        <input id="bb-h" class="bb-range" type="range" name="height" min="${minH}" max="${maxH}" step="1" value="${p.height}" data-fk="height"></div></div>
      <div class="bb-field"><span class="bb-label">${esc(this.t('build'))}</span>${seg('build', [['slim', this.t('slim')], ['regular', this.t('regular')], ['plus', this.t('plus')]], p.build)}</div>
      <div class="bb-field"><span class="bb-label">${esc(this.t('pose'))}</span><div class="bb-poses">${poses}</div></div>`;
  }

  panelOrder() {
    const o = this.state.order;
    if (o && o.status === 'done') {
      return `<div class="bb-done"><h2>${esc(this.t('sentTitle'))}</h2><p>${esc(this.t('sentText', { phone: o.data.customer.phone }))}</p>
        <div class="bb-actions">${this.config.whatsapp ? `<button type="button" class="bb-btn wa" data-act="wa">${esc(this.t('whatsapp'))}</button>` : ''}<button type="button" class="bb-btn ghost" data-act="new">${esc(this.t('newOrder'))}</button></div></div>`;
    }
    const c = this.state.customer, er = this.state.errors;
    const fld = (name, label, type = 'text', extra = '') => `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(c[name])}" ${er[name] ? 'aria-invalid="true"' : ''} ${extra}>${er[name] ? `<span class="err">${esc(er[name])}</span>` : ''}</label>`;
    const busy = o && o.status === 'busy';
    const canSend = !!(this.config.supabase || this.config.orderEndpoint || this.config.onOrder);
    return `<div class="bb-intro"><h2>${esc(this.t('orderTitle'))}</h2><p>${esc(this.t('orderHint'))}</p></div>
      <form class="bb-form" data-form="order" novalidate>
        <div class="two">${fld('name', this.t('name'), 'text', 'autocomplete="name"')}${fld('phone', this.t('phone'), 'tel', 'autocomplete="tel" inputmode="tel" placeholder="+7 7__ ___ __ __"')}</div>
        <div><span class="bb-label">${esc(this.t('delivery'))}</span><div class="bb-seg" role="group">
          <button type="button" data-act="deliv" data-v="deliver" aria-pressed="${c.delivery === 'deliver'}">${esc(this.t('deliver'))}</button>
          <button type="button" data-act="deliv" data-v="pickup" aria-pressed="${c.delivery === 'pickup'}">${esc(this.t('pickup'))}</button></div></div>
        ${c.delivery === 'deliver' ? fld('address', this.t('address'), 'text', 'autocomplete="street-address"') : ''}
        ${fld('date', this.t('date'), 'datetime-local')}
        <label>${esc(this.t('card'))}<textarea name="card" placeholder="${esc(this.t('cardPh'))}">${esc(c.card)}</textarea></label>
        <label>${esc(this.t('comment'))}<textarea name="comment">${esc(c.comment)}</textarea></label>
        ${er.flowers ? `<p class="bb-err">${esc(er.flowers)}</p>` : ''}
        ${o && o.status === 'error' ? `<p class="bb-err">${esc(o.tooMany ? this.t('tooMany') : this.t('sendError', { msg: o.msg }))}</p>` : ''}
        <div class="bb-actions">
          ${canSend ? `<button type="submit" class="bb-btn" ${busy ? 'disabled' : ''}>${esc(busy ? this.t('sending') : this.t('submit'))}</button>` : ''}
          ${this.config.whatsapp ? `<button type="button" class="bb-btn ${canSend ? 'ghost' : 'wa'}" data-act="wa">${esc(this.t('whatsapp'))}</button>` : ''}
        </div>
      </form>`;
  }

  renderStage() {
    const st = this.state, cat = this.cat, sel = this.sel;
    const empty = !sel.items.length;
    if (st.step === 3 && !empty) {
      const p = st.person;
      const key = 'm|' + this.bqKey(sel) + '|' + this.personKey(p) + '|' + (p.pose || 'front');
      const box = rcMemo('box|' + key, () => mannequinBox(p, sel, cat, [p.pose || 'front']));
      const svg = this.rimg(key, () => mannequinSVG(p, sel, cat, { label: this.t('tryTitle'), box }), 'bb-try', this._prevTry);
      const dims = this.dimsOf(sel);
      const ar = `${f1(box.x1 - box.x0)} / ${f1(box.y1 - box.y0)}`;
      return `<div class="bb-stage-in"><div class="bb-canvas try"><div class="bb-fit" style="aspect-ratio:${ar}">${svg}</div></div>
        <p class="bb-tryinfo">${esc(this.t('tryInfo', { w: dims.width, h: dims.height, H: p.height }))}</p>
        ${this.navHTML()}</div>`;
    }
    let canvas;
    if (empty) {
      canvas = `<div class="bb-empty"><svg viewBox="-30 -40 60 70" aria-hidden="true"><path d="M-2.5,1Q-16,-14 -14,-30Q0,-36 14,-30Q16,-14 2.5,1Z" fill="none" stroke="#9DB4A5" stroke-width=".8" stroke-dasharray="2 1.6"/><path d="M0,1L-3,26M0,1L0,27M0,1L3,26" stroke="#9DB4A5" stroke-width=".8"/></svg><p>${esc(this.t('emptyStage'))}</p></div>`;
    } else {
      const dims = this.dimsOf(sel);
      const bq = st.catalogId ? cat.bouquets.find((b) => b.id === st.catalogId) : null;
      canvas = this.bouquetImg(sel, 'bb-main', this._prevMain) + `<div class="bb-dims">${esc(this.t('sizeLabel'))}: <b>${esc(this.t('size', { w: dims.width, h: dims.height }))}</b></div>` + (bq ? `<div class="bb-badge">${esc(this.L(bq.name))}</div>` : '');
    }
    return `<div class="bb-stage-in"><div class="bb-canvas">${canvas}</div>${this.oddHTML()}${this.receiptHTML()}${this.navHTML()}</div>`;
  }

  oddHTML() {
    const n = stemsCount(this.state.items, this.cat, false);
    if (!n || n % 2 === 1 || this.state.step > 1) return '';
    return `<div class="bb-odd" role="note"><span>${esc(this.t('oddHint'))}</span><button type="button" data-act="odd" data-fk="odd">${esc(this.t('oddAdd'))}</button></div>`;
  }

  receiptHTML() {
    const st = this.state, cat = this.cat, sel = this.sel;
    if (!sel.items.length) return '';
    const pr = priceOf(sel, cat);
    const bq = st.catalogId ? cat.bouquets.find((b) => b.id === st.catalogId) : null;
    const lines = pr.lines.map((l) => {
      const c = cat.colorMap[l.flower][l.color];
      const label = this.flowerLabel(l.flower, l.color);
      return `<li><span class="dot" style="--c:${c.hex}"></span><span>${esc(label)}</span><span class="q">× ${l.qty}</span><span class="s">${this.money(l.sum)}</span><button type="button" class="x" data-act="remove" data-f="${l.flower}" data-c="${l.color}" aria-label="${esc(this.t('remove'))}: ${esc(label)}">×</button></li>`;
    }).join('');
    const paper = sel.paper ? cat.paperMap[sel.paper] : null, film = sel.film ? cat.filmMap[sel.film] : null;
    let extra = '';
    if (paper) extra += `<li class="sub"><span class="dot" style="--c:${paper.color}"></span><span>${esc(this.t('paper'))}: ${esc(this.L(paper.name).toLowerCase())}</span><span></span><span class="s">${this.money(paper.price)}</span><span></span></li>`;
    if (film) extra += `<li class="sub"><span class="dot" style="--c:#F4F7FA"></span><span>${esc(this.t('film'))}: ${esc(this.L(film.name).toLowerCase())}</span><span></span><span class="s">${this.money(film.price)}</span><span></span></li>`;
    if (pr.service) extra += `<li class="sub"><span></span><span>${esc(this.t('lineService'))}</span><span></span><span class="s">${this.money(pr.service)}</span><span></span></li>`;
    const total = bq ? `<b><s>${this.money(pr.total)}</s>${this.money(bq.price)}</b>` : `<b>${this.money(pr.total)}</b>`;
    return `<div class="bb-receipt"><div class="bb-receipt-head"><h3>${esc(this.t('composition'))}</h3><button type="button" class="bb-link" data-act="clear">${esc(this.t('clear'))}</button></div>
      <ul class="bb-lines">${lines}${extra}</ul><div class="bb-total" aria-live="polite"><span>${esc(this.t('total'))}</span>${total}</div></div>`;
  }

  navHTML() {
    const st = this.state;
    const nextLabels = this.t('next');
    const can = cleanItems(st.items).length > 0;
    const back = st.step > 0 ? `<button type="button" class="bb-btn ghost" data-act="prev" data-fk="prev">${esc(this.t('back'))}</button>` : '';
    const next = st.step < 4 ? `<button type="button" class="bb-btn grow" data-act="next" data-fk="next" ${can ? '' : 'disabled'}>${esc(nextLabels[st.step])}</button>` : '';
    const hint = !can && st.step === 0 ? `<p class="bb-hint">${esc(this.t('needFlowers'))}</p>` : '';
    return `<div class="bb-nav">${back}${next}</div>${hint}`;
  }

  renderBar() {
    const st = this.state, sel = this.sel;
    const n = stemsCount(st.items, this.cat, true);
    const pr = priceOf(sel, this.cat);
    const bq = st.catalogId ? this.cat.bouquets.find((b) => b.id === st.catalogId) : null;
    const mini = n ? `<span class="mini">${this.bouquetImg(sel, 'bb-mini', this._prevMini, { mini: true })}</span>` : '';
    const next = st.step < 4 ? `<button type="button" class="bb-btn" data-act="next" ${n ? '' : 'disabled'}>${esc(this.t('next')[st.step])}</button>` : '';
    return `${mini}<span class="sum"><b>${this.money(bq ? bq.price : pr.total)}</b><small>${esc(this.t('stems', { n }))}</small></span>${next}`;
  }

  renderFoot() {
    if (this.config.credits === false) return '';
    const hasWiki = this.cat.flowers.some((f) => f.photoCredit && !f.colors.every((c) => c.sprite));
    return hasWiki ? `<a href="https://commons.wikimedia.org" target="_blank" rel="noopener">${esc(this.t('credits'))}</a>` : '';
  }
}

/* ===== main.js ===== */
/* ---------- Публичный API ----------
 *  BouquetBuilder.mount('#el', { shopName, lang, supabase, whatsapp, ai, onOrder, ... })
 *  или просто <div data-bouquet-builder data-config='{"shopName":"..."}'></div>
 */
function loadFontsOnce() {
  if (document.querySelector('link[data-bb-fonts]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Lora:wght@400;500;600&family=Onest:wght@400;500;600;700&display=swap';
  l.setAttribute('data-bb-fonts', '');
  document.head.appendChild(l);
}

function mount(target, config) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) throw new Error('BouquetBuilder: элемент не найден: ' + target);
  if (el.__bouquetBuilder) return el.__bouquetBuilder.api;
  const cfg = Object.assign({ assetsBase: SCRIPT_BASE, fonts: true }, window.BouquetBuilderConfig || {}, config || {});
  if (cfg.fonts !== false) loadFontsOnce();
  const app = new BouquetApp(el, cfg);
  const ready = app.init();
  const api = {
    app,
    ready,
    /** текущий состав: { items, paper, film } */
    getSelection: () => app.sel,
    /** задать состав программно (например, из карточки товара) */
    setSelection(sel) {
      app.set({ items: (sel.items || []).map((i) => ({ ...i })), paper: sel.paper || null, film: sel.film || null, catalogId: null });
    },
    /** промпт для нейросети по текущему составу */
    getPrompt: () => buildAIPrompt(app.sel, app.cat, buildBouquet(app.sel, app.cat, 'p').dims),
    setLang: (lang) => app.set({ lang }),
    goTo: (step) => app.goStep(step),
  };
  el.__bouquetBuilder = { app, api };
  return api;
}

function autoMount() {
  document.querySelectorAll('[data-bouquet-builder]').forEach((el) => {
    if (el.__bouquetBuilder) return;
    let cfg = {};
    try { cfg = JSON.parse(el.getAttribute('data-config') || '{}'); } catch (e) { console.error('BouquetBuilder: неверный data-config', e); }
    mount(el, cfg);
  });
}

window.BouquetBuilder = Object.assign(window.BouquetBuilder || {}, {
  version: VERSION,
  mount,
  autoMount,
  _internal: { buildBouquet, bouquetSVG, flowerIconSVG, normalizeCatalog, mannequinSVG, mannequinBox, buildAIPrompt, findMatches, priceOf, DEFAULT_CATALOG, SCRIPT_BASE },
});

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
else autoMount();

})();
