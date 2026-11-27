(function () {
  "use strict";

  var FUR_COLORS = {
    Gray: "#9aa5b1",
    Cinnamon: "#d9772b",
    Black: "#4a4f5a",
    Unknown: "#6b7280"
  };
  var SVG_NS = "http://www.w3.org/2000/svg";

  var svg = document.getElementById("map");
  var tooltip = document.getElementById("tooltip");
  var areaFilter = document.getElementById("area-filter");
  var activeFurs = new Set();
  var allRows = [];
  var plottable = [];
  var projection, path;

  function furKey(d) {
    return d.furColor || "Unknown";
  }

  function el(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function init(data) {
    allRows = data;
    plottable = data.filter(function (d) { return d.lat != null && d.lon != null; });

    Object.keys(FUR_COLORS).forEach(function (k) { activeFurs.add(k); });

    var areas = Array.from(new Set(data.map(function (d) { return d.areaName; }))).sort();
    areaFilter.appendChild(new Option("All areas", ""));
    areas.forEach(function (a) { areaFilter.appendChild(new Option(a, a)); });
    areaFilter.addEventListener("change", render);

    window.addEventListener("resize", render);
    render();
  }

  function visibleRows() {
    var area = areaFilter.value;
    return plottable.filter(function (d) {
      return activeFurs.has(furKey(d)) && (!area || d.areaName === area);
    });
  }

  function drawMap(rows) {
    var width = svg.clientWidth || 800;
    var height = svg.clientHeight || 640;
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.textContent = "";

    // Fit the view to the sightings so the parks fill the panel instead of all of NYC.
    var extent = {
      type: "MultiPoint",
      coordinates: plottable.map(function (d) { return [d.lon, d.lat]; })
    };
    projection = d3.geoMercator().fitExtent([[30, 30], [width - 30, height - 30]], extent);
    path = d3.geoPath(projection);

    var land = el("g");
    window.WORLD_GEOMETRY.features.forEach(function (f) {
      land.appendChild(el("path", { "class": "land", d: path(f) }));
    });
    svg.appendChild(land);

    var dots = el("g");
    rows.forEach(function (d) {
      var p = projection([d.lon, d.lat]);
      var c = el("circle", {
        "class": "dot",
        cx: p[0].toFixed(1),
        cy: p[1].toFixed(1),
        r: 3.2,
        fill: FUR_COLORS[furKey(d)]
      });
      c.addEventListener("mousemove", function (e) { showTip(e, d); });
      c.addEventListener("mouseleave", function () { tooltip.hidden = true; });
      dots.appendChild(c);
    });
    svg.appendChild(dots);
  }

  function showTip(e, d) {
    var box = svg.getBoundingClientRect();
    var lines = [
      "<strong>" + d.parkName + "</strong>",
      "Squirrel " + d.id,
      "Fur: " + furKey(d) + (d.highlights ? " (" + d.highlights + " highlights)" : ""),
      d.location ? "Location: " + d.location : "",
      d.heightFt != null ? "Height: " + d.heightFt + " ft" : "",
      d.activities ? "Activity: " + d.activities : "",
      d.interactions ? "Humans: " + d.interactions : ""
    ].filter(Boolean);
    tooltip.innerHTML = lines.join("<br>");
    tooltip.hidden = false;
    tooltip.style.left = Math.min(e.clientX - box.left + 14, box.width - 270) + "px";
    tooltip.style.top = (e.clientY - box.top + 14) + "px";
  }

  function drawLegend() {
    var counts = d3.rollup(allRows, function (v) { return v.length; }, furKey);
    var ul = document.getElementById("legend");
    ul.textContent = "";
    Object.keys(FUR_COLORS).forEach(function (k) {
      var li = document.createElement("li");
      if (!activeFurs.has(k)) li.className = "off";
      li.innerHTML = '<span class="swatch" style="background:' + FUR_COLORS[k] + '"></span>' +
        "<span>" + k + '</span><span class="count">' + (counts.get(k) || 0) + "</span>";
      li.addEventListener("click", function () {
        if (activeFurs.has(k)) activeFurs.delete(k); else activeFurs.add(k);
        render();
      });
      ul.appendChild(li);
    });
  }

  function drawParkBars(rows) {
    var counts = Array.from(d3.rollup(rows, function (v) { return v.length; }, function (d) { return d.parkName; }))
      .sort(function (a, b) { return b[1] - a[1]; });
    var max = d3.max(counts, function (c) { return c[1]; }) || 1;
    var box = document.getElementById("park-bars");
    box.textContent = "";
    counts.forEach(function (c) {
      var row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = '<span class="label" title="' + c[0] + '">' + c[0] + "</span>" +
        '<span><div class="bar" style="width:' + (100 * c[1] / max) + '%"></div></span>' +
        '<span class="n">' + c[1] + "</span>";
      box.appendChild(row);
    });
  }

  function render() {
    var rows = visibleRows();
    drawMap(rows);
    drawLegend();
    drawParkBars(rows);

    var parks = new Set(rows.map(function (d) { return d.parkName; })).size;
    document.getElementById("summary").textContent =
      rows.length + " squirrel sightings across " + parks + " parks";

    var missing = allRows.length - plottable.length;
    document.getElementById("missing-note").textContent = missing
      ? missing + " of " + allRows.length + " recorded squirrels have no latitude/longitude, so they are not plotted."
      : "";
  }

  fetch("data.json")
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(function (err) {
      document.getElementById("summary").textContent =
        "Could not load data.json (" + err.message + "). Serve this folder over http, e.g. `python -m http.server`.";
    });
})();
