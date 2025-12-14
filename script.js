// Acordeón accesible (patrón WAI-ARIA con botones)
(function () {
  const accordions = document.querySelectorAll("[data-accordion]");

  accordions.forEach((accordion) => {
    const buttons = accordion.querySelectorAll(".accordion-trigger");

    function toggle(button) {
      const expanded = button.getAttribute("aria-expanded") === "true";
      const panelId = button.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);

      button.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => toggle(button));

      button.addEventListener("keydown", (event) => {
        const { key } = event;
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;

        event.preventDefault();
        const btnArray = Array.from(buttons);
        const currentIndex = btnArray.indexOf(button);
        let newIndex = currentIndex;

        if (key === "ArrowDown") {
          newIndex = (currentIndex + 1) % btnArray.length;
        } else if (key === "ArrowUp") {
          newIndex = (currentIndex - 1 + btnArray.length) % btnArray.length;
        } else if (key === "Home") {
          newIndex = 0;
        } else if (key === "End") {
          newIndex = btnArray.length - 1;
        }

        btnArray[newIndex].focus();
      });
    });
  });
})();

// Menú hamburguesa accesible
(function () {
  const toggle = document.querySelector(".page-nav-toggle");
  const nav = document.querySelector(".page-nav");

  if (!toggle || !nav) return;

  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    nav.setAttribute("data-open", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    nav.setAttribute("data-open", "false");
    document.body.style.overflow = "";
  }

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Cerrar al hacer clic fuera del menú
  nav.addEventListener("click", (e) => {
    if (e.target === nav) {
      closeMenu();
    }
  });

  // Cerrar con Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });

  // Cerrar al hacer clic en un enlace (navegación)
  const navLinks = nav.querySelectorAll(".page-nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });
})();

// Validación accesible del formulario
(function () {
  const form = document.getElementById("info-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const resumenErrores = document.getElementById("resumenErrores");

  function showStatus(message, type) {
    if (!status) return;
    status.textContent = message;
    status.classList.remove("form-status--error", "form-status--success");

    if (type === "error") {
      status.classList.add("form-status--error");
    } else if (type === "success") {
      status.classList.add("form-status--success");
    }
  }

  function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + "-error");
    if (!field || !error) return;

    field.classList.remove("input-error");
    field.removeAttribute("aria-invalid");
    error.textContent = "";
  }

  function setFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + "-error");
    if (!field || !error) return;

    field.classList.add("input-error");
    field.setAttribute("aria-invalid", "true");
    error.textContent = message;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault(); // Anulamos el comportamiento por defecto del botón de envío

    const errores = []; // Aquí iremos guardando los distintos mensajes/enlaces de error

    // Vaciamos los posibles mensajes y ocultamos el resumen de errores
    if (resumenErrores) {
      resumenErrores.innerHTML = "";
      resumenErrores.style.display = "none";
    }

    // Limpiamos todos los errores previos
    clearFieldError("nombre");
    clearFieldError("apellidos");
    clearFieldError("email");
    clearFieldError("telefono");
    clearFieldError("pregunta");
    const contactoError = document.getElementById("contacto-error");
    if (contactoError) contactoError.textContent = "";
    const privacidadError = document.getElementById("privacidad-error");
    if (privacidadError) privacidadError.textContent = "";

    // Obtenemos referencias a los campos del formulario
    const nombre = document.getElementById("nombre");
    const apellidos = document.getElementById("apellidos");
    const email = document.getElementById("email");
    const pregunta = document.getElementById("pregunta");
    const contactoChecks = form.querySelectorAll('input[name="contacto"]');
    const privacidad = document.getElementById("privacidad");

    // Validación de campos
    if (!nombre || !nombre.value.trim()) {
      errores.push({
        campo: "nombre",
        mensaje: "El nombre es obligatorio.",
      });
      setFieldError("nombre", "El nombre es obligatorio.");
    }

    if (!apellidos || !apellidos.value.trim()) {
      errores.push({
        campo: "apellidos",
        mensaje: "Los apellidos son obligatorios.",
      });
      setFieldError("apellidos", "Los apellidos son obligatorios.");
    }

    if (!email || !email.value.trim()) {
      errores.push({
        campo: "email",
        mensaje: "El correo electrónico es obligatorio.",
      });
      setFieldError("email", "El correo electrónico es obligatorio.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      errores.push({
        campo: "email",
        mensaje: "El correo electrónico no es válido.",
      });
      setFieldError("email", "El correo electrónico no es válido.");
    }

    if (!pregunta || !pregunta.value.trim()) {
      errores.push({
        campo: "pregunta",
        mensaje: "Cuéntanos qué te gustaría saber.",
      });
      setFieldError("pregunta", "Cuéntanos qué te gustaría saber.");
    }

    // Preferencia de contacto (al menos una opción)
    const contactoSeleccionado = Array.from(contactoChecks).some(
      (c) => c.checked
    );
    if (!contactoSeleccionado) {
      errores.push({
        campo: "contacto-email",
        mensaje: "Selecciona al menos una forma de contacto.",
      });
      if (contactoError) {
        contactoError.textContent =
          "Selecciona al menos una forma de contacto.";
      }
    }

    // Privacidad
    if (!privacidad || !privacidad.checked) {
      errores.push({
        campo: "privacidad",
        mensaje: "Debes aceptar la política de protección de datos.",
      });
      if (privacidadError) {
        privacidadError.textContent =
          "Debes aceptar la política de protección de datos.";
      }
      if (privacidad) privacidad.setAttribute("aria-invalid", "true");
    }

    // Si hay errores, mostramos el resumen accesible
    if (errores.length > 0) {
      // Limpiamos el mensaje de status para que no aparezca duplicado
      if (status) {
        status.textContent = "";
        status.classList.remove("form-status--error", "form-status--success");
        status.style.display = "none";
      }

      if (resumenErrores) {
        let h2 = document.createElement("h2");
        h2.id = "encabezado_errores";
        h2.innerHTML = `Hay ${errores.length} error${errores.length > 1 ? "es" : ""} en el formulario`;
        resumenErrores.appendChild(h2);

        let ol = document.createElement("ol");
        errores.forEach((error) => {
          const enlaceError = document.createElement("a");
          enlaceError.href = "#";
          enlaceError.textContent = error.mensaje;
          enlaceError.addEventListener("click", function (event) {
            event.preventDefault();
            const campo = document.getElementById(error.campo);
            if (campo && typeof campo.focus === "function") {
              campo.focus();
            }
          });

          const errorLi = document.createElement("li");
          errorLi.appendChild(enlaceError);
          ol.appendChild(errorLi);
        });
        resumenErrores.appendChild(ol);
        resumenErrores.style.display = "block";
        resumenErrores.focus();
      }
      return;
    }

    // Si todo está bien, simulamos envío correcto
    form.reset();
    if (resumenErrores) {
      resumenErrores.style.display = "none";
      resumenErrores.innerHTML = "";
    }
    if (status) {
      status.style.display = "block";
    }
    showStatus(
      "Formulario enviado correctamente. Nos pondremos en contacto contigo en breve.",
      "success"
    );
  });
})();
