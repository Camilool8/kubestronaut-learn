import { defineLesson } from "../../define";
import { facts, scene, STATES, type DoorState } from "./scene";

export default defineLesson<DoorState>({
  id: "12.4",
  chapter: "12",
  slug: "admission-control-policy-as-code",
  verifiedAgainst: "1.37",
  maturity: [{ api: "ValidatingAdmissionPolicy (admissionregistration.k8s.io/v1)", stage: "GA", since: "1.30", source: "vap" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "admission", title: "Admission Control in Kubernetes", url: "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/", publisher: "Kubernetes Documentation" },
    { id: "vap", title: "Validating Admission Policy", url: "https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/", publisher: "Kubernetes Documentation" },
    { id: "access", title: "Controlling Access to the Kubernetes API", url: "https://kubernetes.io/docs/concepts/security/controlling-access/", publisher: "Kubernetes Documentation" },
    { id: "vap-api", title: "ValidatingAdmissionPolicy", url: "https://kubernetes.io/docs/reference/kubernetes-api/policy-resources/validating-admission-policy-v1/", publisher: "Kubernetes Documentation" },
    { id: "hooks", title: "Dynamic Admission Control", url: "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/", publisher: "Kubernetes Documentation" },
    { id: "kyverno-how", title: "How Kyverno Works", url: "https://kyverno.io/docs/introduction/how-kyverno-works/", publisher: "Kyverno" },
    { id: "gatekeeper", title: "Gatekeeper Introduction", url: "https://open-policy-agent.github.io/gatekeeper/website/docs/", publisher: "Open Policy Agent" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "policy.yaml",
    language: "yaml",
    lines: ["apiVersion: admissionregistration.k8s.io/v1", "kind: ValidatingAdmissionPolicy", "metadata:", "  name: max-replicas", "spec:", "  matchConstraints:", "    resourceRules:", "    - apiGroups: [\"apps\"]", "      apiVersions: [\"v1\"]", "      operations: [\"CREATE\", \"UPDATE\"]", "      resources: [\"deployments\"]", "  validations:", "  - expression: \"object.spec.replicas <= 5\"", "    message: \"At most 5 replicas here.\"", "---", "apiVersion: admissionregistration.k8s.io/v1", "kind: ValidatingAdmissionPolicyBinding", "metadata:", "  name: max-replicas-test", "spec:", "  policyName: max-replicas", "  validationActions: [\"Deny\"]", "  matchResources:", "    namespaceSelector:", "      matchLabels:", "        environment: test"],
  },
  steps: [
    { id: "why", state: STATES["why"], lines: [], sources: ["admission", "access"] },
    { id: "two", state: STATES["two"], lines: [], sources: ["admission"] },
    { id: "policy", state: STATES["policy"], lines: [2, 10, 11, 13], sources: ["vap", "vap-api"] },
    { id: "binding", state: STATES["binding"], lines: [17, 21, 22, 26], sources: ["vap"] },
    { id: "refused", state: STATES["refused"], lines: [13, 14], sources: ["vap"] },
    { id: "webhook", state: STATES["webhook"], lines: [], sources: ["hooks", "kyverno-how", "gatekeeper"] },
    { id: "recap", state: STATES["recap"], lines: [2, 17], sources: ["admission", "vap"] },
  ],
  scene,
  facts,
});
