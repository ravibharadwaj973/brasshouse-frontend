const supportNumber = "919311891503";
const configuredNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/[\s+()-]/g, "");
const whatsappNumber = /^[1-9]\d{7,14}$/.test(configuredNumber) ? configuredNumber : supportNumber;
const whatsappHref = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent("Hi Brasshouse, I have a question.");
const shipping = process.env.NEXT_PUBLIC_SHIPPING_ESTIMATE?.trim();
const returns = process.env.NEXT_PUBLIC_RETURN_POLICY?.trim();

export function WhatsAppLink({ floating = false }: { floating?: boolean }) {
  return <a className={floating ? "whatsapp-chat" : "text-link"} href={whatsappHref} target="_blank" rel="noreferrer"
    aria-label={floating ? "Chat with Brasshouse on WhatsApp (opens in a new tab)" : undefined}>
    {floating && <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M9 20a8.5 8.5 0 1 0-5-4l-1 5 5-1.5"/><path d="M9 9h6m-6 4h4" strokeLinecap="round"/>
    </svg>}
    {floating ? "WhatsApp" : "Ask us on WhatsApp"}
  </a>;
}

export function ShoppingInfo() {
  return <section className="shopping-info" aria-label="Delivery, returns and payment">
    <dl>
      <div><dt>Delivery</dt><dd>{shipping || "Ask for an estimate for your PIN code."}</dd></div>
      <div><dt>Returns</dt><dd>{returns || "Ask about return eligibility before ordering."}</dd></div>
      <div><dt>Payment</dt><dd>Cash on delivery</dd></div>
    </dl>
    {(!shipping || !returns) && <WhatsAppLink/>}
  </section>;
}
