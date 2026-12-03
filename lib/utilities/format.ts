export const formatNaira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const formatMileage = (n: number | null) =>
  n === null ? "N/A" : n.toLocaleString("en-NG") + " km";

export const conditionLabel: Record<string, string> = {
  brand_new: "Brand New",
  foreign_used: "Foreign Used",
  nigerian_used: "Nigerian Used",
};
