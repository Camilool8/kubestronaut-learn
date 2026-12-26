import { defineLesson } from "../../define";
import { facts, scene, STATES, type MixedState } from "./scene";

export default defineLesson<MixedState>({
  id: "14.9",
  chapter: "14",
  slug: "windows-nodes-optional",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "intro", title: "Windows containers in Kubernetes", url: "https://kubernetes.io/docs/concepts/windows/intro/", publisher: "Kubernetes Documentation" },
    { id: "guide", title: "Guide for Running Windows Containers in Kubernetes", url: "https://kubernetes.io/docs/concepts/windows/user-guide/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "iis.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: iis", "spec:", "  os:", "    name: windows", "  nodeSelector:", "    kubernetes.io/os: windows", "  tolerations:", "  - { key: os, value: windows, effect: NoSchedule }", "  containers:", "  - name: iis", "    image: mcr.microsoft.com/windows/servercore/iis:windowsservercore-ltsc2022"],
  },
  steps: [
    { id: "mixed", state: STATES["mixed"], lines: [], sources: ["intro"] },
    { id: "wrong", state: STATES["wrong"], lines: [14], sources: ["intro", "guide"] },
    { id: "select", state: STATES["select"], lines: [7, 9], sources: ["guide", "intro"] },
    { id: "taint", state: STATES["taint"], lines: [11], sources: ["guide"] },
    { id: "limits", state: STATES["limits"], lines: [], sources: ["intro"] },
    { id: "recap", state: STATES["recap"], lines: [9], sources: ["intro"] },
  ],
  scene,
  facts,
});
