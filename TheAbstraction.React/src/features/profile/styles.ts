export const card = "rounded-xl border border-border bg-card p-5";
export const label = "text-sm font-semibold text-muted-foreground";
export const field = "flex flex-col gap-1.5 text-sm font-medium";
export const input =
  "w-full rounded-md border border-border bg-background px-3 py-2 font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#c9785c]";
export const row = "flex items-center gap-2 break-all";
export const chip = "rounded-full border border-border px-3 py-1 text-sm";
export const tab = (on: boolean) =>
  `-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${on ? "border-[#c9785c]" : "border-transparent text-muted-foreground hover:text-foreground"}`;

