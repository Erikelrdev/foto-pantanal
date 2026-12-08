import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { catalogueOptions } from "@/lib/store.queries";
import { availableAddition, money, type Product } from "@/lib/store";
import { ProductDialog, CartDialog } from "@/components/store-dialogs";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search, User, ShoppingBag, Heart, MessageCircle, ShieldCheck, Sparkles, Gift,
  Instagram, Cake, Flower2, Gem, Baby, HeartHandshake, Home as HomeIcon, Menu, X, MapPin,
} from "lucide-react";
import album from "@/assets/album.jpg.asset.json";
import caixa from "@/assets/caixa.jpg.asset.json";
import canecaFloral from "@/assets/caneca-floral.jpg.asset.json";
import canecaRosa from "@/assets/caneca-rosa.jpg.asset.json";
import lojaPrat from "@/assets/loja-prateleira.jpg.asset.json";
import loja from "@/assets/loja.jpg.asset.json";
import moldura from "@/assets/moldura.jpg.asset.json";
import portaRetratos from "@/assets/porta-retratos.jpg.asset.json";

const waLink = (msg: string) => "https://wa.me/5565992660991?text=" + encodeURIComponent(msg);
const WA_DUVIDAS = waLink("Olá! Vim pelo site e quero tirar algumas dúvidas sobre os produtos e encomendas.");
const WA_COMPRAR = waLink("Olá! Vim pelo site com interesse pelos *produtos* da loja. Podem me ajudar a escolher?");
const IG = "https://www.instagram.com/fotopantanal?dlrf=MTRybzgzd3JwMGd1ZQ==";
const IG_USER = "@fotopantanal";
const MAPS = "https://maps.app.goo.gl/D7fm6uBG5w9Kq55MA?g_st=aw";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Foto Pantanal — Presentes e Decoração em Várzea Grande" },
      { name: "description", content: "Canecas, porta-retratos, álbuns de bebê e quadros decorativos para presentear quem você ama. Compre pelo WhatsApp." },
      { property: "og:title", content: "Foto Pantanal — Presentes e Decoração" },
      { property: "og:description", content: "Presentes que transformam momentos em memórias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogueOptions()),
  component: Index,
});

const nav = ["Início", "Produtos", "Canecas", "Porta-Retratos", "Álbuns", "Quadros", "Presentes", "Localização", "Contato"];

const categorias = [
  { nome: "Canecas", img: canecaFloral.url },
  { nome: "Porta-Retratos", img: portaRetratos.url },
  { nome: "Álbuns", img: album.url },
  { nome: "Quadros", img: moldura.url },
  { nome: "Presentes", img: caixa.url },
];

const ocasioes = [
  { nome: "Aniversário", Icon: Cake, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os ensaios e produtos de *Aniversário*.") },
  { nome: "Dia das Mães", Icon: Flower2, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os ensaios e produtos de *Dia das Mães*.") },
  { nome: "Casamento", Icon: Gem, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os ensaios e produtos de *Casamento*.") },
  { nome: "Nascimento", Icon: Baby, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os ensaios e produtos de *Nascimento*.") },
  { nome: "Namorados", Icon: HeartHandshake, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os ensaios e produtos de *Dia dos Namorados*.") },
  { nome: "Decoração", Icon: HomeIcon, msg: waLink("Olá! Vim pelo site e quero saber mais sobre os produtos de *Decoração* da casa.") },
];

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#" className="leading-none">
      <span className={`block font-display text-2xl tracking-wide ${light ? "text-espresso-foreground" : "text-primary"}`}>Foto Pantanal</span>
      <span className="eyebrow text-[0.6rem]">Presentes & Decoração</span>
    </a>
  );
}

function Index() {
  const [open, setOpen] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const { data: products } = useSuspenseQuery(catalogueOptions());
  const { user, cart, add, ready } = useStore();
  const [added, setAdded] = useState<string | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const filtered = products.filter((p) => (!category || p.category === category) && `${p.name} ${p.code}`.toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR")));
  return (
    <div className="min-h-screen">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Logo />
          <nav className="hidden flex-wrap gap-4 text-sm xl:flex">
            {nav.map((n) => (
              <a key={n} href={`#${n}`} className="text-muted-foreground transition hover:text-primary">{n}</a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3 text-primary">
            <Button variant="ghost" size="icon" className="h-5 w-5 p-0" aria-label="Pesquisar" title="Pesquisar" onClick={() => { setSearchOpen(!searchOpen); document.getElementById("catalogo")?.scrollIntoView(); }}><Search className="h-5 w-5" /></Button>
            <Button asChild variant="ghost" size="icon" className="hidden h-5 w-5 p-0 sm:inline-flex"><Link to={user ? "/admin" : "/auth"} aria-label={user ? "Administração" : "Acesso administrativo"} title={user ? "Administração" : "Acesso administrativo"}><User className="h-5 w-5" /></Link></Button>
            <Button variant="outline" disabled={!ready} onClick={() => setCartOpen(true)}><ShoppingBag className="h-4 w-4" />Carrinho ({cart.reduce((s, r) => s + r.quantity, 0)})</Button>
            <Button asChild variant="ghost"><Link to="/cadastro-cliente">Cadastro de cliente</Link></Button>
            <a href={WA_DUVIDAS} target="_blank" rel="noreferrer" className="btn btn-whatsapp hidden md:inline-flex !py-2">
              <MessageCircle className="h-4 w-4" /> Fale pelo WhatsApp
            </a>
            <Button variant="ghost" size="icon" className="xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {open && (
          <nav className="flex flex-col gap-3 border-t px-6 py-4 xl:hidden">
            <Link to="/cadastro-cliente" onClick={() => setOpen(false)}>Cadastro de cliente</Link>
            {nav.map((n) => <a key={n} href={`#${n}`} onClick={() => setOpen(false)}>{n}</a>)}
          </nav>
        )}
      </header>

      {/* HERO */}
      <section id="Início" className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="eyebrow">Presentes • Decoração • Momentos especiais</p>
          <h1 className="mt-5 text-5xl leading-[1.05] text-primary md:text-6xl lg:text-7xl">
            Presentes que transformam momentos em <em className="text-rose">memórias.</em>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">
            Canecas, porta-retratos, álbuns e peças decorativas escolhidas para presentear quem você ama e deixar cada ambiente mais especial.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#Produtos" className="btn btn-primary">Ver produtos</a>
            <a href={WA_COMPRAR} target="_blank" rel="noreferrer" className="btn btn-outline"><MessageCircle className="h-4 w-4" /> Comprar pelo WhatsApp</a>
          </div>
        </div>
        <div className="relative grid grid-cols-5 grid-rows-6 gap-4 h-[480px] md:h-[560px]">
          <img src={canecaFloral.url} alt="Caneca floral decorativa" className="col-span-3 row-span-6 h-full w-full rounded-2xl object-cover shadow-soft" />
          <img src={moldura.url} alt="Moldura decorativa dourada" className="col-span-2 row-span-3 h-full w-full rounded-2xl object-cover shadow-soft" />
          <img src={album.url} alt="Álbum do bebê rosa" className="col-span-2 row-span-3 h-full w-full rounded-2xl object-cover shadow-soft" />
        </div>
      </section>

      {/* CATEGORIAS */}
      <section id="Produtos" className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionTitle eyebrow="Categorias" title="Encontre o presente perfeito" />
          <div className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {categorias.map((c) => (
              <a key={c.nome} href="#catalogo" onClick={() => setCategory(c.nome)} className="group overflow-hidden rounded-2xl bg-card shadow-soft">
                <div className="aspect-[4/5] overflow-hidden">
                  <img src={c.img} alt={c.nome} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4 text-center">
                  <h3 className="text-2xl text-primary">{c.nome}</h3>
                  <span className="mt-1 inline-block text-xs uppercase tracking-widest text-gold">Ver produtos →</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* DESTAQUES */}
      <section id="catalogo" className="mx-auto max-w-7xl px-6 py-20">
        <SectionTitle eyebrow="Mais procurados" title="Os queridinhos da loja" />
        {(searchOpen || category) && <div className="mt-6 flex flex-wrap items-center justify-center gap-3"><Input aria-label="Pesquisar catálogo por nome ou código" placeholder="Pesquisar nome ou código" className="max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} /><select aria-label="Categoria" className="rounded-md border bg-background px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Todas as categorias</option>{categorias.map((c) => <option key={c.nome} value={c.nome}>{c.nome}</option>)}</select></div>}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article key={p.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow duration-300 hover:shadow-card-hover">
              <div className="relative aspect-square overflow-hidden">
                <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                {p.stock === 0 && <span className="absolute bottom-3 left-3 rounded-md bg-card px-3 py-1 text-sm text-destructive">Indisponível</span>}
                <button
                  onClick={() => setFavs((f) => (f.includes(p.id) ? f.filter((x) => x !== p.id) : [...f, p.id]))}
                  className="absolute right-3 top-3 rounded-full bg-card/90 p-2 text-rose"
                  aria-label="Favoritar"
                >
                  <Heart className="h-4 w-4" fill={favs.includes(p.id) ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="line-clamp-2 min-h-16 text-2xl leading-8 text-primary">{p.name}</h3>
                <p className="mt-1 line-clamp-3 min-h-[3.75rem] text-sm leading-5 text-muted-foreground">{p.description}</p>
                {added === p.id && <p role="status" className="mt-3 text-sm">Produto adicionado ao carrinho.</p>}
                <div className="mt-auto pt-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-lg font-medium text-primary">{p.price_cents === null ? "Consulte" : money(p.price_cents)}</p>
                      <p className="text-xs text-muted-foreground">Parcelamento disponível</p>
                    </div>
                    {p.price_cents !== null && p.stock !== null ? <Button className="btn btn-primary !px-4 !py-2" disabled={!ready || !availableAddition(p, 1, cart.find((r) => r.product.id === p.id)?.quantity ?? 0)} onClick={() => { add(p, 1); setAdded(p.id); }}>Adicionar ao carrinho</Button> : <Button className="btn btn-primary !px-5 !py-2" onClick={() => setSelected(p)}>Comprar</Button>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2"><Button variant="ghost" size="sm" onClick={() => setCartOpen(true)}>Ver carrinho</Button><Button variant="ghost" size="sm" onClick={() => setSelected(p)}>Ver produto</Button></div>
                </div>
              </div>
            </article>
          ))}
        </div>
        {filtered.length === 0 && <p className="mt-12 text-center text-muted-foreground">Nenhum produto encontrado.</p>}
      </section>

      {/* CANECAS */}
      <Feature id="Canecas" img={canecaRosa.url} eyebrow="Canecas" title="Delicadeza em cada detalhe"
        text="Canecas especiais para presentear, decorar e tornar pequenos momentos ainda mais especiais." cta="Ver canecas"
        msg="Olá! Vim pelo site com interesse pelas *canecas*. Podem me passar o catálogo com valores?" />

      {/* OCASIÕES */}
      <section id="Presentes" className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionTitle eyebrow="Ocasiões" title="Para cada momento, um presente especial" />
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {ocasioes.map(({ nome, Icon, msg }) => (
              <a key={nome} href={msg} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-4 py-8 transition hover:-translate-y-1 hover:shadow-soft">
                <span className="rounded-full bg-accent p-4 text-accent-foreground"><Icon className="h-6 w-6" /></span>
                <span className="font-display text-xl text-primary">{nome}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Feature id="Porta-Retratos" img={portaRetratos.url} eyebrow="Porta-retratos & molduras" reverse
        title="Momentos que merecem ser lembrados"
        text="Porta-retratos e molduras para transformar suas melhores lembranças em parte da decoração." cta="Ver porta-retratos"
        msg="Olá! Vim pelo site com interesse pelos *porta-retratos e molduras*. Podem me passar o catálogo com valores?" />

      <div id="Quadros" />
      <Feature id="Álbuns" img={album.url} eyebrow="Álbum do bebê" title="Memórias que duram para sempre"
        text="Um jeito delicado de guardar os primeiros momentos e construir uma história para recordar." cta="Ver álbuns"
        msg="Olá! Vim pelo site com interesse pelo *álbum do bebê*. Podem me passar o catálogo com valores?" />

      {/* BENEFÍCIOS */}
      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 lg:grid-cols-4">
          {[
            { t: "Compra segura", Icon: ShieldCheck },
            { t: "Atendimento pelo WhatsApp", Icon: MessageCircle },
            { t: "Produtos selecionados", Icon: Sparkles },
            { t: "Presenteie com carinho", Icon: Gift },
          ].map(({ t, Icon }) => (
            <div key={t} className="flex items-center gap-4">
              <Icon className="h-8 w-8 shrink-0 text-gold" strokeWidth={1.4} />
              <span className="text-sm font-medium text-primary">{t}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="Contato" className="mx-auto max-w-7xl px-6 py-20">
        <div className="rounded-3xl bg-espresso px-8 py-16 text-center text-espresso-foreground">
          <h2 className="text-4xl md:text-5xl">Não sabe qual presente escolher?</h2>
          <p className="mx-auto mt-4 max-w-md opacity-80">Fale conosco e encontre uma opção especial para cada ocasião.</p>
          <a href={WA_DUVIDAS} target="_blank" rel="noreferrer" className="btn btn-whatsapp mt-8"><MessageCircle className="h-4 w-4" /> Falar pelo WhatsApp</a>
        </div>
      </section>

      {/* GALERIA */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <SectionTitle eyebrow={IG_USER} title="Inspire-se" />
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[lojaPrat.url, canecaFloral.url, moldura.url, loja.url, caixa.url, portaRetratos.url, canecaRosa.url, album.url].map((src, i) => (
            <a key={i} href={IG} target="_blank" rel="noreferrer" className="group relative aspect-square overflow-hidden rounded-xl">
              <img src={src} alt="Inspiração Foto Pantanal" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 flex items-center justify-center bg-espresso/40 opacity-0 transition group-hover:opacity-100">
                <Instagram className="h-7 w-7 text-espresso-foreground" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* LOCALIZAÇÃO */}
      <section id="Localização" className="bg-cream py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Onde estamos</p>
            <h2 className="mt-4 text-4xl text-primary md:text-5xl">Venha nos visitar</h2>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Av. Julião de Brito, 319 — Parque do Lago<br />Várzea Grande - MT
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={MAPS} target="_blank" rel="noreferrer" className="btn btn-primary">
                <MapPin className="h-4 w-4" /> Ver no Google
              </a>
              <a href={WA_DUVIDAS} target="_blank" rel="noreferrer" className="btn btn-outline">
                <MessageCircle className="h-4 w-4" /> Tirar uma dúvida
              </a>
            </div>
          </div>
          <img src={loja.url} alt="Loja Foto Pantanal" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-soft" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-espresso text-espresso-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 text-sm opacity-75">Av. Julião de Brito, 319 — Parque do Lago, Várzea Grande - MT</p>
            <a href={MAPS} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full border border-espresso-foreground/30 px-5 py-2 text-sm transition hover:bg-espresso-foreground hover:text-espresso">
              <MapPin className="h-4 w-4" /> Ver no Google
            </a>
          </div>
          <FooterCol title="Loja" items={["Produtos", "Categorias", "Sobre nós", "Contato"]} />
          <div>
            <h4 className="eyebrow mb-4">Atendimento</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li><a href={WA_DUVIDAS} target="_blank" rel="noreferrer">WhatsApp (65) 99266-0991</a></li>
              <li><a href={IG} target="_blank" rel="noreferrer">Instagram {IG_USER}</a></li>
              <li><a href="mailto:fotopantanal@hotmail.com">fotopantanal@hotmail.com</a></li>
            </ul>
          </div>
          <div>
            <FooterCol title="Informações" items={["Política de Privacidade", "Trocas e Devoluções"]} />
            <div className="mt-6 flex gap-2">
              {["PIX", "Visa", "Mastercard"].map((p) => (
                <span key={p} className="rounded-md border border-espresso-foreground/30 px-2.5 py-1 text-xs">{p}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-espresso-foreground/15 py-6 text-center font-display text-xl italic text-gold">
          Pequenos detalhes. Grandes histórias.
        </div>
      </footer>
      {selected && <ProductDialog key={selected.id} product={selected} close={() => setSelected(null)} viewCart={() => { setSelected(null); setCartOpen(true); }} />}
      <CartDialog open={cartOpen} close={() => setCartOpen(false)} products={products} />
    </div>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-4xl text-primary md:text-5xl">{title}</h2>
    </div>
  );
}

function Feature({ id, img, eyebrow, title, text, cta, msg, reverse }: { id: string; img: string; eyebrow: string; title: string; text: string; cta: string; msg: string; reverse?: boolean }) {
  return (
    <section id={id} className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
      <img src={img} alt={title} className={`aspect-[4/3] w-full rounded-3xl object-cover shadow-soft ${reverse ? "lg:order-2" : ""}`} />
      <div className={reverse ? "lg:pr-12" : "lg:pl-12"}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-4 text-4xl text-primary md:text-6xl">{title}</h2>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">{text}</p>
        <a href={waLink(msg)} target="_blank" rel="noreferrer" className="btn btn-outline mt-8">{cta}</a>
      </div>
    </section>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="eyebrow mb-4">{title}</h4>
      <ul className="space-y-2 text-sm opacity-80">{items.map((i) => <li key={i}><a href="#">{i}</a></li>)}</ul>
    </div>
  );
}
