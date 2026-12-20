const vm = require("node:vm"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const {
  preset,
  stepSimulation: step,
  validate,
  removeGate,
} = vm.runInNewContext(
  fs.readFileSync("engine.js", "utf8") +
    ";({preset,stepSimulation,validate,removeGate})",
);
for (let x = 0; x < 4; x++) {
  let c = preset("adder");
  c.nodes[0].v = x & 1;
  c.nodes[1].v = x >> 1;
  step(c);
  step(c);
  assert.equal(c.nodes[4].v + 2 * c.nodes[5].v, (x & 1) + (x >> 1));
}
let c = preset("latch");
c.nodes[0].v = 1;
step(c);
assert.equal(c.nodes[3].v, 0);
step(c);
assert.equal(c.nodes[3].v, 1);
c.nodes[0].v = 0;
for (let i = 0; i < 1000; i++) step(c);
assert.equal(c.nodes[2].v, 0);
assert.equal(c.nodes[3].v, 1);
let o = preset("osc");
for (let i = 1; i <= 10000; i++) {
  step(o);
  assert.equal(o.nodes[0].v, i % 2);
}
removeGate(c, 3);
assert.equal(c.wires.length, 2);
validate(JSON.parse(JSON.stringify(c)));
c.nodes.push(c.nodes[0]);
assert.throws(() => validate(c));
fs.writeFileSync("latch.json", JSON.stringify(preset("latch"), null, 2));
console.log("PASS adder, latch, feedback, delete, JSON");
