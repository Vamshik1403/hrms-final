export const ID_PROOF_TYPES = [
  "Aadhaar Card",
  "Driving License",
  "PAN Card",
  "Voter ID",
  "Passport",
  "Ration Card",
  "Other",
] as const;

export type IdProofType = (typeof ID_PROOF_TYPES)[number];
