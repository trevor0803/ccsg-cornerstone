/* CCSG — shared interactions */
(function () {
  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
    });
  }


  // Project filters
  var fbtns = document.querySelectorAll(".filter-btn");
  if (fbtns.length) {
    fbtns.forEach(function (b) {
      b.addEventListener("click", function () {
        fbtns.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        var f = b.getAttribute("data-filter");
        document.querySelectorAll(".proj-grid .proj-card").forEach(function (c) {
          c.hidden = !(f === "all" || c.getAttribute("data-cat") === f);
        });
      });
    });
  }

  // Contact form -> /api/lead (creates the contact in GoHighLevel)
  var FORM_ENDPOINT = "/api/lead";
  var form = document.getElementById("ccsg-contact");
  var status = document.getElementById("form-status");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = form.querySelector('button[type="submit"]');
      var d = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        role: form.role.value,
        service: form.service.value,
        message: form.message.value.trim(),
        company: form.company ? form.company.value : ""
      };
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(d)
      }).then(function (r) {
        if (r.ok) { ok(); form.reset(); } else { fail(); }
      }).catch(fail).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = "Send Message"; }
      });
    });
  }
  function ok() {
    if (!status) return;
    status.className = "status show";
    status.textContent = "Thanks! Your message is on its way — we respond within 24 hours.";
  }
  function fail() {
    if (!status) return;
    status.className = "status show error";
    status.textContent = "Something went wrong sending your message. Please call 561-567-7567 or try again.";
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = "2026";
})();

// Project pages: "View all photos" expander
document.querySelectorAll('.gallery-toggle').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = document.getElementById(btn.getAttribute('aria-controls'));
    if (!box) return;
    var open = box.hasAttribute('hidden');
    if (open) { box.removeAttribute('hidden'); } else { box.setAttribute('hidden', ''); }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? btn.dataset.less : btn.dataset.more;
    if (!open) btn.scrollIntoView({ block: 'center' });
  });
});
