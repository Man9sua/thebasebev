// The Base's own certificates, as printed on the copies in the Partner Kit (01 Certificates).
// Change a number or a date here when a certificate is renewed; the page and the Organization schema read this list.
// BRCGS: the company confirmed on 24 Dec 2026 that it holds its own certificate; its number is not in the Partner Kit yet.

type Certificate = {
  name: string;
  standard: string;
  number: string | null;
  issuer: string;
  scope: string;
  validUntil: string | null;
  /** ISO date for the schema, when the copy gives one. */
  validUntilIso: string | null;
  verify: { label: string; href: string } | null;
};

export const CERTIFIED_SITE = "The Base Beverage LLC Branch 01, Al Jurf Industrial Area, Ajman, UAE";

export const CERTIFICATES: readonly Certificate[] = [
  {
    name: "ISO 22000",
    standard: "ISO 22000:2018 food safety management",
    number: "BN24199/22790",
    issuer: "BSCIC Certifications, accredited by EIAC",
    scope: "Receiving, storage, processing, packing and dispatch of flavoured premix for hot and cold beverages",
    validUntil: "28 May 2027",
    validUntilIso: "2027-05-28",
    verify: { label: "bsc-icc.com", href: "https://www.bsc-icc.com/" },
  },
  {
    name: "HACCP",
    standard: "HACCP, Codex CAC/RCP 1-1969, revision 2022",
    number: "BN24199/22789",
    issuer: "BSCIC Certifications, accredited by EIAC",
    scope: "Receiving, storage, processing, packing and dispatch of flavoured premix for hot and cold beverages",
    validUntil: "28 May 2027",
    validUntilIso: "2027-05-28",
    verify: { label: "bsc-icc.com", href: "https://www.bsc-icc.com/" },
  },
  {
    name: "Halal",
    standard: "Halal, GSO 2055-1:2015",
    number: "AE25/HC0015",
    issuer: "SGS Gulf",
    scope: "Manufacturing of base premix powders for beverages",
    validUntil: "2 June 2028",
    validUntilIso: "2028-06-02",
    verify: { label: "halalcertificate.sgs.com", href: "https://halalcertificate.sgs.com/" },
  },
  {
    name: "Saudi Halal",
    standard: "Halal for the Saudi market, external factory",
    number: "12-2275",
    issuer: "SGS Gulf",
    scope: "Beverage premix made at The Base Beverage LLC Branch 01, Ajman",
    validUntil: "8 December 2029",
    validUntilIso: "2029-12-08",
    // Issued 9 Dec 2026 under the Saudi Halal Center; checked on its portal by certificate number.
    verify: { label: "halal.gov.sa", href: "https://halal.gov.sa/home" },
  },
  {
    name: "BRCGS",
    standard: "BRCGS Food Safety",
    number: null,
    issuer: "Copy on request",
    scope: "Beverage premix production",
    validUntil: null,
    validUntilIso: null,
    verify: null,
  },
  {
    name: "EAC",
    standard: "EAC declaration of conformity, Eurasian Economic Union",
    number: null,
    issuer: "Copy on request",
    scope: "Export of beverage premix to the EAEU",
    validUntil: null,
    validUntilIso: null,
    verify: null,
  },
];

/** schema.org credentials for the Organization node: only certificates with a number. */
export const CREDENTIALS = CERTIFICATES.filter((item) => item.number).map((item) => ({
  "@type": "EducationalOccupationalCredential",
  name: item.standard,
  credentialCategory: "certification",
  identifier: item.number,
  recognizedBy: { "@type": "Organization", name: item.issuer.replace(/, accredited by EIAC$/, "") },
  ...(item.validUntilIso ? { validUntil: item.validUntilIso } : {}),
}));
