const CAFE_WHATSAPP_NUMBER = "919862975896";

document.addEventListener("DOMContentLoaded", () => {
  initReservationForm();
  initContactForm();
});

function initReservationForm() {
  const form = document.getElementById("reservation-form");
  if (!form) return;

  const dateInput = document.getElementById("res-date");
  const whatsappBtn = document.getElementById("whatsapp-confirm-btn");
  const statusBox = document.getElementById("reservation-status");

  const todayStr = getTodayLocalISO();
  if (dateInput) {
    dateInput.setAttribute("min", todayStr);
  }

  function getFormValues() {
    return {
      name: document.getElementById("res-name").value.trim(),
      phone: document.getElementById("res-phone").value.trim(),
      email: document.getElementById("res-email").value.trim(),
      date: document.getElementById("res-date").value,
      time: document.getElementById("res-time").value,
      guests: document.getElementById("res-guests").value,
      occasion: document.getElementById("res-occasion").value,
      requests: document.getElementById("res-requests").value.trim()
    };
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
    if (errorEl) {
      errorEl.textContent = message || "";
    }
  }

  function validateReservation() {
    const data = getFormValues();
    let isValid = true;

    if (data.name.length < 2) {
      setFieldError("res-name", "err-name", "Please enter your full name.");
      isValid = false;
    } else {
      setFieldError("res-name", "err-name", "");
    }

    const digitsOnly = data.phone.replace(/\D/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setFieldError("res-phone", "err-phone", "Please enter a valid 10-digit phone or WhatsApp number.");
      isValid = false;
    } else {
      setFieldError("res-phone", "err-phone", "");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(data.email)) {
      setFieldError("res-email", "err-email", "Please enter a valid email address.");
      isValid = false;
    } else {
      setFieldError("res-email", "err-email", "");
    }

    if (!data.date) {
      setFieldError("res-date", "err-date", "Please select a reservation date.");
      isValid = false;
    } else if (data.date < getTodayLocalISO()) {
      setFieldError("res-date", "err-date", "Please choose today or a future date.");
      isValid = false;
    } else {
      setFieldError("res-date", "err-date", "");
    }

    if (!data.time) {
      setFieldError("res-time", "err-time", "Please select a preferred time.");
      isValid = false;
    } else {
      setFieldError("res-time", "err-time", "");
    }

    if (!data.guests) {
      setFieldError("res-guests", "err-guests", "Please select the number of guests.");
      isValid = false;
    } else {
      setFieldError("res-guests", "err-guests", "");
    }

    return { isValid, data };
  }

  function showStatus(type, htmlMessage) {
    statusBox.className = `form-status is-visible form-status--${type}`;
    statusBox.innerHTML = htmlMessage;
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { isValid, data } = validateReservation();
    if (!isValid) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending Request...";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          _subject: `New Table Reservation — Bean Fact'ry (${data.name})`,
          name: data.name,
          phone: data.phone,
          email: data.email,
          date: data.date,
          time: data.time,
          guests: data.guests,
          occasion: data.occasion || "None specified",
          special_requests: data.requests || "None"
        })
      });

      if (response.ok) {
        showStatus(
          "success",
          `<strong>Thank you, ${escapeText(data.name)}.</strong> Your table request for <strong>${escapeText(data.guests)}</strong> on <strong>${escapeText(data.date)}</strong> at <strong>${escapeText(data.time)}</strong> has been received. We look forward to welcoming you to Bean Fact'ry.`
        );
        form.reset();
        if (dateInput) dateInput.setAttribute("min", getTodayLocalISO());
      } else {
        showStatus(
          "error",
          `We couldn't submit the form automatically right now (please ensure your Formspree ID is configured). You can confirm immediately using the <strong>Confirm on WhatsApp</strong> button below.`
        );
      }
    } catch (error) {
      showStatus(
        "error",
        `Network error while sending your request. Please try again or use the <strong>Confirm on WhatsApp</strong> button below.`
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      const { isValid, data } = validateReservation();
      if (!isValid) return;

      const lines = [
        `Hello Bean Fact'ry! I would like to reserve a table:`,
        `• Name: ${data.name}`,
        `• Date: ${data.date}`,
        `• Time: ${data.time}`,
        `• Guests: ${data.guests}`,
        `• Phone: ${data.phone}`
      ];

      if (data.occasion) {
        lines.push(`• Occasion: ${data.occasion}`);
      }
      if (data.requests) {
        lines.push(`• Special Requests: ${data.requests}`);
      }

      const encodedMessage = encodeURIComponent(lines.join("\n"));
      const cleanNumber = CAFE_WHATSAPP_NUMBER.replace(/\D/g, "");
      const waUrl = cleanNumber
        ? `https://wa.me/${cleanNumber}?text=${encodedMessage}`
        : `https://wa.me/?text=${encodedMessage}`;

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
}

function initContactForm() {
  const contactForm = document.getElementById("contact-form");
  if (!contactForm) return;

  const statusBox = document.getElementById("contact-status");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
      statusBox.className = "form-status is-visible form-status--error";
      statusBox.textContent = "Please complete your name, a valid email address, and your message.";
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          _subject: `Website Inquiry — Bean Fact'ry (${name})`,
          name,
          email,
          message
        })
      });

      if (response.ok) {
        statusBox.className = "form-status is-visible form-status--success";
        statusBox.innerHTML = `<strong>Message sent.</strong> Thank you for writing to Bean Fact'ry, ${escapeText(name)} — we will get back to you shortly.`;
        contactForm.reset();
      } else {
        statusBox.className = "form-status is-visible form-status--error";
        statusBox.textContent = "Unable to send right now. Please check the Formspree endpoint or call us directly.";
      }
    } catch (error) {
      statusBox.className = "form-status is-visible form-status--error";
      statusBox.textContent = "Network error while sending your message. Please try again shortly.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeText(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
