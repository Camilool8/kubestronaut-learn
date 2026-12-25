// @vitest-environment jsdom
// An image is three layers in one stack, also when its size is given as a whole box (a position in it must not count).
import { image, imageLayers } from "../../src/engine/builders";
import { seen } from "../../src/engine/layout";

const paths = (g: SVGGElement) => [...g.querySelectorAll(".box")].map((b) => b.innerHTML);

test("the three layers of an image stand on each other", () => {
  const root = () => document.createElementNS("http://www.w3.org/2000/svg", "g") as SVGGElement;
  const box = seen(2, 1, { w: 1.7, d: 1.7, h: 0.2 }, 0.4);
  const { w, d, h } = box;
  const whole = paths(image(root(), { at: box, size: box }));
  expect(new Set(whole).size).toBe(3);
  expect(whole).toEqual(paths(image(root(), { at: { x: box.x, y: box.y, z: box.z }, size: { w, d, h } })));
  expect(imageLayers(box, box, 0.05).map((b) => b.z)).toEqual([0.4, 0.65, 0.9]);
});
