// @vitest-environment jsdom
/*
 * The blocks for what came before Kubernetes (engine/builders.ts): a program, an operating system, a virtual machine, a
 * socket with its plug, and a timeline. Each is known by its form, so the form is what is tested.
 */
import { app, card, layer, machine, plugged, server, SOCKET, socket, timeline, timelineTo, type Facing } from "../../src/engine/builders";
import { CARD_SIGNS } from "../../src/engine/outlines";
import { geometryOf } from "../../src/engine/bounds";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
const at = { x: 1, y: 2, z: 0 };
const size = { w: 1.3, d: 1.2, h: 0.6 };
const parts = (g: Element) => [...g.children].map((c) => c.getAttribute("class"));
afterEach(() => document.body.replaceChildren());

test("a program is a block with a window on it, under its sticker", () => {
  const g = app(group(), { at, size, sticker: { title: "App A", offset: [20, -30] } });
  expect(parts(g)).toEqual(["ground-shadow", "box box--app", "mark mark--ink", "sticker"]);
});

test("a program's prongs are drawn behind it, and hide once plugged in", () => {
  for (const plug of ["x", "y"] as Facing[]) {
    const g = app(group(), { at, size, plug });
    expect(parts(g).indexOf("prongs")).toBeLessThan(parts(g).indexOf("box box--app"));
    expect(g.querySelectorAll(".prongs > .box--chip")).toHaveLength(2);
    const prongs = g.querySelector<SVGGElement>(".prongs")!;
    expect(geometryOf(prongs).object).not.toBeNull(); // the camera knows of them
    plugged(g, true);
    expect(prongs.getAttribute("opacity")).toBe("0");
    plugged(g, false);
    expect(prongs.getAttribute("opacity")).toBe("1");
  }
});

test("a socket is a white plate with two slots, the same facing either way", () => {
  const [x, y] = (["x", "y"] as Facing[]).map((facing) => socket(group(), { at: { x: 0, y: 0, z: 0 }, facing }));
  for (const g of [x!, y!]) {
    expect(parts(g)).toEqual(["ground-shadow", "box box--chip", "mark"]);
    expect(g.querySelector(".mark")!.getAttribute("d")!.match(/M/g)).toHaveLength(2);
  }
  // Mirrored on screen: as wide, as tall.
  const [a, b] = [geometryOf(x!).object!, geometryOf(y!).object!];
  expect(a.w).toBeCloseTo(b.w, 5);
  expect(a.h).toBeCloseTo(b.h, 5);
  expect(SOCKET.wide).toBeLessThanOrEqual(size.d);
});

test("a layer has a groove, and a gear only where one is asked for", () => {
  expect(parts(layer(group(), { at, size }))).toEqual(["ground-shadow", "box box--layer", "groove"]);
  expect(parts(layer(group(), { at, size, gear: { x: 0.1, y: 0.1, size: 0.5 } }))).toEqual(["ground-shadow", "box box--layer", "groove", "mark mark--ink"]);
});

test("a virtual machine is a machine with a dashed rim", () => {
  const g = machine(group(), { at, size });
  expect(g.querySelector(".box--node")).not.toBeNull();
  expect(g.querySelector(".rim")!.classList.contains("rim--dashed")).toBe(true);
});

test("a timeline shows as many points reached as asked, and keeps the rest as rings", () => {
  const stops = ["2013", "2014", "2015"].map((title, i) => ({ x: 1 + i * 2, sticker: { title, offset: [20, -30] as [number, number] } }));
  const g = timeline(group(), { at, length: 6, stops });
  const shown = () => [...g.querySelectorAll(":scope > .stop-reached")].map((s) => s.getAttribute("opacity"));
  for (let n = 0; n <= 3; n++) {
    timelineTo(g, n);
    expect(shown()).toEqual([0, 1, 2].map((i) => (i < n ? "1" : "0")));
  }
  expect(g.querySelectorAll(":scope > .stop")).toHaveLength(3);
});

test("a physical server has a front panel: two lights and six vents", () => {
  const g = server(group(), { at, size });
  expect(parts(g)).toEqual(["ground-shadow", "box box--node", "mark"]);
  expect(g.querySelector(".mark")!.getAttribute("d")!.match(/M/g)).toHaveLength(8);
});

test("each card has a sign of its own", () => {
  const signs = CARD_SIGNS.map((sign) => card(group(), { sign, at: { x: 0, y: 0, z: 0 } }).querySelector(".mark")!.getAttribute("d"));
  expect(new Set(signs).size).toBe(CARD_SIGNS.length);
});
