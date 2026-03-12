(function () {
  "use strict";

  var pointer = { x: -9999, y: -9999 };

  initPointerGlow();
  initReveals();
  initForm();
  initFlowField();

  /* ——— Pointer glow — update CSS custom properties ——— */

  function initPointerGlow() {
    document.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      document.body.style.setProperty("--px", e.clientX + "px");
      document.body.style.setProperty("--py", e.clientY + "px");
    });
  }

  /* ——— Scroll-driven reveals (blur-to-sharp) ——— */

  function initReveals() {
    var elements = document.querySelectorAll(".reveal");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ——— Waitlist form ——— */

  function initForm() {
    var form = document.getElementById("waitlist-form");
    if (!form) return;

    var action = form.getAttribute("action") || "";
    var btn = form.querySelector(".submit-btn");

    if (!action || action.indexOf("YOUR_FORM_ID") !== -1) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        showMsg(form, "Replace YOUR_FORM_ID in the form action with your Formspree form ID.", "error");
      });
      return;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var prev = btn.textContent;
      btn.disabled = true;
      btn.textContent = "...";
      clearMsg(form);

      fetch(action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (res) { return res.json().then(function (d) { return { ok: res.ok, data: d }; }); })
        .then(function (result) {
          if (result.ok && !result.data.error) {
            form.reset();
            showMsg(form, "Got it. We\u2019ll be in touch.", "success");
          } else {
            showMsg(form, result.data.error || "Something went wrong.", "error");
          }
        })
        .catch(function () {
          showMsg(form, "Something went wrong. Please try again.", "error");
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = prev;
        });
    });
  }

  function showMsg(form, text, type) {
    clearMsg(form);
    var p = document.createElement("p");
    p.className = "form-message " + type;
    p.textContent = text;
    form.appendChild(p);
  }

  function clearMsg(form) {
    var el = form.querySelector(".form-message");
    if (el) el.remove();
  }

  /* ——— Flow field — organic trailing curves ——— */

  function initFlowField() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var canvas = document.getElementById("field-canvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var time = 0;
    var raf = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      particles.length = 0;
      var count = Math.max(180, Math.min(520, Math.floor((width * height) / 3200)));

      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: 0.25 + Math.random() * 0.6,
          hue: Math.random()
        });
      }
    }

    function angle(x, y) {
      var s1 = 0.003;
      var s2 = 0.0045;

      var a =
        Math.sin(x * s1 + time * 0.14) *
        Math.cos(y * s1 * 0.8 + time * 0.11) *
        Math.PI * 2;

      a += Math.cos(x * s2 - y * s2 * 0.55 + time * 0.07) * Math.PI;

      var dx = x - pointer.x;
      var dy = y - pointer.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 220 && dist > 0) {
        a += Math.atan2(dy, dx) * (1 - dist / 220) * 1.6;
      }

      return a;
    }

    function draw() {
      ctx.fillStyle = "rgba(3, 3, 3, 0.045)";
      ctx.fillRect(0, 0, width, height);

      time += 0.006;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var a = angle(p.x, p.y);
        var px = p.x;
        var py = p.y;

        p.x += Math.cos(a) * p.speed;
        p.y += Math.sin(a) * p.speed;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        var alpha = 0.1 + p.hue * 0.06;

        if (p.hue > 0.78) {
          ctx.strokeStyle = "rgba(0, 232, 123, " + (alpha * 0.7) + ")";
        } else if (p.hue > 0.55) {
          ctx.strokeStyle = "rgba(100, 180, 255, " + (alpha * 0.5) + ")";
        } else {
          ctx.strokeStyle = "rgba(228, 228, 228, " + alpha + ")";
        }

        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("beforeunload", function () {
      if (raf) cancelAnimationFrame(raf);
    });

    resize();
    draw();
  }
})();
