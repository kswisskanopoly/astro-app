import {
  calculateBirthProfile, calculatePersonalCycles, buildPersonalCalendar,
  compareBirthProfiles, NUMBER_THEMES, DAILY_AFFIRMATIONS, CRYSTAL_ASSOCIATIONS, parseISODate
} from "/js/personal-insights.mjs";

const $ = id => document.getElementById(id);
const STORE_KEY = "astro.personalInsights.profile.v1";
let activeBirthDate = null;
let selectedCalendarDay = null;

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}
function numberCard(label, value, detail) {
  const card = make("article", "card insights-number-card");
  card.append(make("h3", "", label), make("strong", "", value), make("p", "insights-muted", detail));
  return card;
}
function statCard(label, value, detail) {
  const card = make("article", "card insights-stat");
  card.append(make("span", "", label), make("strong", "", value), make("p", "insights-muted", detail));
  return card;
}
function status(id, message, state = "error") {
  const node = $(id); node.textContent = message; node.dataset.state = state;
}
function localISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}
function monthValue(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
}
function safeStorageRead() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch { return null; }
}
function renderProfile(date, name) {
  const profile = calculateBirthProfile(date, name);
  activeBirthDate = date;
  selectedCalendarDay = null;
  $("dashboard").hidden = false;
  const today = calculatePersonalCycles(date, localISODate());
  $("cycleSummary").replaceChildren(
    statCard("Personal Year · current year", today.personalYear, today.themes.year),
    statCard("Personal Month · current month", today.personalMonth, today.themes.month),
    statCard("Personal Day · today", today.personalDay, today.themes.day)
  );
  const core = $("coreNumbers"); core.replaceChildren(
    numberCard("Life Path", profile.lifePath, profile.themes.lifePath),
    numberCard("Birth Day", profile.birthDay, profile.themes.birthDay),
    numberCard("Attitude", profile.attitude, profile.themes.attitude)
  );
  const names = $("nameNumbers"); names.replaceChildren();
  if (profile.nameNumbers) {
    $("namePrompt").textContent = "Name numbers use the Pythagorean A–Z mapping described below.";
    names.append(
      numberCard("Expression", profile.nameNumbers.expression, NUMBER_THEMES[profile.nameNumbers.expression]),
      numberCard("Soul Urge", profile.nameNumbers.soulUrge, NUMBER_THEMES[profile.nameNumbers.soulUrge] || "No vowel letters (A, E, I, O, U) were found in this name."),
      numberCard("Personality", profile.nameNumbers.personality, NUMBER_THEMES[profile.nameNumbers.personality] || "No consonant letters were found in this name."),
      numberCard("Maturity", profile.maturity, NUMBER_THEMES[profile.maturity])
    );
  } else {
    $("namePrompt").textContent = "No name was entered. Date-based numbers are available; name-based numbers remain optional.";
  }
  $("profileSummary").textContent = "Profile calculated for " + date + ". The traditional Life Path theme is “" + profile.themes.lifePath + "”. This is a reflection prompt, not a fixed description of you.";
  const karmic = $("karmicNumbers"); karmic.replaceChildren();
  if (profile.karmicDebt.length) {
    for (const item of profile.karmicDebt) karmic.append(numberCard(item.label, item.number, "A traditional karmic-debt label; interpretations vary by numerology tradition."));
  } else {
    karmic.append(make("p", "insights-muted", "No 13, 14, 16 or 19 compound number was identified in this profile under ASTRO’s published method."));
  }
  $("dailyReflection").replaceChildren(
    numberCard("Personal Day affirmation", today.personalDay, DAILY_AFFIRMATIONS[today.personalDay]),
    numberCard("Personal Year crystal association", CRYSTAL_ASSOCIATIONS[today.personalYear], "A cultural symbolic association only; no health or protective effect is claimed.")
  );
  $("calendarMonth").value = monthValue();
  renderCalendar();
  return profile;
}
function renderCalendar() {
  if (!activeBirthDate) {
    status("calendarStatus", "Calculate a profile first to use the personal calendar.");
    return;
  }
  const raw = $("calendarMonth").value || monthValue();
  const match = /^(\d{4})-(\d{2})$/.exec(raw);
  if (!match) { status("calendarStatus", "Choose a valid calendar month."); return; }
  const year = Number(match[1]), month = Number(match[2]);
  let calendar;
  try { calendar = buildPersonalCalendar(activeBirthDate, year, month); }
  catch (error) { status("calendarStatus", error.message || "Choose a valid calendar month."); return; }
  const personalYear = calendar.personalYear;
  const current = calendar.days.find(day => day.day === selectedCalendarDay) || calendar.days[0];
  $("calendarCycles").replaceChildren(
    statCard("Personal Year", personalYear, NUMBER_THEMES[personalYear]),
    statCard("Personal Month", calendar.personalMonth, NUMBER_THEMES[calendar.personalMonth]),
    statCard("Selected Personal Day", current.personalDay, current.theme)
  );
  const grid = $("personalCalendar"); grid.replaceChildren();
  for (const day of ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]) grid.append(make("div","calendar-weekday",day));
  for (let i=0;i<calendar.offset;i++) grid.append(make("div","calendar-empty",""));
  for (const item of calendar.days) {
    const button = make("button","calendar-day" + (localISODate() === raw + "-" + String(item.day).padStart(2,"0") ? " today" : ""));
    button.type = "button";
    button.setAttribute("aria-pressed", String(item.day === current.day));
    button.setAttribute("aria-label", raw + "-" + String(item.day).padStart(2,"0") + ", Personal Day " + item.personalDay + ": " + item.theme);
    button.append(make("strong","",item.day),make("span","","No. " + item.personalDay));
    button.addEventListener("click", () => { selectedCalendarDay = item.day; renderCalendar(); });
    grid.append(button);
  }
  const detail = $("calendarDetail"); detail.replaceChildren(
    make("h3","","Day " + current.day + " · Personal Day " + current.personalDay),
    make("p","",current.theme),
    make("small","insights-muted","Calendar date: " + raw + "-" + String(current.day).padStart(2,"0") + ". Traditional cycle label only.")
  );
  status("calendarStatus", "Calendar calculated locally for " + raw + ".", "success");
}
$("profileForm").addEventListener("submit", event => {
  event.preventDefault();
  const date = $("birthDate").value;
  const name = $("fullName").value.trim();
  if (!parseISODate(date)) { status("profileStatus","Enter a valid date of birth."); $("dashboard").hidden = true; return; }
  try {
    const profile = renderProfile(date, name);
    if ($("saveProfile").checked) {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({birthDate:date, fullName:name, savedAt:new Date().toISOString()}));
        status("profileStatus","Your dashboard is ready. Profile saved on this device only.", "success");
      } catch {
        status("profileStatus","Dashboard calculated, but this browser did not allow local saving. Your calculation remains on screen.", "success");
      }
    } else {
      status("profileStatus","Your dashboard is ready. No profile was saved.", "success");
    }
  } catch (error) {
    status("profileStatus",error.message || "Unable to calculate this profile.");
    $("dashboard").hidden = true;
  }
});
$("loadProfile").addEventListener("click", () => {
  const saved = safeStorageRead();
  if (!saved || !parseISODate(saved.birthDate) || (saved.fullName !== undefined && typeof saved.fullName !== "string") || (saved.fullName || "").length > 120) { status("profileStatus","No valid saved profile was found on this device."); return; }
  $("birthDate").value = saved.birthDate; $("fullName").value = saved.fullName || ""; $("saveProfile").checked = true;
  try { renderProfile(saved.birthDate,saved.fullName || ""); status("profileStatus","Saved profile loaded from this device only.","success"); }
  catch (error) { status("profileStatus",error.message || "Saved profile could not be loaded."); }
});
$("deleteProfile").addEventListener("click", () => {
  try { localStorage.removeItem(STORE_KEY); status("profileStatus","Saved ASTRO Personal Insights profile deleted from this browser.","success"); }
  catch { status("profileStatus","This browser did not allow access to local saved data."); }
});
$("showCalendar").addEventListener("click", renderCalendar);
$("calendarMonth").addEventListener("change", () => { selectedCalendarDay = null; renderCalendar(); });
$("compareForm").addEventListener("submit", event => {
  event.preventDefault();
  try {
    const result = compareBirthProfiles($("compareDateA").value,$("compareDateB").value);
    const output = $("compareOutput"); output.replaceChildren();
    const grid = make("div","insights-grid");
    grid.append(
      numberCard("Person A · Life Path",result.first.lifePath,result.first.themes.lifePath),
      numberCard("Person B · Life Path",result.second.lifePath,result.second.themes.lifePath)
    );
    const note = make("div","insights-note","Shared Life Path label: " + (result.sameLifePath ? "Both dates reduce to " + result.first.lifePath + " — " + result.sharedTheme + "." : "The dates reduce to different numbers. Person A: " + result.first.lifePath + "; Person B: " + result.second.lifePath + ".") + " " + result.note);
    output.append(grid,note); output.hidden = false;
    status("compareStatus","Number themes compared locally. No compatibility score is calculated.","success");
  } catch (error) {
    $("compareOutput").hidden = true;
    status("compareStatus",error.message || "Enter two valid dates.");
  }
});
$("calendarMonth").value = monthValue();
