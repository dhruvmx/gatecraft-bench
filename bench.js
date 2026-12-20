const $ = (id) => document.getElementById(id),
  board = $("board"),
  svg = document.querySelector("svg"),
  say = (s) => ($("msg").textContent = s);
let c = preset("adder"),
  ticks = 0,
  source = null,
  drag = null,
  timer = null;
try {
  if (localStorage.gateCraft1)
    c = validate(JSON.parse(localStorage.gateCraft1));
} catch {
  say("Could not load last circuit");
}
const find = (id) => c.nodes.find((n) => n.id === id),
  offset = (n, p) => (arity[n.type] === 2 ? 40 + p * 24 : 50);
function save() {
  try {
    localStorage.gateCraft1 = JSON.stringify(c);
  } catch {
    say("Storage unavailable. Export a copy.");
  }
}
function lines() {
  svg.replaceChildren();
  for (const w of c.wires) {
    const a = find(w.from),
      b = find(w.to),
      x = a.x + 120,
      y = a.y + 50,
      u = b.x,
      v = b.y + offset(b, w.pin),
      mid = (a.y + b.y) / 2 + 40;
    let path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      x < u
        ? "M" +
            x +
            " " +
            y +
            " C" +
            (x + 100) +
            " " +
            y +
            " " +
            (u - 100) +
            " " +
            v +
            " " +
            u +
            " " +
            v
        : "M" +
            x +
            " " +
            y +
            " h24 V" +
            (a === b ? a.y - 24 : mid + (a.y > b.y ? 10 : -10)) +
            " H" +
            (u - 24) +
            " V" +
            v +
            " H" +
            u,
    );
    path.classList.toggle("high", !!a.v);
    path.onclick = () => {
      c.wires = c.wires.filter((z) => z !== w);
      source = null;
      draw();
      say("Wire removed");
    };
    svg.append(path);
  }
}
function button(text, click) {
  let e = document.createElement("button");
  e.textContent = text;
  e.onclick = click;
  return e;
}
function draw() {
  if (drag) return;
  board.querySelectorAll(".node").forEach((e) => e.remove());
  for (const n of c.nodes) {
    const e = document.createElement("div"),
      bar = document.createElement("div");
    e.className = "node";
    e.style.left = n.x + "px";
    e.style.top = n.y + "px";
    bar.className = "bar";
    bar.textContent = "#" + n.id;
    const del = button("×", () => {
      removeGate(c, n.id);
      source = null;
      draw();
      say("Removed #" + n.id + " and its connections");
    });
    del.setAttribute("aria-label", "Delete gate " + n.id);
    bar.append(del);
    e.append(bar);
    bar.onpointerdown = (p) => {
      if (p.target !== bar || drag) return;
      bar.setPointerCapture(p.pointerId);
      drag = { x: p.clientX - n.x, y: p.clientY - n.y };
    };
    bar.onpointermove = (p) => {
      if (!drag || !bar.hasPointerCapture(p.pointerId)) return;
      n.x = Math.min(
        900,
        Math.max(20, Math.round((p.clientX - drag.x) / 20) * 20),
      );
      n.y = Math.min(
        440,
        Math.max(20, Math.round((p.clientY - drag.y) / 20) * 20),
      );
      e.style.left = n.x + "px";
      e.style.top = n.y + "px";
      lines();
    };
    bar.onlostpointercapture = () => {
      drag = null;
      draw();
    };
    const f =
      n.type === "Input"
        ? button("", () => {
            n.v ^= 1;
            draw();
          })
        : document.createElement("span");
    f.textContent = n.type + " " + n.v;
    f.className = "face" + (n.v ? " lit" : "");
    e.append(f);
    function pin(p, out) {
      const w = c.wires.find((w) => w.to === n.id && w.pin === p),
        v = out ? n.v : w ? find(w.from).v : 0;
      const b = button(v, () => {
        if (out) {
          source = source === n.id ? null : n.id;
          say(source ? "Choose an input for #" + source : "Ready");
        } else if (source) {
          c.wires = c.wires.filter((z) => z !== w);
          c.wires.push({ from: source, to: n.id, pin: p });
          source = null;
          say("Connected");
        } else say("Select an output pin first");
        draw();
      });
      b.className =
        "pin" +
        (out ? " out" : "") +
        (v ? " high" : "") +
        (out && source === n.id ? " selected" : "");
      b.style.top = (out ? 50 : offset(n, p)) - 10 + "px";
      b.setAttribute(
        "aria-label",
        "Gate " + n.id + (out ? " output" : " input " + (p + 1)),
      );
      e.append(b);
    }
    for (let p = 0; p < arity[n.type]; p++) pin(p, false);
    if (n.type !== "LED") pin(0, true);
    board.append(e);
  }
  lines();
  $("tick").textContent = "Tick " + ticks;
  save();
}
function pause() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "▶ Play";
}
function tick() {
  if (drag) return;
  stepSimulation(c);
  ticks++;
  draw();
}
function run() {
  pause();
  timer = setInterval(tick, 1000 / Number($("speed").value));
  $("play").textContent = "Ⅱ Pause";
}
$("play").onclick = () => (timer ? pause() : run());
$("speed").onchange = () => {
  if (timer) run();
};
$("step").onclick = () => {
  pause();
  tick();
};
function load(data) {
  validate(data);
  pause();
  source = drag = null;
  ticks = 0;
  c = data;
  draw();
  say("Circuit loaded");
}
for (const id of ["adder", "latch", "osc"])
  $(id).onclick = () => load(preset(id));
for (const type of Object.keys(arity))
  $("tools").insertBefore(
    button("+ " + type, () => {
      pause();
      let id = 1;
      while (find(id)) id++;
      for (let y = 20; y <= 440; y += 100)
        for (let x = 20; x <= 900; x += 160) {
          if (
            c.nodes.length >= 42 ||
            c.nodes.some(
              (n) => Math.abs(n.x - x) < 150 && Math.abs(n.y - y) < 90,
            )
          )
            continue;
          c.nodes.push({ id, type, x, y, v: 0 });
          draw();
          say("Added " + type + " #" + id);
          return;
        }
      say("Move or remove gates to free space");
    }),
    $("tick"),
  );
$("clear").onclick = () => {
  if (confirm("Clear this circuit?"))
    load({ version: 1, nodes: [], wires: [] });
};
$("export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(c, null, 2)], { type: "application/json" }),
  );
  a.download = "gatecraft.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  try {
    let f = e.target.files[0];
    if (f.size > 100000) throw Error();
    load(JSON.parse(await f.text()));
  } catch {
    say("Invalid circuit. Your board is unchanged.");
  }
  e.target.value = "";
};
draw();
