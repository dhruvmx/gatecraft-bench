# GateCraft
[Launch the workbench](https://dhruvmx.github.io/gatecraft-bench/) · Script Wars 2026 · Task 05

Try **Half adder** first. The upper LED is sum and the lower LED is carry. Toggle the first input and press Step twice. The first tick updates the gates and the second reaches the LEDs. Try **Oscillator** at 2 Hz to see an inverter drive its own input. Clock components also invert their stored bit on every tick.

| Half adder | SR latch |
|---|---|
| ![Half adder](before.jpg) | ![Latch](after.jpg) |

Drag numbered headers on the 20 px grid. Select a right pin then a left pin. A new wire replaces the old driver on that input. Click a wire to disconnect. Move gates apart if paths overlap. Green indicates a high bit. Unconnected inputs read zero.

## Two ticks of feedback

The SR latch starts at Q=1 (#3) and Q-bar=0 (#4). Toggle reset (#1) high while set (#2) stays low. In engine.js, stepSimulation snapshots every n.v into prev. It builds pins from prev and evaluates both NORs into next before committing any changes.

| Tick | Inputs to #3 | Inputs to #4 | next Q | next Q-bar |
|---|---|---|---|---|
| 1 | 1, 0 | 0, 1 | 0 | 0 |
| 2 | 1, 0 | 0, 0 | 0 | 1 |

Release reset after tick 2. The circuit holds 0,1. The LEDs trail by one tick. Updating wires immediately would let #4 see the new Q in tick 1, changing propagation time depending on array order. Feedback never calls the engine recursively. Avoid asserting both controls simultaneously for a valid latch state.

## Removal and import

Delete XOR #3 in Half adder. removeGate filters out that node, both incoming wires and the wire to LED #5. The delete handler resets source. draw reconstructs the node controls and lines replaces the SVG paths. save writes the cleaned circuit. The disconnected LED reads zero on the next step.

The [sample JSON](latch.json) has version 1, nodes with unique positive integer id, type, grid coordinates x and y, and bit v. Each wire records from and to IDs and a zero-based destination pin. validate checks IDs, types, bounds, pins and unique drivers before replacing the current board. The add handler starts at 1 and advances while find(id) succeeds, so sparse imported IDs are safe.

Run node tests.cjs to check all four half-adder cases, latch reset and hold, 10,000 oscillator ticks, deletion, JSON round-trip and duplicate ID rejection. No external libraries. OpenAI Codex implemented the workbench and tests and prepared the documentation.
