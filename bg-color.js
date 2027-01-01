(() => {
  const DEFAULT_COLOR = "#f8fafc";
  const STORAGE_KEY = "tez_qr_card.page_bg_color";
  const PRESETS = [
    { color: "#f8fafc", label: "Ашық сұр" },
    { color: "#dbeafe", label: "Көгілдір" },
    { color: "#dcfce7", label: "Жасыл" },
    { color: "#fef3c7", label: "Сары" },
    { color: "#1e293b", label: "Қою көк-сұр" },
    { color: "#312e81", label: "Қою күлгін" }
  ];

  function hasDarkBackground(color) {
    const channels = color.match(/[a-f\d]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
    const luminance = channels
      .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
      .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
    return luminance < 0.18;
  }

  function initializeBackgroundControls() {
    if (!document.body) return;

    const themeColor = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(Object.assign(document.createElement("meta"), {
      name: "theme-color",
      content: DEFAULT_COLOR
    }));
    const slot = document.querySelector("[data-bg-color-slot]");
    const showPanel = Boolean(slot);
    const panel = document.createElement("section");
    panel.setAttribute("aria-label", "Бет фонының түсін баптау");
    panel.style.cssText = "position:static;box-sizing:border-box;width:100%;display:grid;gap:8px;padding:12px;border:1px solid #cbd5e1;border-radius:16px;background:#fff;color:#0f172a;box-shadow:0 4px 12px rgba(15,23,42,.08);font:14px/1.4 system-ui,sans-serif";

    const heading = document.createElement("strong");
    heading.textContent = "Бет фоны";
    panel.append(heading);

    const controls = document.createElement("div");
    controls.style.cssText = "display:flex;align-items:center;gap:8px";
    const pickerLabel = document.createElement("label");
    pickerLabel.textContent = "Түс таңдау";
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = DEFAULT_COLOR;
    picker.setAttribute("aria-label", "Фон түсін таңдау");
    picker.style.cssText = "width:44px;height:36px;padding:0;border:0;background:transparent;cursor:pointer";
    pickerLabel.append(picker);
    controls.append(pickerLabel);

    const presets = document.createElement("div");
    presets.setAttribute("role", "group");
    presets.setAttribute("aria-label", "Дайын фон түстері");
    presets.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
    const presetButtons = PRESETS.map(({ color, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.title = label;
      button.setAttribute("aria-label", `${label} фон`);
      button.setAttribute("aria-pressed", "false");
      button.style.cssText = `width:28px;height:28px;padding:0;border:1px solid #94a3b8;border-radius:50%;background:${color};cursor:pointer`;
      button.addEventListener("click", () => applyColor(color, true));
      presets.append(button);
      return { button, color };
    });
    controls.append(presets);
    panel.append(controls);

    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "Бастапқы";
    reset.style.cssText = "min-height:36px;padding:6px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a;font:inherit;font-weight:600;cursor:pointer";
    panel.append(reset);

    const status = document.createElement("span");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    panel.append(status);

    function applyColor(color, save) {
      if (!/^#[0-9a-f]{6}$/i.test(color)) return;
      document.body.style.backgroundColor = color;
      document.body.dataset.backgroundContrast = hasDarkBackground(color) ? "dark" : "light";
      if (showPanel) picker.value = color;
      themeColor.content = color;
      if (showPanel) {
        presetButtons.forEach(({ button, color: presetColor }) => {
          button.setAttribute("aria-pressed", String(presetColor === color.toLowerCase()));
        });
      }
      if (save) {
        try {
          localStorage.setItem(STORAGE_KEY, color.toLowerCase());
          if (showPanel) status.textContent = "Фон түсі сақталды.";
        } catch (error) {
          console.error("Фон түсін сақтау мүмкін болмады.", error);
          if (showPanel) status.textContent = "Фон түсі сақталмады.";
        }
      }
    }

    if (showPanel) {
      picker.addEventListener("input", () => applyColor(picker.value, true));
      reset.addEventListener("click", () => {
        applyColor(DEFAULT_COLOR, false);
        try {
          localStorage.removeItem(STORAGE_KEY);
          status.textContent = "Бастапқы фон қалпына келтірілді.";
        } catch (error) {
          console.error("Сақталған фон түсін өшіру мүмкін болмады.", error);
          status.textContent = "Бастапқы фон қойылды, бірақ сақтау дерегін өшіру мүмкін болмады.";
        }
      });
      slot.append(panel);
    }

    try {
      const savedColor = localStorage.getItem(STORAGE_KEY);
      applyColor(savedColor && /^#[0-9a-f]{6}$/i.test(savedColor) ? savedColor : DEFAULT_COLOR, false);
    } catch (error) {
      console.error("Сақталған фон түсін оқу мүмкін болмады.", error);
      applyColor(DEFAULT_COLOR, false);
      status.textContent = "Сақталған фон түсін оқу мүмкін болмады.";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeBackgroundControls, { once: true });
  } else {
    initializeBackgroundControls();
  }
})();
