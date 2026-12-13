const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  mainNav?.classList.toggle("is-open", open);
});

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "فتح القائمة");
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const quoteForm = document.querySelector("#quote-form");
const formStatus = document.querySelector("#form-status");
const submitButton = quoteForm?.querySelector('button[type="submit"]');
const submitLabel = submitButton?.innerHTML;

quoteForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;

  const data = Object.fromEntries(new FormData(quoteForm).entries());
  formStatus.removeAttribute("data-state");
  formStatus.textContent = "";

  // FormSubmit silently ignores filled honeypots. Avoid sending them at all.
  if (String(data._honey || "").trim()) {
    formStatus.dataset.state = "success";
    formStatus.textContent = "تم استلام طلبك بنجاح. سنتواصل معك قريبًا.";
    quoteForm.reset();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "جارٍ إرسال طلبك…";

  try {
    const response = await fetch("https://formsubmit.co/ajax/info@el-asloub.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
    });

    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("تعذر قراءة رد خدمة الإرسال. يرجى المحاولة مجددًا.");
    }

    const failed =
      !response.ok ||
      result.success === false ||
      result.success === "false" ||
      result.status === "error";

    if (failed) {
      throw new Error(
        result.message || "تعذر إرسال الطلب الآن. يرجى المحاولة مجددًا لاحقًا.",
      );
    }

    formStatus.dataset.state = "success";
    formStatus.textContent =
      "تم إرسال طلبك بنجاح. سنتواصل معك قريبًا.";
    quoteForm.reset();
  } catch (error) {
    formStatus.dataset.state = "error";
    formStatus.textContent =
      error instanceof TypeError
        ? "تعذر الاتصال بخدمة الإرسال. تحقق من اتصال الإنترنت وحاول مجددًا."
        : error.message || "تعذر إرسال الطلب. يرجى المحاولة مجددًا.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = submitLabel;
  }
});
