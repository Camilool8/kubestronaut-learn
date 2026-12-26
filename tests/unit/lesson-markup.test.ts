import { keepCodeWhole } from "../../src/lessons/markup";

test("short inline code stays on one line, long code may break", () => {
  expect(keepCodeWhole("With <code>--raw</code>, <b>you</b> can.")).toBe('With <code class="whole">--raw</code>, <b>you</b> can.');
  const long = "<code>kubectl.kubernetes.io/last-applied-configuration</code>";
  expect(keepCodeWhole(long)).toBe(long);
});
