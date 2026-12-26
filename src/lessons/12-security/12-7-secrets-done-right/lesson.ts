import { defineLesson } from "../../define";
import { facts, scene, STATES, type VaultState } from "./scene";

export default defineLesson<VaultState>({
  id: "12.7",
  chapter: "12",
  slug: "secrets-done-right",
  verifiedAgainst: "1.37",
  maturity: [{ api: "KMS v2 encryption provider", stage: "GA", since: "1.29", source: "kms" }],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "secret", title: "Secrets", url: "https://kubernetes.io/docs/concepts/configuration/secret/", publisher: "Kubernetes Documentation" },
    { id: "encrypt", title: "Encrypting Confidential Data at Rest", url: "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/", publisher: "Kubernetes Documentation" },
    { id: "kms", title: "Using a KMS provider for data encryption", url: "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/", publisher: "Kubernetes Documentation" },
    { id: "good", title: "Good practices for Kubernetes Secrets", url: "https://kubernetes.io/docs/concepts/security/secrets-good-practices/", publisher: "Kubernetes Documentation" },
    { id: "eso", title: "External Secrets Operator", url: "https://external-secrets.io/latest/", publisher: "External Secrets" },
    { id: "csi", title: "Secrets Store CSI Driver", url: "https://secrets-store-csi-driver.sigs.k8s.io/", publisher: "Kubernetes SIGs" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "encryption.yaml",
    language: "yaml",
    lines: ["apiVersion: apiserver.config.k8s.io/v1", "kind: EncryptionConfiguration", "resources:", "- resources: [\"secrets\"]", "  providers:", "  - kms:", "      apiVersion: v2", "      name: cloud-kms", "      endpoint: unix:///var/run/kms/plugin.sock", "  - identity: {}"],
  },
  steps: [
    { id: "base64", state: STATES["base64"], lines: [], sources: ["secret", "good"] },
    { id: "etcd", state: STATES["etcd"], lines: [], sources: ["secret", "encrypt"] },
    { id: "encrypt", state: STATES["encrypt"], lines: [2, 4, 5], sources: ["encrypt"] },
    { id: "kms", state: STATES["kms"], lines: [6, 9], sources: ["kms", "encrypt"] },
    { id: "pods", state: STATES["pods"], lines: [], sources: ["secret"] },
    { id: "outside", state: STATES["outside"], lines: [], sources: ["good", "eso", "csi"] },
    { id: "recap", state: STATES["recap"], lines: [4, 6], sources: ["encrypt", "good"] },
  ],
  scene,
  facts,
});
