"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { api, getCardImageUrl, json, money, productImage, type CatalogCategory, type Customer, type DeliveryLocation, type OrderReceipt, type Product, type ProductVariant } from "./api";
import DeliveryLocationPicker from "./delivery-location";
import { prepareAddressAutofill } from "./address-autofill";
import { catalogSorts, sortProducts, type CatalogSort } from "./catalog-sort";
import { homepageProducts } from "./homepage-products";
import { similarProducts } from "./similar-products";
import ProductGallery from "./product-gallery";
import ProductExcerpt from "./product-excerpt";
import { trackAddToCart, trackPurchase } from "./meta-pixel";
import { sendStoreEvent } from "./store-analytics";
import { ShoppingInfo } from "./shopping-info";

type Bag = Record<string, number>;
type BagNotice = { product: string; quantity: number; inBag: boolean };
const bagKey = "pitalhouse-bag";
const homeProductLimit = 5;
const lineKey = (productId: string, option?: ProductVariant) => option ? productId + ":" + option.id : productId;
const variantLabel = ({ size, design }: ProductVariant) => [size && "Size: " + size, design && "Design: " + design].filter(Boolean).join(" · ");
const featuredCollections = [
  { name: "Barware", description: "For the home bar", image: "collection-barware" },
  { name: "Clock", description: "For walls with character", image: "collection-clock" },
  { name: "Plant", description: "For a greener corner", image: "collection-plant" },
  { name: "Tea Materials", description: "For the daily brew", image: "collection-tea" },
];

function Brand({ home }: { home: boolean }) {
  return <Link className="brand" href={home ? "#" : "/"} aria-label="Brasshouse home">
    <img src="/images/brasshouse-logo.webp" alt="" width={640} height={285}/>
  </Link>;
}

function Icon({ name }: { name: "bag" | "box" | "close" | "menu" }) {
  const art = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 1 1 6 0v3"/></>,
    box: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10M7.5 5l9 4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  };
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">{art[name]}</svg>;
}

export default function Shop({ about, productId, catalogCategory, homeHero, instagram, facebook }: {
  about?: ReactNode; productId?: string; catalogCategory?: string; homeHero?: ReactNode; instagram?: string; facebook?: string;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [catalog, setCatalog] = useState<CatalogCategory[]>([]);
  const [category, setCategory] = useState(catalogCategory ?? "");
  const [subcategory, setSubcategory] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<CatalogSort>("featured");
  const [location, setLocation] = useState<DeliveryLocation>();
  const [bag, setBag] = useState<Bag>({});
  const [variantId, setVariantId] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [panel, setPanel] = useState<"bag" | "checkout" | "receipt">("bag");
  const [receipt, setReceipt] = useState<OrderReceipt>();
  const [notice, setNotice] = useState<BagNotice>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const latestCatalogRequest = useRef(0);
  const requestKey = useRef("");
  const submitted = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const checkoutForm = useRef<HTMLFormElement>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [menuOpen]);

  const loadProducts = useCallback(async (inBackground = false) => {
    const request = ++latestCatalogRequest.current;
    if (!inBackground) setLoad("loading");
    try {
      const catalog = await api<Product[]>("products");
      if (request === latestCatalogRequest.current) {
        setProducts(catalog);
        setLoad("ready");
      }
    } catch {
      if (request === latestCatalogRequest.current) {
        setLoad((previous) => inBackground && previous === "ready" ? "ready" : "error");
      }
    }
  }, []);
  const refresh = useCallback(() => {
    void api<CatalogCategory[]>("categories").then(setCatalog).catch(() => {});
    return loadProducts();
  }, [loadProducts]);
  useEffect(() => {
    void refresh();
    try {
      const data: unknown = JSON.parse(localStorage.getItem(bagKey) || "{}");
      if (data && typeof data === "object" && !Array.isArray(data)) {
        setBag(Object.fromEntries(Object.entries(data).filter(([id, qty]) =>
          /^[\w-]+(?::[a-f0-9-]{36})?$/i.test(id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= 99)));
      }
    } catch {
      // Shopping stays available when browser storage is blocked.
    }
    setHydrated(true);
  }, [refresh]);
  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(bagKey, JSON.stringify(bag)); } catch {}
    }
  }, [bag, hydrated]);
  useEffect(() => {
    if (about || productId !== undefined || catalogCategory !== undefined) return;
    const updateProducts = () => { void loadProducts(true); };
    window.addEventListener("focus", updateProducts);
    return () => window.removeEventListener("focus", updateProducts);
  }, [about, productId, catalogCategory, loadProducts]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(undefined), 4500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const isCatalog = catalogCategory !== undefined;
  const isHome = !about && productId === undefined && !isCatalog;
  const bestsellers = products.filter((product) => product.bestseller === true);
  const featuredProducts = isHome ? homepageProducts(products, homeProductLimit) : [];
  const hasFullProductRow = featuredProducts.length === homeProductLimit;
  const selectedProduct = products.find(({ id }) => id === productId);
  const recommendations = selectedProduct ? similarProducts(selectedProduct, products) : [];
  const viewedProduct = useRef<string | undefined>(undefined);
  const viewedId = selectedProduct?.id;
  useEffect(() => {
    if (viewedId && viewedProduct.current !== viewedId) sendStoreEvent({ kind: "product", productId: viewedId });
    viewedProduct.current = viewedId;
  }, [viewedId]);
  const selectedVariant = selectedProduct?.variants?.find(({ id }) => id === variantId);
  const lines = Object.entries(bag).map(([id, quantity]) => {
    const [productId, optionId] = id.split(":");
    const product = products.find((item) => item.id === productId);
    const option = product?.variants?.find((variant) => variant.id === optionId);
    const selection = optionId || product?.variants?.length ? option : product;
    return { id, productId, variantId: optionId, product, option, selection, quantity };
  });
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + (line.selection?.price ?? 0) * line.quantity, 0);
  const canCheckout = lines.length > 0 && lines.length <= 30 && load === "ready" && lines.every((line) => (line.selection?.stock ?? 0) >= line.quantity);
  const categoryNames = [...new Set([...featuredCollections.map(({ name }) => name), ...catalog.map(({ name }) => name), ...products.map((product) => product.category)])];
  const subcategories = catalog.find(({ name }) => name === category)?.subcategories ?? [];
  const search = query.trim().toLowerCase();
  const shown = sortProducts(products.filter((product) =>
    (!category || product.category === category) &&
    (!subcategory || product.subcategory === subcategory) &&
    (!search || [product.name, product.shortDescription, product.description, product.category, product.subcategory,
      ...(product.variants ?? []).map(variantLabel)].some((text) => text?.toLowerCase().includes(search))),
  ), sort);

  function editBag(id: string, quantity: number) {
    requestKey.current = "";
    setBag((previous) => {
      const next = { ...previous };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }
  function addToBag(product: Product, option?: ProductVariant, inBag = false) {
    if (product.variants?.length && !option) return;
    const id = lineKey(product.id, option);
    const quantity = (bag[id] ?? 0) + 1;
    if (quantity > Math.min(99, (option ?? product).stock)) return;
    editBag(id, quantity);
    sendStoreEvent({ kind: "cart", productId: product.id });
    trackAddToCart(product.id, (option ?? product).price);
    setNotice({ product: option ? product.name + " · " + variantLabel(option) : product.name, quantity, inBag });
  }
  function openBag() {
    setNotice(undefined);
    setError("");
    setPanel("bag");
    dialog.current?.showModal();
  }
  function chooseCategory(value: string) {
    setCategory(value);
    setSubcategory("");
  }
  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current || !canCheckout) return;
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "");
    const customer: Customer = {
      name: value("name"), phone: value("phone"), address: value("address"),
      city: value("city"), state: value("state"), pin: value("pin"), location,
    };
    requestKey.current ||= crypto.randomUUID();
    submitted.current = true;
    setPending(true);
    setError("");
    try {
      const response = await api<OrderReceipt>("orders", json("POST", {
        customer, requestKey: requestKey.current, expectedTotal: total,
        items: lines.map(({ productId, variantId: optionId, quantity }) => ({ productId, variantId: optionId, quantity })),
      }));
      trackPurchase(response.id, response.total, lines.map(({ productId, quantity }) => ({ id: productId, quantity })));
      setReceipt(response);
      setBag({});
      setLocation(undefined);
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

  function purchase(product: Product, detail = false) {
    const variants = product.variants ?? [];
    if (variants.length && !detail) return <div className="product-action">
      <strong>From {money(product.price)}</strong>
      <Link className="button button-solid" href={"/product/" + encodeURIComponent(product.id)}>Choose options</Link>
    </div>;
    const option = detail ? selectedVariant : undefined;
    const selection = option ?? product;
    const needsOption = variants.length > 0 && !option;
    const limitReached = (bag[lineKey(product.id, option)] ?? 0) >= Math.min(99, selection.stock);
    return <>
      {variants.length > 0 && <fieldset className="product-options">
        <legend>Size or design</legend>
        <div className="product-variant-list">
          {variants.map((variant) => {
            const photo = variant.image ? productImage(variant.image) : "";
            return <label className="product-variant-choice" key={variant.id}>
              <input type="radio" name="product-variant" value={variant.id} checked={option?.id === variant.id}
                disabled={!variant.stock} onChange={() => setVariantId(variant.id)}/>
              <span className="product-variant-box">
                {photo && <img src={getCardImageUrl(photo)} alt="" width={40} height={40} loading="lazy"/>}
                <span className="product-variant-label">
                  <strong>{variant.design || variant.size}</strong>
                  {variant.design && variant.size && <small>{variant.size}</small>}
                  {!variant.stock && <small>Sold out</small>}
                </span>
              </span>
            </label>;
          })}
        </div>
      </fieldset>}
      <div className="product-action">
        {selection.originalPrice != null && selection.originalPrice > selection.price ?
          <div className="product-prices">
            {detail ? <>
              <span className="product-original-price">Was <s>{money(selection.originalPrice)}</s></span>
              <strong>Now {money(selection.price)}</strong>
            </> : <>
              <strong>{money(selection.price)}</strong>
              <span className="product-original-price"><s>{money(selection.originalPrice)}</s></span>
            </>}
          </div> : <strong>{needsOption ? "From " : ""}{money(selection.price)}</strong>}
        <button className="button button-solid" disabled={needsOption || limitReached}
          onClick={() => addToBag(product, option)}>
          {needsOption ? "Choose an option" : !selection.stock ? "Sold out" : limitReached ? "Limit reached" : "Add to bag"}
        </button>
      </div>
    </>;
  }

  function productGrid(items: Product[], scrollLabelId?: string, trailingLink?: ReactNode) {
    const scrollable = scrollLabelId && (items.length > 1 || trailingLink);
    return <div className={scrollLabelId ? "products product-strip" : "products"}
      role={scrollable ? "region" : undefined}
      aria-labelledby={scrollable ? scrollLabelId : undefined}
      tabIndex={scrollable ? 0 : undefined}>
      {items.map((product) => {
        const href = "/product/" + encodeURIComponent(product.id);
        return <article className="product" key={product.id}>
          <ProductGallery product={product} previewHref={href}/>
          <div className="product-content">
            {!scrollLabelId && <p className="product-category">{[product.category, product.subcategory].filter(Boolean).join(" / ")}</p>}
            <h3><Link href={href}>{product.name}</Link></h3>
            {!scrollLabelId && <>
              <ProductExcerpt description={product.description} shortDescription={product.shortDescription} name={product.name} href={href}/>
              {product.size && !product.variants?.length && <p className="product-size"><strong>Size</strong> {product.size}</p>}
            </>}
            {purchase(product)}
          </div>
        </article>;
      })}
      {trailingLink}
    </div>;
  }

  const catalogStatus = load === "loading" ? <p role="status">Loading the collection…</p> :
    load === "error" ? <p role="alert">The collection is temporarily unavailable. <button className="text-link" onClick={refresh}>Try again</button></p> : null;

  const confirmation = notice && <div className="bag-notice">
    <Icon name="bag"/>
    <div><strong>Added to your bag</strong><p>{notice.product} · Qty {notice.quantity}</p></div>
  </div>;

  return <>
    <div className="announcement"><Icon name="box"/> Cash on delivery available</div>
    <header ref={header} className="header wrap" onKeyDown={(event) => {
      if (event.key !== "Escape" || !menuOpen) return;
      setMenuOpen(false);
      menuButton.current?.focus();
    }}>
      <button ref={menuButton} type="button" className="menu-button" aria-controls="main-navigation"
        aria-expanded={menuOpen} aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMenuOpen((previous) => !previous)}><Icon name={menuOpen ? "close" : "menu"}/></button>
      <Brand home={isHome}/>
      <nav id="main-navigation" aria-label="Main navigation" data-open={menuOpen}
        onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setMenuOpen(false); }}>
        <Link href="/products" aria-current={isCatalog ? "page" : undefined}>Products</Link>
        <Link href={isHome ? "#bestsellers" : "/#bestsellers"}>Bestsellers</Link>
        <Link href={isHome ? "#collections" : "/#collections"}>Collections</Link>
        <Link href="/about" aria-current={about ? "page" : undefined}>About</Link>
        <a href="#contact">Contact</a>
      </nav>
      <button className="bag-button" onClick={() => { setMenuOpen(false); openBag(); }}><Icon name="bag"/> Bag <span>{count}</span></button>
    </header>
    <main>{productId !== undefined && <section className="wrap product-detail">
      <Link className="text-link" href="/products">Back to products</Link>
      {load === "loading" && <p role="status">Loading product…</p>}
      {load === "error" && <p role="alert">The product is temporarily unavailable. <button className="text-link" onClick={refresh}>Try again</button></p>}
      {load === "ready" && !selectedProduct && <h1>Product unavailable</h1>}
      {selectedProduct && <article className="product-detail-layout">
        <ProductGallery key={selectedProduct.id + ":" + (selectedVariant?.id ?? "")} product={selectedProduct}
          variantPhoto={selectedVariant?.image ? { url: selectedVariant.image, label: variantLabel(selectedVariant) } : undefined}/>
        <div className="product-detail-copy">
          <p className="product-category">{[selectedProduct.category, selectedProduct.subcategory].filter(Boolean).join(" / ")}</p>
          <h1>{selectedProduct.name}</h1>
          {purchase(selectedProduct, true)}
          <ShoppingInfo/>
          <p className="description">{selectedProduct.description}</p>
          {selectedProduct.size && !selectedProduct.variants?.length && <p className="product-size"><strong>Size</strong> {selectedProduct.size}</p>}
        </div>
      </article>}
    </section>}
    {recommendations.length > 0 && <section className="wrap similar-products" aria-labelledby="similar-products-title">
      <div className="section-head">
        <h2 id="similar-products-title">Similar products</h2>
      </div>
      {productGrid(recommendations, "similar-products-title")}
    </section>}
    {about}
    {isHome && <>
      {homeHero}

      <section className="shop" id="bestsellers" aria-labelledby="bestsellers-title">
        <div className="wrap" id="shop">
          <div className="section-head">
            <h2 id="bestsellers-title">Bestsellers</h2>
            <Link className="text-link" href="/products">View all products</Link>
          </div>
          {catalogStatus}
          {load === "ready" && !bestsellers.length && <p className="catalog-result">No bestsellers featured yet.</p>}
          {productGrid(bestsellers, "bestsellers-title")}
        </div>
      </section>

      <section className="wrap collections" id="collections" aria-labelledby="collections-title">
        <div className="section-head"><div><p className="eyebrow">THE BRASSHOUSE COLLECTIONS</p><h2 id="collections-title">Find your kind of brass.</h2></div><Link className="text-link" href="/products">Shop all pieces</Link></div>
        <div className="collection-grid">
          {featuredCollections.map(({ name, description, image }) => <Link href={{ pathname: "/products", query: { category: name } }} key={name} className="collection-card">
            <img src={"/images/" + image + ".webp"} alt="" loading="lazy"/>
            <span><strong>{name}</strong><small>{description}</small></span>
          </Link>)}
        </div>
      </section>

      <section className="wrap home-products" aria-labelledby="home-products-title">
        <div className="section-head">
          <h2 id="home-products-title">Products</h2>
          {!hasFullProductRow && <Link className="text-link" href="/products">Explore all products</Link>}
        </div>
        {catalogStatus}
        {load === "ready" && !featuredProducts.length && <p className="catalog-result">No products are currently available.</p>}
        {productGrid(featuredProducts, "home-products-title", hasFullProductRow && <Link className="product-strip-more" href="/products">
          <span aria-hidden="true">→</span>
          View all products
        </Link>)}
      </section>

      <section className="about-teaser wrap" id="about" aria-labelledby="about-teaser-title">
        <div><h2 id="about-teaser-title">About Brasshouse</h2><p>Explore how we bring the warmth of brass into lighting, décor, barware and tableware.</p></div>
        <Link className="button button-outline" href="/about">Read our story</Link>
      </section>
    </>}
    {isCatalog &&
      <section className="shop" id="shop" aria-labelledby="shop-title">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">THE SHOP</p><h1 id="shop-title">{subcategory || category || "All products"}</h1></div></div>
          <div className="catalog-filters">
              <label className="filter">Search <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products"/></label>
              <label className="filter">Category <select value={category} onChange={(event) => chooseCategory(event.target.value)}><option value="">All categories</option>{categoryNames.map((item) => <option key={item}>{item}</option>)}</select></label>
              {subcategories.length > 0 && <label className="filter">Subcategory <select value={subcategory} onChange={(event) => setSubcategory(event.target.value)}>
                <option value="">All subcategories</option>{subcategories.map((item) => <option key={item}>{item}</option>)}
              </select></label>}
              <label className="filter">Sort by <select value={sort} onChange={(event) => setSort(event.target.value as CatalogSort)}>
                {Object.entries(catalogSorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
          </div>
          {catalogStatus}
          {load === "ready" && <p className="catalog-result" role="status">{shown.length ? shown.length + (shown.length === 1 ? " product" : " products") : "No products match your search or filters."}</p>}
          {productGrid(shown)}
        </div>
      </section>}
    </main>
    <footer>
      <section className="wrap footer-contact" id="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact Brasshouse</h2>
        <address className="contact-links">
          <div><span>Email</span><a href="mailto:jharavi0605@gmail.com">jharavi0605@gmail.com</a></div>
          <div><span>Phone</span><a href="tel:+919311891503">+91 93118 91503</a></div>
        </address>
      </section>
      <div className="wrap footer-content"><Brand home={isHome}/>
        <p>Sample catalog · Cash on delivery</p>
        {(instagram || facebook) && <nav aria-label="Social profiles">{instagram && <a href={instagram}>Instagram</a>}{facebook && <a href={facebook}>Facebook</a>}</nav>}
      </div>
    </footer>

    <div className="bag-toast" role="status" aria-atomic="true">{notice && !notice.inBag && confirmation}</div>
    <dialog ref={dialog} aria-labelledby="dialog-title" onClose={() => { setNotice(undefined); setLocation(undefined); setPanel("bag"); }} onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <div className="dialog-header"><h2 id="dialog-title">{panel === "receipt" ? "Order placed" : panel === "checkout" ? "Checkout" : "Your bag"}</h2><button className="icon-button" disabled={pending} aria-label="Close" onClick={() => dialog.current?.close()}><Icon name="close"/></button></div>
      {panel === "bag" && <>
        <div className="bag-toast" role="status" aria-atomic="true">{notice?.inBag && confirmation}</div>
        {!lines.length ? <p>Your bag is empty.</p> : <ul className="bag-lines">{lines.map(({ id, quantity, product, option, selection }) => {
          const name = product?.name ?? "Unavailable item";
          const label = option && variantLabel(option);
          const description = label ? name + ", " + label : name;
          return <li key={id}>
            <div><strong>{name}</strong>{label && <p>{label}</p>}<p>{selection ? money(selection.price * quantity) : "This option is unavailable."}</p></div>
            <div className="quantity"><button aria-label={"Decrease " + description} onClick={() => { editBag(id, quantity - 1); setNotice(undefined); }}>−</button><span>{quantity}</span>
              <button aria-label={"Increase " + description} disabled={!selection || quantity >= Math.min(selection.stock, 99)} onClick={() => product && addToBag(product, option, true)}>+</button></div>
          </li>;
        })}</ul>}
        {lines.length > 0 && <><p className="total"><span>Total</span><strong>{money(total)}</strong></p>{!canCheckout && <p>Adjust unavailable quantities to continue.</p>}<button className="button button-solid full" disabled={!canCheckout} onClick={() => { setNotice(undefined); setError(""); setPanel("checkout"); }}>Continue to checkout</button></>}
      </>}
      {panel === "checkout" && <form ref={checkoutForm} onSubmit={checkout} className="checkout">
        <button className="text-link back" type="button" disabled={pending} onClick={() => { setLocation(undefined); setPanel("bag"); }}>Back to bag</button>
        <ShoppingInfo/>
        <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={90}/></label>
        <label>Mobile number<input name="phone" type="tel" autoComplete="tel" required maxLength={18}/></label>
        <label>Street address<textarea name="address" autoComplete="street-address" required minLength={5} maxLength={250}/></label>
        <div className="checkout-row"><label>City<input name="city" autoComplete="address-level2" required maxLength={80}/></label><label>State<input name="state" autoComplete="address-level1" required maxLength={80}/></label><label>PIN code<input name="pin" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" required maxLength={6}/></label></div>
        <DeliveryLocationPicker value={location} onChange={setLocation} prepareAutofill={() => prepareAddressAutofill(checkoutForm.current)} disabled={pending}/>
        <p className="total"><span>Due on delivery</span><strong>{money(total)}</strong></p>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="button button-solid full" disabled={pending || !canCheckout}>{pending ? "Placing your order…" : "Place order"}</button>
      </form>}
      {panel === "receipt" && receipt && <div className="receipt"><p>Your order reference is <strong>{receipt.id}</strong>.</p><p>Have <strong>{money(receipt.total)}</strong> ready when your order arrives.</p><button className="button button-solid full" onClick={() => dialog.current?.close()}>Continue shopping</button></div>}
    </dialog>
  </>;
}
