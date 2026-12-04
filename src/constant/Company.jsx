// Default display values only. The saved profile is loaded from mst_company.
export const CompanyData = {
  name: "Demo Business",
  subtitle: "Technology That Works for You",
  logo: "/app/kchord.png",
  contact1: "",
  contact2: "",
  webUrl: "",
  address: "",
  warrantyPolicy1: "",
  warrantyPolicy2: "Burn marks, physical damage & corrosion void warranty.",
  warrantyPolicy3: "Warranty covers manufacturer defects only.",
  warrantyPolicy4: "Goods once sold are not returnable under any circumstances.",
  warrantyPolicy5: "Warranty void if sticker is removed or damaged.",
  waybillName: "",
  waybillSubtitle: "",
  waybillAddress: "",
  waybillContact1: "",
  waybillContact2: "",
  waybillFooter: "",
};

// Blank waybill overrides inherit the main company profile.
export const getWaybillCompany = (company = CompanyData) => ({
  name: company.waybillName || company.name,
  subtitle: company.waybillSubtitle || company.subtitle,
  address: company.waybillAddress || company.address,
  contact1: company.waybillContact1 || company.contact1,
  contact2: company.waybillContact2 || company.contact2,
  footer: company.waybillFooter || "",
  logo: company.logo || CompanyData.logo,
});

// [property, database column, label, maximum length, multiline]
export const COMPANY_FIELDS = [
  ["name", "name", "Company Name", 150],
  ["subtitle", "subtitle", "Subtitle", 200],
  ["logo", "logo", "System / Company Logo", 250],
  ["contact1", "contact_1", "Contact Number 1", 30],
  ["contact2", "contact_2", "Contact Number 2", 30],
  ["webUrl", "web_url", "Website", 200],
  ["address", "address", "Company Address", 500, true],
  ...[1,2,3,4,5].map(n=>[`warrantyPolicy${n}`, `warranty_policy_${n}`, `Warranty Policy ${n}`, 1000, true]),
  ["waybillName", "waybill_name", "Waybill Sender Name", 150],
  ["waybillSubtitle", "waybill_subtitle", "Waybill Subtitle", 200],
  ["waybillAddress", "waybill_address", "Waybill Sender Address", 500, true],
  ["waybillContact1", "waybill_contact_1", "Waybill Contact Number 1", 30],
  ["waybillContact2", "waybill_contact_2", "Waybill Contact Number 2", 30],
  ["waybillFooter", "waybill_footer", "Waybill Footer / Instructions", 500, true],
];
