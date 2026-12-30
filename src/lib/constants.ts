
export const ORDER_STAGES = [
  "RECEIVED",
  "DOCUMENTS_CHECKED",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
] as const;

export type OrderStage = (typeof ORDER_STAGES)[number];

export const SERVICE_TYPES = {
  POLICE_CERT: {
    label: "Police Certificate",
    targetDays: 10,
  },
  APOSTILLE: {
    label: "Apostille",
    targetDays: 7,
  },
  FINGERPRINT: {
    label: "Fingerprinting",
    targetDays: 3,
  },
} as const;

export type ServiceType = keyof typeof SERVICE_TYPES;

export const REFERENCE_DATE = new Date("2027-01-11T00:00:00");
