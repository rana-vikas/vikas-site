export const siteConfig = {
  name: "Vikas Rana",
  description: "Career, fitness, cricket, photography, and travel.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "vikas_rana@outlook.com",
  // Web3Forms access key for the contact form (lib/contact.ts). It's public by
  // design — Web3Forms only ever emails it to the inbox it was created for —
  // so it's fine to commit. Get one at https://web3forms.com. Empty = the form
  // tells visitors to email directly instead.
  contactFormAccessKey: "" as string,
} as const;
