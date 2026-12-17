/* =========================================================
   墨码 · INK & CODE
   Small, dependency-free interactions.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.getElementById("theme-toggle");
  var themeLabel = themeToggle ? themeToggle.querySelector(".theme-label") : null;
  var header = document.getElementById("site-header");
  var menuToggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  var toTop = document.getElementById("to-top");
  var progressBar = document.getElementById("progress-bar");

  /* ---------- theme ---------- */
  function currentTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function updateThemeUI() {
    var theme = currentTheme();
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "夜" : "纸";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
      themeToggle.setAttribute("aria-label", theme === "dark" ? "切换为宣纸主题" : "切换为夜幕主题");
      themeToggle.setAttribute("title", theme === "dark" ? "切换为宣纸主题" : "切换为夜幕主题");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f5f0e5" : "#07100e");
  }

  function setTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist !== false) {
      try { localStorage.setItem("moke-theme", theme); } catch (e) {}
    }
    updateThemeUI();
    window.dispatchEvent(new CustomEvent("themechange"));
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === "moke-theme" && (event.newValue === "light" || event.newValue === "dark")) {
      setTheme(event.newValue, false);
    }
  });

  updateThemeUI();

  /* ---------- mobile navigation ---------- */
  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开导航");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ---------- sticky header, back-to-top, reading progress ---------- */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (toTop) {
      var show = y > 620;
      toTop.classList.toggle("is-visible", show);
      toTop.hidden = !show;
    }

    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      elements.forEach(function (element) {
        element.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach(function (element) {
      var rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        element.classList.add("reveal-init", "is-visible");
      } else {
        element.classList.add("reveal-init");
        observer.observe(element);
      }
    });
  }

  /* ---------- star field / constellation ---------- */
  function initSky() {
    var canvas = document.getElementById("sky");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var width = 0;
    var height = 0;
    var dots = [];
    var frame = null;
    var clock = 0;

    function colors() {
      var styles = getComputedStyle(root);
      return {
        accent: styles.getPropertyValue("--accent").trim() || "#7fe3c4",
        gold: styles.getPropertyValue("--accent-2").trim() || "#c9a86a"
      };
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.max(28, Math.min(86, Math.floor(width / 19)));
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.2 + 0.35,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.12,
          alpha: Math.random() * 0.5 + 0.2
        });
      }
      draw();
    }

    function draw() {
      var c = colors();
      ctx.clearRect(0, 0, width, height);
      var maxDistance = Math.min(150, Math.max(92, width * 0.12));

      for (var i = 0; i < dots.length; i++) {
        var a = dots[i];
        for (var j = i + 1; j < dots.length; j++) {
          var b = dots[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < maxDistance) {
            ctx.globalAlpha = (1 - distance / maxDistance) * 0.17;
            ctx.strokeStyle = c.accent;
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (var k = 0; k < dots.length; k++) {
        var dot = dots[k];
        ctx.globalAlpha = dot.alpha * 0.72;
        ctx.fillStyle = k % 5 === 0 ? c.gold : c.accent;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function step() {
      if (!reduce) {
        clock += 0.016;
        dots.forEach(function (dot) {
          dot.x += dot.vx + Math.sin(clock * 0.6 + dot.y * 0.01) * 0.028;
          dot.y += dot.vy + Math.cos(clock * 0.5 + dot.x * 0.01) * 0.02;
          if (dot.x < -12) dot.x = width + 12;
          if (dot.x > width + 12) dot.x = -12;
          if (dot.y < -12) dot.y = height + 12;
          if (dot.y > height + 12) dot.y = -12;
        });
        draw();
        frame = window.requestAnimationFrame(step);
      }
    }

    resize();
    if (reduce) {
      draw();
    } else {
      frame = window.requestAnimationFrame(step);
    }

    window.addEventListener("resize", function () {
      if (frame) window.cancelAnimationFrame(frame);
      resize();
      if (!reduce) frame = window.requestAnimationFrame(step);
    });

    window.addEventListener("themechange", draw);
  }

  /* ---------- posts filter + search ---------- */
  function initPosts() {
    var filterButtons = document.querySelectorAll(".filter");
    var searchInput = document.getElementById("post-search");
    var rows = document.querySelectorAll(".post-row");
    var empty = document.getElementById("filter-empty");
    if (!rows.length) return;

    var activeFilter = "all";

    function applyFilter() {
      var query = (searchInput && searchInput.value ? searchInput.value : "").trim().toLowerCase();
      var visible = 0;

      rows.forEach(function (row) {
        var category = row.getAttribute("data-category") || "";
        var haystack = (row.getAttribute("data-search") || "").toLowerCase();
        var matchCategory = activeFilter === "all" || category === activeFilter;
        var matchQuery = !query || haystack.indexOf(query) !== -1;
        var show = matchCategory && matchQuery;
        row.hidden = !show;
        if (show) {
          row.classList.add("is-visible");
          visible++;
        }
      });

      if (empty) empty.hidden = visible !== 0;
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeFilter = button.getAttribute("data-filter") || "all";
        filterButtons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", active ? "true" : "false");
        });
        applyFilter();
      });
    });

    if (searchInput) searchInput.addEventListener("input", applyFilter);
    applyFilter();
  }

  /* ---------- copy code blocks ---------- */
  function initCopyButtons() {
    document.querySelectorAll(".article-body pre").forEach(function (pre) {
      var code = pre.querySelector("code");
      if (!code) return;

      var button = document.createElement("button");
      button.type = "button";
      button.className = "copy-btn";
      button.textContent = "复制";
      button.setAttribute("aria-label", "复制代码");
      pre.appendChild(button);

      button.addEventListener("click", function () {
        var text = code.innerText;
        var done = function () {
          button.textContent = "已复制";
          window.setTimeout(function () { button.textContent = "复制"; }, 1600);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
    });
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (e) {}
    area.remove();
    done();
  }

  /* ---------- boot ---------- */
  initReveal();
  initSky();
  initPosts();
  initCopyButtons();
})();
