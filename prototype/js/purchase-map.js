// Картография и расстановка подписей из прежнего квиза покупки.
// Web Mercator crop of OpenFreeMap tiles at zoom 8. Distances are in pixels at that zoom.
const atlas = { map: 'petersburg-atlas', left: 148.15, top: 73.65, width: 1330, height: 1120 };

const districtCenters = {
  'Адмиралтейский': [30.3027950, 59.9184426], // OSM relation 1114193
  'Василеостровский': [30.2438761, 59.9392754], // OSM relation 1114252
  'Выборгский': [30.3354758, 60.0387013], // OSM relation 1114354
  'Калининский': [30.4043181, 60.0050567], // OSM relation 1114806
  'Кировский': [30.2344474, 59.8698869], // OSM relation 1114809
  'Колпинский': [30.6247874, 59.7776145], // OSM relation 337424
  'Красногвардейский': [30.4865836, 59.9782843], // OSM relation 1114895
  'Красносельский': [30.1211838, 59.7817643], // OSM relation 363103
  'Кронштадтский': [29.7759843, 59.9872872], // OSM relation 1115082
  'Курортный': [30.0672117, 60.1235747], // OSM relation 1115366
  'Московский': [30.3165199, 59.8278025], // OSM relation 338636
  'Невский': [30.4660326, 59.8707938], // OSM relation 368287
  'Петроградский': [30.2858201, 59.9642342], // OSM relation 1114905
  'Петродворцовый': [29.8483522, 59.8762063], // OSM relation 367375
  'Приморский': [30.1947570, 60.0234200], // OSM relation 1115367
  'Пушкинский': [30.4244923, 59.7318379], // OSM relation 338635
  'Фрунзенский': [30.3921989, 59.8661908], // OSM relation 369514
  'Центральный': [30.3546004, 59.9358256], // OSM relation 1114902
};

// OSM place points from the OpenFreeMap tiles used to render the atlas.
const localityCenters = {
  [petersburg]: [30.316086, 59.938676],
  'Всеволожск': [30.646019, 60.024040],
  'Гарболово': [30.491867, 60.343600],
  'Гатчина': [30.125198, 59.568071],
  'Ильичёво': [29.787025, 60.263831],
  'Копорье': [29.045105, 59.704131],
  'Лопухинка': [29.409027, 59.730446],
  'Рощино': [29.605064, 60.256678],
  'Сосновый Бор': [29.076691, 59.896859],
  'Шлиссельбург': [31.033630, 59.940396],
};

const localities = Object.keys(localityCenters).filter(name => name !== petersburg).sort((a, b) => a.localeCompare(b, 'ru'));

function project([longitude, latitude]) {
  const size = 256;
  const x = (longitude + 180) / 360 * size;
  const y = (1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) / 2 * size;
  return { x: (x - atlas.left) * 512, y: (y - atlas.top) * 512 };
}

const districtMap = { ...atlas, anchor: name => project(districtCenters[name]) };
const localityMap = { ...atlas, anchor: name => project(localityCenters[name]) };


const inset = 12;
const labelGap = 5;
const creditSpace = 34;
const maxFitScale = 4;
const maxGestureScale = 8;

function clamp(value, low, high) {
  return Math.max(low, Math.min(value, high));
}

function minimumScale({ width, height, area }) {
  return Math.max(width / area.width, height / area.height);
}

function moveCamera(view, camera, dx, dy) {
  const { area, width, height } = view;
  return {
    scale: camera.scale,
    left: clamp(camera.left + dx, width - area.width * camera.scale, 0),
    top: clamp(camera.top + dy, height - area.height * camera.scale, 0),
  };
}

function zoomCamera(view, camera, factor, from, to = from) {
  const scale = clamp(camera.scale * factor, minimumScale(view), maxGestureScale);
  const ratio = scale / camera.scale;
  return moveCamera(view, {
    scale,
    left: to.x - (from.x - camera.left) * ratio,
    top: to.y - (from.y - camera.top) * ratio,
  }, 0, 0);
}

function intersects(x, y, item, other) {
  return x < other.left + other.width + labelGap
    && x + item.width + labelGap > other.left
    && y < other.top + other.height + labelGap
    && y + item.height + labelGap > other.top;
}

function nearAnchors(items, width, height) {
  const placed = [];
  for (const item of items) {
    const idealX = item.x - item.width / 2;
    const idealY = item.y - item.height / 2;
    const maxX = width - inset - item.width;
    const maxY = height - creditSpace - item.height;
    const xs = [idealX, inset, maxX];
    const ys = [idealY, inset, maxY];
    for (const other of placed) {
      xs.push(other.left - item.width - labelGap, other.left + other.width + labelGap);
      ys.push(other.top - item.height - labelGap, other.top + other.height + labelGap);
    }

    let best;
    for (const x of xs) {
      const left = clamp(x, inset, maxX);
      for (const y of ys) {
        const top = clamp(y, inset, maxY);
        if (placed.some(other => intersects(left, top, item, other))) continue;
        const distance = (left - idealX) ** 2 + (top - idealY) ** 2;
        if (!best || distance < best.distance) best = { ...item, left, top, distance };
      }
    }
    if (!best) return null;
    placed.push(best);
  }
  return placed;
}

function stack(items, minX, maxX, height) {
  const byY = [...items].sort((a, b) => a.y - b.y);
  let remaining = byY.reduce((sum, item) => sum + item.height + labelGap, -labelGap);
  let nextTop = inset;
  return byY.map(item => {
    const top = clamp(item.y - item.height / 2, nextTop, height - creditSpace - remaining);
    const left = clamp(item.x - item.width / 2, minX, maxX - item.width);
    nextTop = top + item.height + labelGap;
    remaining -= item.height + labelGap;
    return { ...item, left, top };
  });
}

function pack(items, width, height, compact) {
  if (!compact) return stack(items, inset, width - inset, height);

  const byX = [...items].sort((a, b) => a.x - b.x);
  const midpoint = Math.ceil(byX.length / 2);
  return [
    ...stack(byX.slice(0, midpoint), inset, (width - labelGap) / 2, height),
    ...stack(byX.slice(midpoint), (width + labelGap) / 2, width - inset, height),
  ];
}

function layoutLocationMap(width, height, area, labels, compact) {
  const view = { width, height, area };
  const minScale = minimumScale(view);
  if (!labels.length) {
    const scale = minScale * 1.16;
    return {
      ...view, scale,
      left: (width - area.width * scale) / 2,
      top: (height - area.height * scale) / 2,
      positions: {},
    };
  }

  const points = labels.map(label => ({ ...label, ...area.anchor(label.name) }));
  const xs = points.map(point => point.x);
  const ys = points.map(point => point.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const scale = clamp(Math.min(
    (width - 52) / Math.max(xMax - xMin, 1),
    (height - 84) / Math.max(yMax - yMin, 1),
  ), minScale, maxFitScale);
  const left = clamp(width / 2 - (xMin + xMax) / 2 * scale, width - area.width * scale, 0);
  const top = clamp((height - 20) / 2 - (yMin + yMax) / 2 * scale, height - area.height * scale, 0);
  const projected = points.map(point => ({
    ...point,
    x: left + point.x * scale,
    y: top + point.y * scale,
  }));
  const placed = nearAnchors(projected, width, height) ?? pack(projected, width, height, compact);
  const positions = Object.fromEntries(placed.map(item => [item.name, item]));
  return { ...view, scale, left, top, positions };
}

function leaderEndpoint(item) {
  return {
    x: clamp(item.x, item.left, item.left + item.width),
    y: clamp(item.y, item.top, item.top + item.height),
  };
}

function mountPurchaseMap(node) {
  const img = node.querySelector(".district-basemap");
  const scene = node.querySelector(".map-scene");
  const labels = Array.from(node.querySelectorAll("[data-map-label]"));
  const leaders = node.querySelector(".map-leaders");
  const area = ({ city: districtMap, suburb: localityMap, region: { map: "all-regions", width: 343, height: 380 } })[node.dataset.map];
  const points = new Map();
  let view, camera, gesture, trackpadPinch, suppressClick;

  function updateCamera(next) {
    camera = next;
    const ratio = camera.scale / view.scale;
    scene.style.transform = `translate(${camera.left - view.left}px, ${camera.top - view.top}px)`;
    Object.assign(img.style, {
      width: area.width * camera.scale + "px", height: area.height * camera.scale + "px",
      left: view.left + "px", top: view.top + "px",
    });
    const lines = [];
    for (const label of labels) {
      const item = view.positions[label.dataset.mapLabel];
      const dx = (item.x - view.left) * (ratio - 1);
      const dy = (item.y - view.top) * (ratio - 1);
      const position = { ...item, x: item.x + dx, y: item.y + dy, left: item.left + dx, top: item.top + dy };
      label.style.left = position.left + "px";
      label.style.top = position.top + "px";
      const end = leaderEndpoint(position);
      if (end.x !== position.x || end.y !== position.y) {
        lines.push(`<line x1="${position.x}" y1="${position.y}" x2="${end.x}" y2="${end.y}"/><circle cx="${position.x}" cy="${position.y}" r="2.5"/>`);
      }
    }
    leaders.innerHTML = lines.join("");
    scene.style.visibility = "visible";
  }

  function fit() {
    if (!node.isConnected || !node.clientWidth || !node.clientHeight) return;
    const sizes = labels.map(label => ({ name: label.dataset.mapLabel, width: label.offsetWidth, height: label.offsetHeight }));
    view = layoutLocationMap(node.clientWidth, node.clientHeight, area, sizes, labels.length > 6);
    updateCamera({ scale: view.scale, left: view.left, top: view.top });
  }

  fit();
  document.fonts.ready.then(() => { if (!gesture && camera?.scale === view?.scale) fit(); });

  function mapPoint(event) {
    const rect = node.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * node.clientWidth / rect.width,
      y: (event.clientY - rect.top) * node.clientHeight / rect.height };
  }

  function pinchGeometry() {
    const [first, second] = points.values();
    return { center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
      distance: Math.hypot(second.x - first.x, second.y - first.y) };
  }

  node.addEventListener("pointerdown", (event) => {
    if (!view || event.button !== 0 || event.target.closest("a") || points.size === 2 || (points.size && event.pointerType !== "touch")) return;
    if (!points.size) suppressClick = false;
    const point = mapPoint(event);
    points.set(event.pointerId, point);
    if (points.size === 1) {
      gesture = { point, camera, moved: false };
      return;
    }
    gesture = { pinch: pinchGeometry(), camera, moved: true };
    suppressClick = true;
    node.classList.add("dragging");
    for (const id of points.keys()) node.setPointerCapture(id);
  });
  node.addEventListener("pointermove", (event) => {
    if (!gesture || !points.has(event.pointerId)) return;
    const point = mapPoint(event);
    points.set(event.pointerId, point);
    if (gesture.pinch) {
      const { center, distance } = pinchGeometry();
      updateCamera(zoomCamera(view, gesture.camera, distance / Math.max(gesture.pinch.distance, 1), gesture.pinch.center, center));
      return;
    }
    const dx = point.x - gesture.point.x;
    const dy = point.y - gesture.point.y;
    if (!gesture.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      gesture.moved = true;
      suppressClick = true;
      node.classList.add("dragging");
      node.setPointerCapture(event.pointerId);
    }
    updateCamera(moveCamera(view, gesture.camera, dx, dy));
  });
  const end = (event) => {
    if (!points.delete(event.pointerId)) return;
    gesture = points.size ? { point: points.values().next().value, camera, moved: true } : null;
    node.classList.toggle("dragging", !!gesture);
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) node.addEventListener(type, end);
  node.addEventListener("pointerleave", (event) => { if (!gesture?.moved) end(event); });

  node.addEventListener("wheel", (event) => {
    if (!view || !event.deltaY) return;
    event.preventDefault();
    if (points.size || trackpadPinch) return;
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view.height : 1;
    const delta = Math.max(-120, Math.min(120, event.deltaY * units));
    updateCamera(zoomCamera(view, camera, Math.exp(-delta * 0.0025), mapPoint(event)));
  }, { passive: false });
  node.addEventListener("gesturestart", (event) => {
    event.preventDefault();
    if (view && !points.size) trackpadPinch = { camera, point: mapPoint(event) };
  }, { passive: false });
  node.addEventListener("gesturechange", (event) => {
    event.preventDefault();
    if (trackpadPinch && !points.size && event.scale > 0) {
      updateCamera(zoomCamera(view, trackpadPinch.camera, event.scale, trackpadPinch.point));
    }
  }, { passive: false });
  node.addEventListener("gestureend", () => { trackpadPinch = null; });
  node.querySelector(".map-pick").addEventListener("keydown", (event) => {
    const delta = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[event.key];
    if (!view || !delta) return;
    event.preventDefault();
    event.stopPropagation();
    updateCamera(moveCamera(view, camera, ...delta));
  });
  node.addEventListener("click", (event) => {
    if (suppressClick && event.detail > 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    suppressClick = false;
  }, true);
}
