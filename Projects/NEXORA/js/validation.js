(function () {
  window.Nexora = window.Nexora || {};
  window.Nexora.validateForm = function (form) {
    if (!form) return false;
    const fields = [...form.querySelectorAll("input, textarea, select")];
    let valid = true;
    fields.forEach(field => {
      const fieldValid = field.checkValidity();
      field.setAttribute("aria-invalid", String(!fieldValid));
      if (!fieldValid) valid = false;
    });
    return valid;
  };
})();
