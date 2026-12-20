(function () {
  "use strict";

  function onReady(fn) {
    if (document.readyState !== "loading") { fn(); }
    else { document.addEventListener("DOMContentLoaded", fn); }
  }

  function setupNav() {
    var links = [].slice.call(document.querySelectorAll(".navlink"));
    if (!links.length) { return; }
    var targets = links.map(function (a) {
      var id = a.getAttribute("href").replace("#", "");
      return { link: a, node: document.getElementById(id) };
    }).filter(function (t) { return t.node; });
    function mark() {
      var y = window.scrollY + 120;
      var current = targets[0];
      for (var i = 0; i < targets.length; i += 1) {
        if (targets[i].node.offsetTop <= y) { current = targets[i]; }
      }
      targets.forEach(function (t) {
        if (t === current) { t.link.classList.add("active"); }
        else { t.link.classList.remove("active"); }
      });
    }
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    mark();
  }

  function cellValue(row, index) {
    var cell = row.cells[index];
    if (!cell) { return NaN; }
    return parseFloat(cell.textContent.replace(/[^0-9.eE+-]/g, ""));
  }

  function setupBars(table) {
    var lower = (table.getAttribute("data-lower") || "").split(",")
      .map(function (s) { return parseInt(s, 10); })
      .filter(function (n) { return !isNaN(n); });
    var rows = [].slice.call(table.tBodies[0].rows);
    var columns = table.tHead.rows[0].cells.length;
    for (var c = 1; c < columns; c += 1) {
      var values = rows.map(function (r) { return cellValue(r, c); });
      var finite = values.filter(function (v) { return !isNaN(v); });
      if (!finite.length) { continue; }
      var lo = Math.min.apply(null, finite);
      var hi = Math.max.apply(null, finite);
      var span = hi - lo;
      for (var r = 0; r < rows.length; r += 1) {
        var v = values[r];
        if (isNaN(v)) { continue; }
        var share = span > 0 ? (v - lo) / span : 1;
        if (lower.indexOf(c) !== -1) { share = 1 - share; }
        var cell = rows[r].cells[c];
        if (cell.querySelector(".cellbar")) { continue; }
        var bar = document.createElement("span");
        bar.className = "cellbar";
        bar.setAttribute("data-share", String(Math.max(0.04, share)));
        cell.appendChild(bar);
      }
    }
  }

  function growBars(scope) {
    [].slice.call(scope.querySelectorAll(".cellbar")).forEach(function (bar) {
      var share = parseFloat(bar.getAttribute("data-share")) || 0;
      bar.style.width = Math.round(share * 60) + "px";
    });
  }

  function setupSorting(table) {
    var head = table.tHead.rows[0];
    [].slice.call(head.cells).forEach(function (th, index) {
      var ascending = false;
      th.addEventListener("click", function () {
        var body = table.tBodies[0];
        var rows = [].slice.call(body.rows);
        ascending = !ascending;
        rows.sort(function (a, b) {
          var av = index === 0 ? a.cells[0].textContent : cellValue(a, index);
          var bv = index === 0 ? b.cells[0].textContent : cellValue(b, index);
          if (typeof av === "string") {
            return ascending ? av.localeCompare(bv) : bv.localeCompare(av);
          }
          if (isNaN(av)) { return 1; }
          if (isNaN(bv)) { return -1; }
          return ascending ? av - bv : bv - av;
        });
        rows.forEach(function (r) { body.appendChild(r); });
      });
    });
  }

  function setupTables() {
    [].slice.call(document.querySelectorAll("table[data-sortable]")).forEach(function (table) {
      if (!table.tHead || !table.tBodies.length) { return; }
      setupBars(table);
      setupSorting(table);
      if (!("IntersectionObserver" in window)) { growBars(table); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { growBars(entry.target); io.unobserve(entry.target); }
        });
      }, { threshold: 0.2 });
      io.observe(table);
    });
  }

  function setupReveal() {
    var nodes = [].slice.call(document.querySelectorAll(".reveal"));
    if (!nodes.length) { return; }
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("shown"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("shown"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  function revealAll() {
    [].slice.call(document.querySelectorAll(".reveal")).forEach(function (n) {
      n.classList.add("shown");
    });
    [].slice.call(document.querySelectorAll(".cellbar")).forEach(function (bar) {
      if (!bar.style.width) {
        bar.style.width = Math.round((parseFloat(bar.getAttribute("data-share")) || 0) * 60) + "px";
      }
    });
  }

  onReady(function () {
    [setupNav, setupTables, setupReveal].forEach(function (fn) {
      try { fn(); } catch (err) { revealAll(); }
    });
    window.setTimeout(revealAll, 1500);
  });
}());
