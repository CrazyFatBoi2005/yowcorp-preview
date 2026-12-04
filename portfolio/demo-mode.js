(() => {
  let noticeTimer;

  function showNotice() {
    let notice = document.querySelector("[data-portfolio-notice]");
    if (!notice) {
      notice = document.createElement("div");
      notice.dataset.portfolioNotice = "";
      notice.setAttribute("role", "status");
      Object.assign(notice.style, {
        position: "fixed",
        inset: "auto 16px 16px",
        margin: "0 auto",
        maxWidth: "max-content",
        zIndex: "2147483647",
        borderRadius: "12px",
        background: "#151922",
        color: "#fff",
        padding: "12px 18px",
        font: "14px/1.4 system-ui, sans-serif",
        textAlign: "center",
      });
      document.body.append(notice);
    }
    notice.textContent = "Демо для портфолио. Заказы и заявки не отправляются.";
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 4000);
  }

  window.portfolioDemoNotice = showNotice;

  function blockSubmission(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    showNotice();
  }

  document.addEventListener("submit", blockSubmission, true);
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (/^(?:tel:|mailto:|https?:\/\/(?:wa\.me|api\.whatsapp\.com|glovoapp\.com|wolt\.com|eda\.yandex\.kz)(?:\/|$))/i.test(href)) {
      blockSubmission(event);
    }
  }, true);
})();
