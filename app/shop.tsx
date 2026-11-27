"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { api, categories, json, money, productImage, type Customer, type OrderReceipt, type Product } from "./api";

type Bag = Record<string, number>;
const bagKey = "pitalhouse-bag";
const descriptions = ["For the table", "For the daily pour", "For moments of prayer", "For a thoughtful gift"];
const photos = ["bowl", "tumblers", "diya", "lota"];

function Brand({ home }: { home: boolean }) {
  return <Link className="brand" href={home ? "#" : "/"} aria-label="Brasshouse home">
    <img src="/images/brasshouse-logo.webp" alt="" width={640} height={285}/>
  </Link>;
}

function Icon({ name }: { name: "bag" | "spark" | "box" | "close" }) {
  const art = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 1 1 6 0v3"/></>,
    spark: <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>,
    box: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
  };
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">{art[name]}</svg>;
}

export default function Shop({ about, instagram, facebook }: { about?: ReactNode; instagram?: string; facebook?: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [category, setCategory] = useState<string>("All");
  const [bag, setBag] = useState<Bag>({});
  const [hydrated, setHydrated] = useState(false);
  const [panel, setPanel] = useState<"bag" | "checkout" | "receipt">("bag");
  const [receipt, setReceipt] = useState<OrderReceipt>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const requestKey = useRef("");
  const submitted = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);

  async function refresh() {
    setLoad("loading");
    try {
      setProducts(await api<Product[]>("products"));
      setLoad("ready");
    } catch {
      setLoad("error");
    }
  }
  useEffect(() => {
    void refresh();
    try {
      const data: unknown = JSON.parse(localStorage.getItem(bagKey) || "{}");
      if (data && typeof data === "object" && !Array.isArray(data)) {
        setBag(Object.fromEntries(Object.entries(data).filter(([id, qty]) =>
          /^[\w-]+$/.test(id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= 99)));
      }
    } catch {
      // Shopping stays available when browser storage is blocked.
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(bagKey, JSON.stringify(bag)); } catch {}
    }
  }, [bag, hydrated]);

  const lines = Object.entries(bag).map(([id, quantity]) => ({ id, quantity, product: products.find((item) => item.id === id) }));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + (line.product?.price || 0) * line.quantity, 0);
  const canCheckout = lines.length > 0 && lines.length <= 30 && load === "ready" && lines.every((line) => (line.product?.stock ?? 0) >= line.quantity);
  const shown = products.filter((product) => category === "All" || product.category === category);

  function editBag(id: string, quantity: number) {
    requestKey.current = "";
    setBag((previous) => {
      const next = { ...previous };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }
  function openBag() {
    setError("");
    setPanel("bag");
    dialog.current?.showModal();
  }
  function chooseCategory(value: string) {
    setCategory(value);
  }
  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current || !canCheckout) return;
    const customer = Object.fromEntries(new FormData(event.currentTarget)) as Customer;
    requestKey.current ||= crypto.randomUUID();
    submitted.current = true;
    setPending(true);
    setError("");
    try {
      const response = await api<OrderReceipt>("orders", json("POST", {
        customer, requestKey: requestKey.current, expectedTotal: total,
        items: lines.map(({ id, quantity }) => ({ productId: id, quantity })),
      }));
      setReceipt(response);
      setBag({});
      requestKey.current = "";
      setPanel("receipt");
      void refresh();
    } catch (issue) {
      setError((issue as Error).message);
      if ((issue as Error).name === "Conflict") void refresh();
    } finally {
      submitted.current = false;
      setPending(false);
    }
  }

  return <>
    <div className="announcement"><Icon name="box"/> Cash on delivery available</div>
    <header className="header wrap">
      <Brand home={!about}/>
      <nav aria-label="Main navigation">
        <Link href={about ? "/#shop" : "#shop"} onClick={() => chooseCategory("All")}>Shop</Link>
        <Link href={about ? "/#collections" : "#collections"}>Collections</Link>
        <Link href="/about" aria-current={about ? "page" : undefined}>About</Link>
      </nav>
      <button className="bag-button" onClick={openBag}><Icon name="bag"/> Bag <span>{count}</span></button>
    </header>
    <main>{about ?? <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><Icon name="spark"/> THE BRASS COLLECTION</p>
          <h1 id="hero-title">A little brass.<br/><em>A lot of warmth.</em></h1>
          <p>Brass pieces for the way you gather, give, and make a home.</p>
          <a className="button button-gold" href="#shop" onClick={() => chooseCategory("All")}>Shop the collection</a>
        </div>
        <div className="hero-image"><img src="/images/hero.webp" alt="Hammered brass vessels and a glowing diya in warm sunlight" fetchPriority="high"/></div>
      </section>

      <section className="wrap collections" id="collections" aria-labelledby="collections-title">
        <div className="section-head"><div><p className="eyebrow">THE BRASSHOUSE COLLECTIONS</p><h2 id="collections-title">Find your kind of brass.</h2></div><a className="text-link" href="#shop" onClick={() => chooseCategory("All")}>Shop all pieces</a></div>
        <div className="collection-grid">
          {categories.map((item, index) => <a href="#shop" onClick={() => chooseCategory(item)} key={item} className="collection-card">
            <img src={"/images/" + photos[index] + ".webp"} alt="" loading="lazy"/>
            <span><strong>{item}</strong><small>{descriptions[index]}</small></span>
          </a>)}
        </div>
      </section>

      <section className="shop" id="shop" aria-labelledby="shop-title">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">THE SHOP</p><h2 id="shop-title">{category === "All" ? "Explore the collection" : category}</h2></div>
            <label className="filter">Category <select value={category} onChange={(event) => chooseCategory(event.target.value)}><option value="All">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          {load === "loading" && <p role="status">Loading the collection…</p>}
          {load === "error" && <p role="alert">The collection is temporarily unavailable. <button className="text-link" onClick={refresh}>Try again</button></p>}
          {load === "ready" && !shown.length && <p>There are no products in this category at the moment.</p>}
          <div className="products">
            {shown.map((product) => <article className="product" key={product.id}>
              <div className="product-image"><img src={productImage(product.image) || undefined} alt={product.name} loading="lazy"/></div>
              <div className="product-content">
                <p className="product-category">{product.category}</p>
                <h3>{product.name}</h3>
                <p className="description">{product.description}</p>
                <div className="product-action"><strong>{money(product.price)}</strong>
                  <button className="button button-outline" disabled={(bag[product.id] ?? 0) >= Math.min(99, product.stock)} onClick={() => {
                    const quantity = (bag[product.id] ?? 0) + 1;
                    editBag(product.id, quantity);
                    setNotice(product.name + " added to your bag. Quantity " + quantity + ".");
                  }}>{!product.stock ? "Sold out" : (bag[product.id] ?? 0) >= Math.min(99, product.stock) ? "Limit reached" : "Add to bag"}</button>
                </div>
              </div>
            </article>)}
          </div>
        </div>
      </section>

      <section className="about-teaser wrap" id="about" aria-labelledby="about-teaser-title">
        <div><h2 id="about-teaser-title">About Brasshouse</h2><p>Explore how we bring the warmth of brass into lighting, décor, barware and tableware.</p></div>
        <Link className="button button-outline" href="/about">Read our story</Link>
      </section>
    </>}</main>
    <footer><div className="wrap footer-content"><Brand home={!about}/>
      <p>Sample catalog · Cash on delivery</p>
      {(instagram || facebook) && <nav aria-label="Social profiles">{instagram && <a href={instagram}>Instagram</a>}{facebook && <a href={facebook}>Facebook</a>}</nav>}
    </div></footer>

    <div className="sr-only" aria-live="polite">{notice}</div>
    <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <div className="dialog-header"><h2 id="dialog-title">{panel === "receipt" ? "Order placed" : panel === "checkout" ? "Checkout" : "Your bag"}</h2><button className="icon-button" disabled={pending} aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close"/></button></div>
      {panel === "bag" && <>
        {!lines.length ? <p>Your bag is empty.</p> : <ul className="bag-lines">{lines.map(({ id, quantity, product }) => <li key={id}>
          <div><strong>{product?.name || "Unavailable item"}</strong><br/>{product && money(product.price * quantity)}</div>
          <div className="quantity"><button aria-label={"Decrease " + (product?.name || "item")} onClick={() => editBag(id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label={"Increase " + (product?.name || "item")} disabled={quantity >= Math.min(product?.stock ?? 0, 99)} onClick={() => editBag(id, quantity + 1)}>+</button></div>
        </li>)}</ul>}
        {lines.length > 0 && <><p className="total"><span>Total</span><strong>{money(total)}</strong></p>{!canCheckout && <p>Adjust unavailable quantities to continue.</p>}<button className="button button-solid full" disabled={!canCheckout} onClick={() => { setError(""); setPanel("checkout"); }}>Continue to checkout</button></>}
      </>}
      {panel === "checkout" && <form onSubmit={checkout} className="checkout">
        <button className="text-link back" type="button" disabled={pending} onClick={() => setPanel("bag")}>Back to bag</button>
        <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={90}/></label>
        <label>Mobile number<input name="phone" type="tel" autoComplete="tel" required maxLength={18}/></label>
        <label>Street address<textarea name="address" autoComplete="street-address" required minLength={5} maxLength={250}/></label>
        <div className="checkout-row"><label>City<input name="city" autoComplete="address-level2" required maxLength={80}/></label><label>State<input name="state" autoComplete="address-level1" required maxLength={80}/></label><label>PIN code<input name="pin" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" required maxLength={6}/></label></div>
        <div className="payment"><Icon name="box"/><div><strong>Cash on delivery</strong><br/>Pay when your order arrives.</div></div>
        <p className="total"><span>Due on delivery</span><strong>{money(total)}</strong></p>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="button button-solid full" disabled={pending || !canCheckout}>{pending ? "Placing your order…" : "Place order"}</button>
      </form>}
      {panel === "receipt" && receipt && <div className="receipt"><p>Your order reference is <strong>{receipt.id}</strong>.</p><p>Have <strong>{money(receipt.total)}</strong> ready when your order arrives.</p><button className="button button-solid full" onClick={() => dialog.current?.close()}>Continue shopping</button></div>}
    </dialog>
  </>;
}
