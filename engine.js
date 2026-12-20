const arity = {
  Input: 0,
  Clock: 0,
  AND: 2,
  OR: 2,
  XOR: 2,
  NOT: 1,
  NOR: 2,
  LED: 1,
};
function stepSimulation({ nodes, wires }) {
  const prev = new Map(nodes.map((n) => [n.id, n.v])),
    pins = new Map();
  for (const w of wires) pins.set(w.to + ":" + w.pin, prev.get(w.from));
  const next = new Map();
  for (const n of nodes) {
    const a = pins.get(n.id + ":0") ?? 0,
      b = pins.get(n.id + ":1") ?? 0;
    next.set(
      n.id,
      {
        Input: n.v,
        Clock: 1 - n.v,
        AND: a & b,
        OR: a | b,
        XOR: a ^ b,
        NOT: 1 - a,
        NOR: 1 - (a | b),
        LED: a,
      }[n.type],
    );
  }
  for (const n of nodes) n.v = next.get(n.id);
}
function validate(c) {
  if (
    c.version !== 1 ||
    !Array.isArray(c.nodes) ||
    !Array.isArray(c.wires) ||
    c.nodes.length > 42 ||
    c.wires.length > 84
  )
    throw Error();
  const ids = new Map(),
    pins = new Set();
  for (const n of c.nodes) {
    if (
      !Number.isInteger(n.id) ||
      n.id < 1 ||
      n.id > 100000000 ||
      ids.has(n.id) ||
      !Object.hasOwn(arity, n.type) ||
      typeof n.type !== "string" ||
      ![0, 1].includes(n.v) ||
      ![n.x, n.y].every(
        (x) => Number.isInteger(x) && x >= 20 && x % 20 === 0,
      ) ||
      n.x > 900 ||
      n.y > 440
    )
      throw Error();
    ids.set(n.id, n.type);
  }
  for (const w of c.wires) {
    const k = w.to + ":" + w.pin;
    if (
      !ids.has(w.from) ||
      ids.get(w.from) === "LED" ||
      !ids.has(w.to) ||
      !Number.isInteger(w.pin) ||
      w.pin < 0 ||
      w.pin >= arity[ids.get(w.to)] ||
      pins.has(k)
    )
      throw Error();
    pins.add(k);
  }
  return c;
}
function removeGate(c, id) {
  c.nodes = c.nodes.filter((n) => n.id !== id);
  c.wires = c.wires.filter((w) => w.from !== id && w.to !== id);
}
function preset(t) {
  const data =
    t === "adder"
      ? [
          [
            ["Input", 80, 100, 1],
            ["Input", 80, 320, 1],
            ["XOR", 440, 100],
            ["AND", 440, 320],
            ["LED", 800, 100],
            ["LED", 800, 320],
          ],
          [
            [1, 3, 0],
            [2, 3, 1],
            [1, 4, 0],
            [2, 4, 1],
            [3, 5, 0],
            [4, 6, 0],
          ],
        ]
      : t === "latch"
        ? [
            [
              ["Input", 80, 80],
              ["Input", 80, 360],
              ["NOR", 440, 80, 1],
              ["NOR", 440, 360],
              ["LED", 800, 80, 1],
              ["LED", 800, 360],
            ],
            [
              [1, 3, 0],
              [4, 3, 1],
              [2, 4, 0],
              [3, 4, 1],
              [3, 5, 0],
              [4, 6, 0],
            ],
          ]
        : [
            [
              ["NOT", 340, 200],
              ["LED", 720, 200],
            ],
            [
              [1, 1, 0],
              [1, 2, 0],
            ],
          ];
  const c = {
    version: 1,
    nodes: data[0].map(([type, x, y, v = 0], i) => ({
      id: i + 1,
      type,
      x,
      y,
      v,
    })),
    wires: data[1].map(([from, to, pin]) => ({ from, to, pin })),
  };
  if (t === "adder") {
    stepSimulation(c);
    stepSimulation(c);
  }
  return c;
}
