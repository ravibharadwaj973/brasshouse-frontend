import type { DeliveryAddress } from "./api";

const addressFields = ["address", "city", "state", "pin"] as const;

export function prepareAddressAutofill(form: HTMLFormElement | null) {
  const fields = addressFields.map((name) => {
    const field = form?.elements.namedItem(name);
    return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
      ? { name, field, previousValue: field.value }
      : undefined;
  });

  return (address: DeliveryAddress) => {
    let filled = 0;
    for (const entry of fields) {
      if (!entry || entry.field.value !== entry.previousValue || !address[entry.name]) continue;
      entry.field.value = address[entry.name];
      filled++;
    }
    return filled;
  };
}
