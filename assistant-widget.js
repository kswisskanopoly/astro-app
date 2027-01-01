(() => {
  const form = document.getElementById("astroAiForm");
  if (!form) return;
  const question = document.getElementById("astroAiQuestion");
  const language = document.getElementById("astroAiLanguage");
  const status = document.getElementById("astroAiStatus");
  const answer = document.getElementById("astroAiAnswer");
  const button = document.getElementById("astroAiSend");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const value = question.value.trim();
    if (value.length < 2) { status.textContent = "Please enter your question."; return; }
    button.disabled = true;
    status.textContent = "ASTRO AI is preparing an answer…";
    answer.textContent = "";
    try {
      const response = await fetch("/api/assistant/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ question: value, language: language.value })
      });
      const data = await response.json();
      answer.textContent = data.answer || data.error || "No answer was returned.";
      status.textContent = response.ok ? "Live AI response" : "AI support is currently unavailable";
    } catch {
      status.textContent = "Connection problem. Please try again or contact WhatsApp support.";
      answer.textContent = "https://wa.me/2349033030292";
    } finally {
      button.disabled = false;
    }
  });
})();