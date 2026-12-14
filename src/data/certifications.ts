export type Certification = {
  id: string;
  code: string;
  name: string;
  issuer: string;
  issuerIcon: "azure" | "gcp";
  status: "active" | "retired";
  group: "primary" | "supporting";
  verifyUrl: string;
  order: number;
};

export const certifications: Certification[] = [
  {
    id: "dp-100",
    code: "DP-100",
    name: "Azure Data Scientist Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "retired",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/1A0821235FD8A139?sharingId=8D0C852D1B22410B",
    order: 9
  },
  {
    id: "ai-102",
    code: "AI-102",
    name: "Azure AI Engineer Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "retired",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/4E1216CDB5801C86?sharingId=8D0C852D1B22410B",
    order: 10
  },
  {
    id: "dp-600",
    code: "DP-600",
    name: "Fabric Analytics Engineer Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/16DF041E74DE312C?sharingId=8D0C852D1B22410B",
    order: 6
  },
  {
    id: "dp-700",
    code: "DP-700",
    name: "Fabric Data Engineer Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/C9DFB5E4DCE09CF5?sharingId=8D0C852D1B22410B",
    order: 5
  },
  {
    id: "gcp-mle",
    code: "GCP PMLE",
    name: "Professional Machine Learning Engineer",
    issuer: "Google",
    issuerIcon: "gcp",
    status: "active",
    group: "primary",
    verifyUrl: "https://www.credly.com/badges/492e1e80-9730-467b-92cd-de78c492dc94/linked_in_profile",
    order: 1
  },
  {
    id: "az-104",
    code: "AZ-104",
    name: "Azure Administrator Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/12FE7CB9BC75200D?sharingId=8D0C852D1B22410B",
    order: 7
  },
  {
    id: "az-900",
    code: "AZ-900",
    name: "Azure Fundamentals",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/D4807E4A1B4BAE79?sharingId=8D0C852D1B22410B",
    order: 8
  },
  {
    id: "ai-300",
    code: "AI-300",
    name: "Machine Learning Operations Engineer Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "primary",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/en-us/AlexanderHilberer-2441/A19EA22DDBDC4965?sharingId=8D0C852D1B22410B",
    order: 3
  },
  {
    id: "ai-103",
    code: "AI-103",
    name: "Azure AI Apps and Agents Developer Associate",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "supporting",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/de-de/AlexanderHilberer-2441/F43D63C50E6A7431?sharingId=8D0C852D1B22410B",
    order: 4
  },
  {
    id: "ai-500",
    code: "AI-500",
    name: "Multi-Agent AI Solutions Expert",
    issuer: "Microsoft",
    issuerIcon: "azure",
    status: "active",
    group: "primary",
    verifyUrl: "https://learn.microsoft.com/api/credentials/share/de-de/AlexanderHilberer-2441/C20A7C51EFA5160A?sharingId=8D0C852D1B22410B",
    order: 2
  }
];
