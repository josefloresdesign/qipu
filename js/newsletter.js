import { FORMBACKEND_URL } from "./config.js";

export const initializeNewsletterForm = () => {
  const form = document.querySelector("#newsletterForm");
  const newsletterButton = document.querySelector("#newsletterButton");
  const buttonLabel = newsletterButton?.querySelector(".button-label");
  const spinner = newsletterButton?.querySelector(".spinner");
  const toast = document.querySelector("#toast");

  if (!form || !newsletterButton || !buttonLabel || !spinner || !toast) {
    return;
  }

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timeoutId);
    showToast.timeoutId = setTimeout(() => toast.classList.remove("show"), 4000);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }

    const formData = new FormData(form);

    newsletterButton.disabled = true;
    buttonLabel.textContent = "Enviando...";
    spinner.classList.remove("hidden");

    try {
      const response = await fetch(FORMBACKEND_URL, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      showToast("¡Correo enviado! Gracias por suscribirte.");
      form.reset();
    } catch (error) {
      showToast("No pudimos enviar tu correo, inténtalo de nuevo.");
    } finally {
      newsletterButton.disabled = false;
      buttonLabel.textContent = "Unirme al newsletter";
      spinner.classList.add("hidden");
    }
  });
};
