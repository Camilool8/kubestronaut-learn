import { defineLesson } from "../../define";
import { facts, scene, STATES, type RbacState } from "./scene";

export default defineLesson<RbacState>({
  id: "12.3",
  chapter: "12",
  slug: "authorization-rbac",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "rbac", title: "Using RBAC Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/", publisher: "Kubernetes Documentation" },
    { id: "authz", title: "Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/authorization/", publisher: "Kubernetes Documentation" },
    { id: "sa", title: "Service Accounts", url: "https://kubernetes.io/docs/concepts/security/service-accounts/", publisher: "Kubernetes Documentation" },
    { id: "good", title: "Role Based Access Control Good Practices", url: "https://kubernetes.io/docs/concepts/security/rbac-good-practices/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "rbac.yaml",
    language: "yaml",
    lines: ["apiVersion: rbac.authorization.k8s.io/v1", "kind: Role", "metadata:", "  name: pod-reader", "  namespace: dev", "rules:", "- apiGroups: [\"\"]", "  resources: [\"pods\"]", "  verbs: [\"get\", \"list\", \"watch\"]", "---", "apiVersion: rbac.authorization.k8s.io/v1", "kind: RoleBinding", "metadata:", "  name: ci-reads-pods", "  namespace: dev", "subjects:", "- kind: ServiceAccount", "  name: ci", "  namespace: dev", "roleRef:", "  apiGroup: rbac.authorization.k8s.io", "  kind: Role", "  name: pod-reader"],
  },
  steps: [
    { id: "denied", state: STATES["denied"], lines: [], sources: ["authz", "rbac", "sa"] },
    { id: "role", state: STATES["role"], lines: [2, 5, 8, 9], sources: ["rbac"] },
    { id: "binding", state: STATES["binding"], lines: [12, 17, 18, 22, 23], sources: ["rbac"] },
    { id: "other", state: STATES["other"], lines: [5, 15], sources: ["rbac"] },
    { id: "cluster", state: STATES["cluster"], lines: [], sources: ["rbac"] },
    { id: "reuse", state: STATES["reuse"], lines: [], sources: ["rbac", "good"] },
    { id: "recap", state: STATES["recap"], lines: [2, 12], sources: ["rbac"] },
  ],
  scene,
  facts,
});
