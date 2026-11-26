import { course } from "../../course.config";

test("course pins", () => {
  expect(course.kubernetes).toBe("1.37");
  expect(course.base).toBe("/kubestronaut-learn/");
  expect(course.drill("ckad-mock-01", "Application Deployment")).toBe(
    "http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment",
  );
});

test("landing anchors", () => {
  expect(course.landingAnchors).toEqual({
    grading: "#exams",
    examCkad: "#exams",
    examCka: "#exams",
    examKcna: "#exams",
  });
});

test("exam banks per cert", () => {
  expect(course.banks).toEqual({ CKA: "cka-mock-01", CKAD: "ckad-mock-01", KCNA: "kcna-mock" });
});
