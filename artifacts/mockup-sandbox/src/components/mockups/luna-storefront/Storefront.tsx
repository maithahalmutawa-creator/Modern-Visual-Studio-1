import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowDown, ArrowRight, Check, Heart, Menu, Minus, Plus,
  Search, ShoppingBag, Sparkles, X, Copy, Play, Instagram, Mail, Trash2,
} from "lucide-react";
import "./_group.css";

type Product = { id: number; name: string; category: string; price: number; image: string; description: string; note: string };
type CartItem = { id: number; quantity: number };
const products: Product[] = [
  { id: 1, name: "The North Star Signet", category: "Rings", price: 24.5, image: "luna-ring.png", description: "A small garnet set in a softly sculpted gold signet. For the one who always finds her way.", note: "Gold vermeil · Garnet" },
  { id: 2, name: "Moonlit Keepsake", category: "Necklaces", price: 29.0, image: "luna-necklace.png", description: "A delicate crescent and pearl to keep close, wherever your story takes you.", note: "18k gold plated · Freshwater pearl" },
  { id: 3, name: "A Little Orbit Hoops", category: "Earrings", price: 18.75, image: "luna-earrings.png", description: "Light-catching huggies made for everyday rituals and nights worth remembering.", note: "Recycled sterling silver · Gold finish" },
  { id: 4, name: "The Every Chapter Chain", category: "Bracelets", price: 22.0, image: "luna-bracelet.png", description: "A fine chain with a tiny heart charm; made to collect your most-loved moments.", note: "Gold vermeil · Adjustable" },
  { id: 5, name: "Initial, Always", category: "Charms", price: 12.5, image: "luna-necklace.png", description: "A personal little charm, chosen for you or someone who feels like home.", note: "Personalizable · Gold plated" },
  { id: 6, name: "Golden Hour Signet", category: "Rings", price: 26.0, image: "luna-ring.png", description: "A sculptural, everyday ring with a sun-warmed glow and a story all its own.", note: "Gold vermeil · Adjustable" },
  { id: 7, name: "Soft-spoken Pearl Drops", category: "Earrings", price: 21.5, image: "luna-earrings.png", description: "A little polish, a little play. Petite pearl drops that move with you.", note: "Freshwater pearl · Gold plated" },
  { id: 8, name: "The Sunday Bracelet", category: "Bracelets", price: 19.0, image: "luna-bracelet.png", description: "A gentle reminder to make room for the moments that feel like yours.", note: "Gold plated · Adjustable clasp" },
];
const categories = ["All pieces", "Rings", "Necklaces", "Bracelets", "Earrings", "Charms"];
const FLOW_PROMPT = `Create a 15-second vertical luxury jewelry campaign for LUNA Jewelry, a contemporary affordable-luxury brand for young women. Visual language: warm ivory, champagne gold, soft natural light, tactile close-ups, refined editorial camera movement, intimate and self-assured. No text baked into imagery; reserve elegant clean negative space for titles. Timeline: 0–3 seconds: open on a quiet, striking close-up and display the hook “Your jewelry should be as unique as you.” 3–6 seconds: macro close-up of gold jewelry catching warm light, delicate movement and rich realistic detail. 6–9 seconds: celebrate individuality through a young woman choosing and wearing pieces that feel personal, natural, expressive and authentic. 9–12 seconds: transition to a clean ivory end card with the LUNA crescent moon mark and the exact slogan “Wear Your Story.” 12–15 seconds: finish with “Discover Your Story. Shop LUNA.” and a graceful final shimmer. Tone: intimate, optimistic, modern, quietly confident. Keep pacing graceful, transitions soft, and jewelry the hero.`;

function money(value: number) { return `KD ${value.toFixed(3)}`; }
function BrandMark({ light = false }: { light?: boolean }) {
  return <span className={`inline-flex items-center gap-2 ${light ? "text-[#FAF7F2]" : "text-[#702F42]"}`} aria-label="LUNA Jewelry">
    <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-current"><span className="luna-serif text-[25px] leading-none">☾</span></span>
    <span className="font-medium tracking-[.32em]">LUNA</span>
  </span>;
}

export function Storefront() {
  const [cart, setCart] = useState<CartItem[]>(() => { try { return JSON.parse(localStorage.getItem("luna-cart") || "[]"); } catch { return []; } });
  const [favorites, setFavorites] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem("luna-favorites") || "[]"); } catch { return []; } });
  const [category, setCategory] = useState("All pieces");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [toast, setToast] = useState("");
  const [newsletter, setNewsletter] = useState("");
  const [newsletterState, setNewsletterState] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (products.find((p) => p.id === item.id)?.price || 0) * item.quantity, 0);
  const visibleProducts = useMemo(() => products.filter((p) =>
    (category === "All pieces" || p.category === category) &&
    (!favoritesOnly || favorites.includes(p.id)) &&
    `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase())
  ), [category, favoritesOnly, favorites, query]);

  useEffect(() => { localStorage.setItem("luna-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("luna-favorites", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!selected) return;
    dialogRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);
  useEffect(() => () => { if (videoRef.current) URL.revokeObjectURL(videoRef.current); }, []);

  function addToCart(product: Product) {
    setCart((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { id: product.id, quantity: 1 }]);
    setToast(`${product.name} added to your bag`);
  }
  function updateQuantity(id: number, delta: number) {
    setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  }
  function toggleFavorite(id: number) {
    const isFavorite = favorites.includes(id);
    setFavorites((current) => isFavorite ? current.filter((item) => item !== id) : [...current, id]);
    setToast(isFavorite ? "Removed from your saved pieces" : "Saved to your favorites");
  }
  function openFavorites() {
    setFavoritesOnly((value) => !value);
    setCategory("All pieces");
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    setToast(favoritesOnly ? "Showing all pieces" : "Your saved pieces");
  }
  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newsletter.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletter)) { setNewsletterState("Please enter a valid email address."); return; }
    setNewsletterState("You're on the list. A little LUNA is on its way.");
    setNewsletter("");
  }
  function handleVideo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) { setToast("Choose a video file to preview"); return; }
    if (videoRef.current) URL.revokeObjectURL(videoRef.current);
    videoRef.current = URL.createObjectURL(file);
    setVideoUrl(videoRef.current);
  }
  async function copyPrompt() {
    try { await navigator.clipboard.writeText(FLOW_PROMPT); setCopied(true); window.setTimeout(() => setCopied(false), 2200); }
    catch { setToast("Copy isn’t available in this browser"); }
  }
  function navTo(id: string) { setMobileOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }
  function dialogKeyDown(event: KeyboardEvent<HTMLDivElement>) { if (event.key === "Escape") setSelected(null); }

  return <div className="luna-storefront min-h-screen overflow-hidden">
    <div className="bg-[#702F42] px-4 py-2 text-center text-[10px] tracking-[.18em] text-[#FAF7F2] sm:text-[11px]">A LITTLE LUNA, DELIVERED WITH LOVE · COMPLIMENTARY SHIPPING OVER KD 35</div>
    <header className="sticky top-0 z-40 border-b border-[#e9e0d7] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-5 md:px-10">
        <button className="md:hidden" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        <button onClick={() => navTo("home")} className="md:mr-10"><BrandMark /></button>
        <nav className="hidden items-center gap-8 text-[11px] tracking-[.12em] md:flex" aria-label="Main navigation">
          <button onClick={() => navTo("home")} className="hover:text-[#702F42]">Home</button><button onClick={() => navTo("shop")} className="hover:text-[#702F42]">Shop</button><button onClick={() => navTo("collections")} className="hover:text-[#702F42]">Collections</button><button onClick={() => navTo("about")} className="hover:text-[#702F42]">About Us</button>
        </nav>
        <div className="flex items-center gap-4 sm:gap-5">
          <button className="p-1" aria-label={searchOpen ? "Close search" : "Open search"} onClick={() => { setSearchOpen(!searchOpen); setTimeout(() => document.getElementById("luna-search")?.focus(), 60); }}><Search size={19} strokeWidth={1.4}/></button>
          <button className="relative p-1" aria-label={`Favorites, ${favorites.length} saved`} onClick={openFavorites}><Heart size={19} strokeWidth={1.4} fill={favorites.length ? "#702F42" : "none"}/>{favorites.length > 0 && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#C9A66B]"/>}</button>
          <button className="relative p-1" aria-label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}><ShoppingBag size={19} strokeWidth={1.4}/><span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#702F42] px-1 text-[9px] text-white">{cartCount}</span></button>
        </div>
      </div>
      {searchOpen && <div className="border-t border-[#e9e0d7] px-5 py-3 md:px-10"><div className="mx-auto flex max-w-5xl items-center gap-3"><Search size={17} className="text-[#887b77]"/><input id="luna-search" value={query} onChange={(e) => { setQuery(e.target.value); navTo("shop"); }} placeholder="Search pieces, moments, moods…" className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-[#a19490]" /><button aria-label="Close search" onClick={() => { setSearchOpen(false); setQuery(""); }}><X size={18}/></button></div></div>}
      {mobileOpen && <div className="border-t border-[#e9e0d7] bg-[#FAF7F2] px-6 py-5 md:hidden"><nav className="flex flex-col gap-4 text-[12px] tracking-[.16em]"><button onClick={() => navTo("home")}>Home</button><button onClick={() => navTo("shop")}>Shop</button><button onClick={() => navTo("collections")}>Collections</button><button onClick={() => navTo("about")}>About Us</button></nav></div>}
    </header>

    <main>
      <section id="home" className="relative mx-auto grid min-h-[600px] max-w-[1440px] items-center gap-8 px-5 pb-12 pt-12 md:min-h-[660px] md:grid-cols-[.88fr_1.12fr] md:px-10 md:py-16">
        <div className="luna-reveal order-2 max-w-[540px] pb-8 md:order-1 md:pl-[7%] md:pb-0">
          <p className="mb-5 text-[10px] uppercase tracking-[.28em] text-[#9a784a]">Everyday pieces, unmistakably yours</p>
          <h1 className="luna-serif max-w-[500px] text-[46px] leading-[1.08] text-[#702F42] sm:text-[60px] lg:text-[72px]">Jewelry That Tells Your Story.</h1>
          <p className="mt-6 max-w-[390px] text-[13px] leading-7 text-[#776c68]">Little reminders of who you are, who you love, and everything still becoming. Find a piece that feels like you.</p>
          <button onClick={() => navTo("shop")} className="mt-8 inline-flex items-center gap-4 border-b border-[#702F42] pb-2 text-[11px] uppercase tracking-[.2em] text-[#702F42] transition-colors hover:text-[#9a784a]">Shop now <ArrowRight size={15}/></button>
          <div className="mt-16 hidden items-center gap-3 text-[9px] uppercase tracking-[.18em] text-[#9a8d88] md:flex"><span className="h-px w-10 bg-[#C9A66B]"/>Made to mean something</div>
        </div>
        <div className="luna-reveal-delay luna-photo order-1 relative h-[360px] overflow-hidden bg-[#eee5db] sm:h-[480px] md:order-2 md:h-[560px]">
          <img src="/__mockup/images/luna-editorial.png" alt="LUNA layered gold necklace and earrings editorial portrait" className="h-full w-full object-cover object-center"/>
          <div className="absolute bottom-5 left-5 bg-[#FAF7F2]/90 px-4 py-3 text-[9px] uppercase tracking-[.18em] text-[#702F42] sm:bottom-8 sm:left-8">Find your kind of forever <span className="ml-2 text-[#C9A66B]">—</span></div>
        </div>
      </section>

      <section id="collections" className="border-y border-[#e8dfd6] bg-[#f3eee8]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-7 px-5 py-8 sm:flex-row sm:items-center md:px-10">
          <div><p className="text-[9px] uppercase tracking-[.25em] text-[#9a784a]">Find your feeling</p><h2 className="luna-serif mt-1 text-2xl text-[#702F42]">A collection for every you.</h2></div>
          <div className="flex w-full gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:justify-end">{categories.map((item) => <button key={item} onClick={() => { setCategory(item); setFavoritesOnly(false); navTo("shop"); }} className={`shrink-0 border px-4 py-2 text-[10px] tracking-[.08em] transition ${category === item && !favoritesOnly ? "border-[#702F42] bg-[#702F42] text-[#FAF7F2]" : "border-[#d9cbc0] text-[#635452] hover:border-[#702F42]"}`}>{item}</button>)}</div>
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="mb-2 text-[9px] uppercase tracking-[.24em] text-[#9a784a]">{favoritesOnly ? "A little collection, just for you" : "The LUNA edit"}</p><h2 className="luna-serif text-[34px] text-[#702F42]">{favoritesOnly ? "Your saved pieces" : "Meet your next keepsake."}</h2></div>
          <button onClick={() => { setFavoritesOnly(false); setCategory("All pieces"); setQuery(""); }} className="flex items-center gap-2 text-[10px] tracking-[.1em] text-[#702F42] hover:underline">{favoritesOnly ? "View all pieces" : `${visibleProducts.length} pieces`} <ArrowRight size={14}/></button>
        </div>
        {visibleProducts.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-y-12">
          {visibleProducts.map((product, index) => <article key={product.id} className="group luna-reveal" style={{ animationDelay: `${index * 55}ms` }}>
            <div className="luna-photo relative aspect-[.79] cursor-pointer overflow-hidden bg-[#eee7df]" onClick={() => setSelected(product)} role="button" tabIndex={0} aria-label={`View ${product.name}`} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(product); } }}>
              <img src={`/__mockup/images/${product.image}`} alt={product.name} className="h-full w-full object-cover"/>
              <button onClick={(event) => { event.stopPropagation(); toggleFavorite(product.id); }} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/90 transition hover:bg-white" aria-label={`${favorites.includes(product.id) ? "Remove from" : "Add to"} favorites: ${product.name}`}><Heart size={17} strokeWidth={1.4} fill={favorites.includes(product.id) ? "#702F42" : "none"} color={favorites.includes(product.id) ? "#702F42" : "#4f4541"}/></button>
              <button onClick={(event) => { event.stopPropagation(); addToCart(product); }} className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 bg-[#FAF7F2]/95 py-3 text-[9px] uppercase tracking-[.17em] text-[#702F42] opacity-100 transition hover:bg-[#702F42] hover:text-[#FAF7F2] sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"><ShoppingBag size={14}/> Add to bag</button>
            </div>
            <div className="flex items-start justify-between gap-2 pt-3"><div><button onClick={() => setSelected(product)} className="text-left text-[11px] font-medium leading-5 text-[#392d2d] hover:text-[#702F42] sm:text-[12px]">{product.name}</button><p className="mt-1 text-[9px] uppercase tracking-[.12em] text-[#9a8d88]">{product.category}</p></div><span className="whitespace-nowrap pt-0.5 text-[10px] text-[#702F42]">{money(product.price)}</span></div>
          </article>)}
        </div> : <div className="border border-dashed border-[#d9cbc0] px-6 py-16 text-center"><Sparkles className="mx-auto text-[#C9A66B]" size={22}/><p className="luna-serif mt-4 text-2xl text-[#702F42]">{favoritesOnly ? "Your story is still unfolding." : "No pieces found just yet."}</p><p className="mt-2 text-xs text-[#887b77]">{favoritesOnly ? "Tap a heart on anything that feels like you." : "Try another name or explore all pieces."}</p><button onClick={() => { setFavoritesOnly(false); setCategory("All pieces"); setQuery(""); }} className="mt-5 text-[10px] uppercase tracking-[.16em] text-[#702F42] underline">Explore the collection</button></div>}
      </section>

      <section className="relative bg-[#702F42] text-[#FAF7F2]">
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-[1.04fr_.96fr]">
          <div className="flex min-h-[390px] flex-col justify-center px-7 py-14 md:px-[13%] md:py-20">
            <p className="text-[9px] uppercase tracking-[.28em] text-[#dfc796]">A note from LUNA</p><h2 className="luna-serif mt-5 max-w-[440px] text-[38px] leading-[1.16] sm:text-[49px]">Wear the things that feel like <i>you.</i></h2>
            <p className="mt-6 max-w-[420px] text-[12px] leading-7 text-[#eadde0]">LUNA began with a simple thought: the best jewelry isn’t saved for someday. It’s the little gold hoop you wear on a big day, the charm that carries a memory, the ring that becomes part of your hand.</p>
            <p className="mt-4 max-w-[420px] text-[12px] leading-7 text-[#eadde0]">We make considered, affordable pieces for all the chapters you’re writing — and the person you’re becoming in each one.</p>
            <button onClick={() => navTo("about")} className="mt-8 inline-flex w-fit items-center gap-3 border-b border-[#d7c18f] pb-2 text-[10px] uppercase tracking-[.19em] text-[#f4e6c8]">Our little story <ArrowRight size={14}/></button>
          </div>
          <div className="relative min-h-[330px] overflow-hidden md:min-h-[540px]"><img src="/__mockup/images/luna-bracelet.png" alt="A delicate gold charm bracelet worn close to the heart" className="absolute inset-0 h-full w-full object-cover"/><div className="absolute inset-0 bg-[#702F42]/10"/><div className="absolute bottom-6 right-6 max-w-[220px] border-l border-[#FAF7F2]/60 pl-4 text-[10px] leading-5 text-white">For every version of you<br/><span className="text-[#ead6a7]">— and all the ones still to come</span></div></div>
        </div>
      </section>

      <section id="campaign" className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-[9px] uppercase tracking-[.25em] text-[#9a784a]">The LUNA film · 00:15</p><h2 className="luna-serif mt-2 text-[34px] leading-tight text-[#702F42] sm:text-[42px]">Your story, in fifteen seconds.</h2></div><p className="max-w-[360px] text-[11px] leading-6 text-[#887b77]">A tiny campaign brief for a big feeling. Build the film here, then bring your own cut to preview.</p></div>
        <div className="grid overflow-hidden border border-[#e5d9cf] md:grid-cols-[1.08fr_.92fr]">
          <div className="flex flex-col justify-between bg-[#f0e9e1] p-6 sm:p-9">
            <div><div className="flex items-center justify-between"><span className="text-[9px] uppercase tracking-[.2em] text-[#9a784a]">Story beats</span><span className="text-[9px] text-[#8a7b75]">15 sec · vertical</span></div>
              <ol className="mt-6 space-y-5">
                {[["00–03", "Your jewelry should be as unique as you.", "A quiet hook, close and personal."], ["03–06", "Close-up gold jewelry.", "Macro details catch a warm gleam."], ["06–09", "Individuality.", "A moment that feels unmistakably hers."], ["09–12", "LUNA logo and slogan.", "Crescent moon mark · “Wear Your Story.”"], ["12–15", "Discover Your Story. Shop LUNA.", "A final invitation to make it yours."]].map(([time, title, desc], i) => <li key={time} className="flex gap-4"><span className="w-12 shrink-0 pt-1 font-mono text-[10px] text-[#9a784a]">{time}</span><div className="flex-1 border-b border-[#ded2c8] pb-4"><p className="text-[12px] font-medium text-[#4b3c3b]">{title}</p><p className="mt-1 text-[10px] leading-5 text-[#887b77]">{desc}</p></div><span className="luna-serif pt-1 text-[15px] text-[#c2aa8d]">0{i + 1}</span></li>)}
              </ol>
            </div>
            <button onClick={() => document.getElementById("flow-prompt")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="mt-7 flex items-center gap-2 text-[9px] uppercase tracking-[.18em] text-[#702F42]">Explore the full creative prompt <ArrowDown size={13}/></button>
          </div>
          <div className="flex min-h-[440px] flex-col bg-[#2e2425] p-5 text-[#FAF7F2] sm:p-8">
            <div className="flex items-center justify-between"><span className="text-[9px] uppercase tracking-[.22em] text-[#d6c7b1]">Your preview studio</span><span className="inline-flex items-center gap-1.5 text-[9px] text-[#bdb0a4]"><span className="h-1.5 w-1.5 rounded-full bg-[#C9A66B]"/>Local preview</span></div>
            <div className="relative mt-5 flex flex-1 items-center justify-center overflow-hidden border border-white/15 bg-[#3b3030]">
              {videoUrl ? <video src={videoUrl} controls className="h-full max-h-[390px] w-full object-contain" aria-label="Selected campaign video preview"/> : <div className="px-7 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#c9a66b]/70 text-[#e3c790]"><Play size={18} fill="currentColor"/></div><p className="luna-serif mt-5 text-xl">Bring your film to life.</p><p className="mt-2 text-[10px] leading-5 text-[#c7bbb5]">Choose a video file from your device. It stays right here — nothing is uploaded.</p><label className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#d8c59e] px-5 py-3 text-[9px] uppercase tracking-[.17em] text-[#f1dfb9] transition hover:bg-[#d8c59e] hover:text-[#362c2b]">Choose video<input type="file" accept="video/*" className="sr-only" onChange={handleVideo}/></label></div>}
            </div>
            {videoUrl && <div className="mt-3 flex items-center justify-between text-[10px] text-[#c9beb8]"><span>Preview ready · stored locally</span><button onClick={() => { if (videoRef.current) URL.revokeObjectURL(videoRef.current); videoRef.current = null; setVideoUrl(""); }} className="inline-flex items-center gap-1.5 hover:text-white"><X size={13}/> Clear clip</button></div>}
          </div>
        </div>
        <div id="flow-prompt" className="mt-5 border border-[#e5d9cf] bg-[#fbf9f6] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] uppercase tracking-[.22em] text-[#9a784a]">Google Flow · production prompt</p><p className="mt-1 text-[11px] text-[#702F42]">A ready-to-use creative direction for the 15-second LUNA film.</p></div><button onClick={copyPrompt} className="inline-flex items-center gap-2 border border-[#702F42] px-4 py-2.5 text-[9px] uppercase tracking-[.14em] text-[#702F42] hover:bg-[#702F42] hover:text-[#FAF7F2]">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? "Copied" : "Copy full prompt"}</button></div>
          <p className="mt-4 max-h-[145px] overflow-y-auto border-l-2 border-[#C9A66B] pl-4 text-[10px] leading-6 text-[#706561]">{FLOW_PROMPT}</p>
        </div>
      </section>

      <section id="about" className="border-y border-[#e7dcd1] bg-[#f1ebe4]">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 md:grid-cols-[.7fr_1.3fr] md:items-center md:px-10 md:py-20">
          <div className="flex items-center gap-5"><span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#c9a66b] text-[#702F42]"><span className="luna-serif text-[45px] leading-none">☾</span></span><div><p className="text-[9px] uppercase tracking-[.24em] text-[#9a784a]">A little more about us</p><h2 className="luna-serif mt-1 text-3xl text-[#702F42]">LUNA, by you.</h2></div></div>
          <div className="grid gap-6 sm:grid-cols-3"><div><span className="luna-serif text-2xl text-[#c19e66]">01</span><h3 className="mt-2 text-[11px] font-medium">Made for your every day</h3><p className="mt-2 text-[10px] leading-5 text-[#827671]">Thoughtful, wearable pieces that make getting dressed feel a little more like you.</p></div><div><span className="luna-serif text-2xl text-[#c19e66]">02</span><h3 className="mt-2 text-[11px] font-medium">Personal, not precious</h3><p className="mt-2 text-[10px] leading-5 text-[#827671]">Affordable keepsakes, designed to be worn, loved, layered and lived in.</p></div><div><span className="luna-serif text-2xl text-[#c19e66]">03</span><h3 className="mt-2 text-[11px] font-medium">A story still becoming</h3><p className="mt-2 text-[10px] leading-5 text-[#827671]">Because you’re never just one thing. Neither should your jewelry be.</p></div></div>
        </div>
      </section>
    </main>

    <footer className="bg-[#35282b] text-[#FAF7F2]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:grid-cols-2 md:grid-cols-[1.2fr_.8fr_.8fr_1.3fr] md:px-10 md:py-16">
        <div><BrandMark light/><p className="mt-5 max-w-[220px] text-[10px] leading-6 text-[#d0c1bb]">Little reminders of who you are.<br/>Wear Your Story.</p><a className="mt-5 inline-flex items-center gap-2 text-[10px] text-[#e6c993] hover:text-white" href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={15}/> @lunajewelry</a></div>
        <div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d9c59f]">Explore</h3><div className="mt-5 flex flex-col gap-3 text-[10px] text-[#d0c1bb]"><button onClick={() => navTo("home")} className="text-left hover:text-white">Home</button><button onClick={() => navTo("shop")} className="text-left hover:text-white">Shop all</button><button onClick={() => navTo("collections")} className="text-left hover:text-white">Collections</button><button onClick={() => navTo("about")} className="text-left hover:text-white">Our story</button></div></div>
        <div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d9c59f]">Say hello</h3><a href="mailto:hello@lunajewelry.com" className="mt-5 inline-flex items-center gap-2 text-[10px] text-[#d0c1bb] hover:text-white"><Mail size={14}/> hello@lunajewelry.com</a><p className="mt-3 text-[10px] leading-5 text-[#a99b96]">Kuwait City, Kuwait<br/>Sunday–Thursday, 9am–5pm</p></div>
        <div><h3 className="text-[9px] uppercase tracking-[.2em] text-[#d9c59f]">A note from us, now and then</h3><p className="mt-3 text-[10px] leading-5 text-[#d0c1bb]">New keepsakes, good stories, and a little something for your inbox.</p><form onSubmit={handleNewsletter} className="mt-4 flex border-b border-[#887674]"><label htmlFor="newsletter-email" className="sr-only">Email address</label><input id="newsletter-email" type="email" value={newsletter} onChange={(e) => { setNewsletter(e.target.value); setNewsletterState(""); }} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent py-3 text-[10px] text-white outline-none placeholder:text-[#a99b96]"/><button aria-label="Subscribe to newsletter" className="px-2 text-[#e6c993] hover:text-white"><ArrowRight size={17}/></button></form>{newsletterState && <p role="status" className="mt-2 text-[10px] text-[#e6c993]">{newsletterState}</p>}</div>
      </div>
      <div className="border-t border-white/10"><div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-4 text-[9px] text-[#a99b96] sm:flex-row sm:items-center sm:justify-between md:px-10"><span>© 2025 LUNA Jewelry · Wear Your Story.</span><span>Made for the moments that make you, you.</span></div></div>
    </footer>

    {cartOpen && <div className="fixed inset-0 z-[70] flex justify-end" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}><div className="absolute inset-0 bg-[#25191c]/45"/><aside className="relative flex h-full w-full max-w-[460px] flex-col bg-[#FAF7F2] shadow-2xl" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="flex items-center justify-between border-b border-[#e7dcd1] px-6 py-5"><div><p className="text-[9px] uppercase tracking-[.2em] text-[#9a784a]">Your LUNA edit</p><h2 className="luna-serif mt-1 text-2xl text-[#702F42]">Shopping bag <span className="font-sans text-sm">({cartCount})</span></h2></div><button aria-label="Close shopping bag" onClick={() => setCartOpen(false)}><X size={21}/></button></div>
      {cart.length ? <><div className="flex-1 overflow-y-auto px-6">{cart.map((item) => { const product = products.find((p) => p.id === item.id)!; return <div key={item.id} className="flex gap-4 border-b border-[#e7dcd1] py-5"><img src={`/__mockup/images/${product.image}`} alt="" className="h-24 w-20 object-cover"/><div className="flex flex-1 flex-col justify-between"><div className="flex justify-between gap-3"><div><p className="text-[11px] font-medium">{product.name}</p><p className="mt-1 text-[9px] text-[#887b77]">{product.category}</p></div><span className="text-[10px] text-[#702F42]">{money(product.price * item.quantity)}</span></div><div className="flex items-center justify-between"><div className="flex items-center border border-[#ded2c8]"><button className="p-2" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQuantity(product.id, -1)}><Minus size={12}/></button><span className="w-6 text-center text-[10px]">{item.quantity}</span><button className="p-2" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(product.id, 1)}><Plus size={12}/></button></div><button onClick={() => setCart((current) => current.filter((entry) => entry.id !== product.id))} className="inline-flex items-center gap-1 text-[9px] text-[#887b77] hover:text-[#702F42]"><Trash2 size={12}/> Remove</button></div></div></div>; })}</div><div className="border-t border-[#e7dcd1] px-6 py-5"><div className="flex justify-between text-[11px]"><span>Subtotal</span><span>{money(subtotal)}</span></div><p className="mt-2 text-[9px] text-[#887b77]">Shipping and any applicable taxes are calculated at checkout.</p><div className="mt-4 flex justify-between border-t border-[#e7dcd1] pt-4 text-[12px] font-medium"><span>Total</span><span className="text-[#702F42]">{money(subtotal)}</span></div><button onClick={() => { setCartOpen(false); setToast("Your bag is saved. Checkout isn’t part of this preview."); }} className="mt-5 w-full bg-[#702F42] py-4 text-[10px] uppercase tracking-[.19em] text-white hover:bg-[#5d2536]">Continue to checkout</button><p className="mt-3 text-center text-[9px] text-[#9b8c86]">A preview only · no payment is taken</p></div></> : <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><ShoppingBag size={28} className="text-[#c9a66b]"/><h3 className="luna-serif mt-5 text-2xl text-[#702F42]">Nothing in your bag, just yet.</h3><p className="mt-2 text-[11px] leading-6 text-[#887b77]">Your next favorite might be waiting in the collection.</p><button onClick={() => { setCartOpen(false); navTo("shop"); }} className="mt-6 border-b border-[#702F42] pb-1 text-[10px] uppercase tracking-[.17em] text-[#702F42]">Find your piece</button></div>}
    </aside></div>}

    {selected && <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#25191c]/55 p-4 sm:p-8" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><div ref={dialogRef} tabIndex={-1} onKeyDown={dialogKeyDown} role="dialog" aria-modal="true" aria-labelledby="product-title" className="relative my-auto grid w-full max-w-[850px] overflow-hidden bg-[#FAF7F2] shadow-2xl sm:grid-cols-2"><button onClick={() => setSelected(null)} aria-label="Close product details" className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2]/90"><X size={18}/></button><div className="h-[300px] bg-[#eee7df] sm:h-[520px]"><img src={`/__mockup/images/${selected.image}`} alt={selected.name} className="h-full w-full object-cover"/></div><div className="flex flex-col justify-center p-6 sm:p-10"><p className="text-[9px] uppercase tracking-[.22em] text-[#9a784a]">{selected.category} · LUNA keepsake</p><h2 id="product-title" className="luna-serif mt-3 text-[32px] leading-tight text-[#702F42]">{selected.name}</h2><p className="mt-3 text-[11px] text-[#887b77]">{selected.note}</p><p className="mt-6 text-[12px] leading-7 text-[#665b57]">{selected.description}</p><p className="luna-serif mt-7 text-2xl text-[#702F42]">{money(selected.price)}</p><div className="mt-7 flex gap-3"><button onClick={() => addToCart(selected)} className="flex flex-1 items-center justify-center gap-2 bg-[#702F42] px-4 py-4 text-[9px] uppercase tracking-[.16em] text-white hover:bg-[#592336]"><ShoppingBag size={15}/> Add to bag</button><button onClick={() => toggleFavorite(selected.id)} aria-label={`${favorites.includes(selected.id) ? "Remove from" : "Add to"} favorites`} className="flex h-12 w-12 items-center justify-center border border-[#d9cbc0] text-[#702F42]"><Heart size={18} fill={favorites.includes(selected.id) ? "#702F42" : "none"}/></button></div><p className="mt-4 text-[9px] leading-5 text-[#9b8c86]">Designed to be worn, loved and lived in. Complimentary delivery over KD 35.</p></div></div></div>}

    {toast && <div role="status" aria-live="polite" className="fixed bottom-5 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 bg-[#35282b] px-5 py-3 text-[10px] text-[#FAF7F2] shadow-lg"><Check size={14} className="text-[#d9c18e]"/>{toast}</div>}
  </div>;
}
