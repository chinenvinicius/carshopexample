import { animate, stagger } from "animejs";
import { render } from "solid-js/web";
import {
  createSignal,
  createEffect,
  onCleanup,
  For,
  Show,
  Switch,
  Match,
} from "solid-js";
import { createStore, reconcile } from "solid-js/store";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CarFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gauge,
  MapPin,
  Menu,
  MessageCircle,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-solid";
import {
  categories,
  statuses,
  leadTypes,
  leadStages,
  yen,
  km,
  carName,
  era,
  shakenLabel,
  shakenMonths,
  annualRate,
  payment,
  photo,
  storageKey,
  testimonials,
  seed,
} from "./data";
import { Admin } from "./admin";
import "@fontsource-variable/dm-sans";
import "@fontsource/barlow-condensed/latin-700.css";
import { credits } from "./credits";
import "./style.css";

const total = (car) => car.price + car.fees;
const listing = (car) => "#/carro/" + car.id;
const intro = [
  [
    "/",
    "promise",
    "Uma loja que já responde às perguntas",
    "O cliente vê a parcela, encontra o endereço e chega ao estoque direto da página inicial.",
  ],
  [
    "/estoque",
    "filters",
    "Encontre um carro pelo orçamento",
    "Experimente filtrar pela parcela mensal, categoria ou validade do shaken.",
  ],
  [
    "/carro/:id",
    "specs",
    "Todas as informações no anúncio",
    "Confira as fotos, o histórico de reparo e o preço total com os custos discriminados.",
  ],
  [
    "/carro/:id",
    "simulator",
    "Experimente a simulação",
    "Mova a entrada ou o prazo e veja a parcela mudar na hora.",
  ],
  [
    "/carro/:id",
    "contact",
    "Converse pelo WhatsApp",
    "A mensagem vem preenchida com o carro e as condições da simulação.",
  ],
  [
    "/carro/:id",
    "visit",
    "Marque uma visita",
    "O pedido chega ao painel com data, horário e telefone.",
  ],
  [
    "/painel/cadastro",
    "editor",
    "Gerencie seu estoque",
    "Cadastre um carro com as informações que os clientes mais pedem.",
  ],
  [
    "/painel/estoque",
    "stock",
    "Atualize a disponibilidade",
    "Experimente marcar um carro como vendido. Ele sai do estoque e aparece em Vendidos.",
  ],
  [
    "/painel/contatos",
    "inbox",
    "Acompanhe os contatos",
    "Veja as simulações, visitas e outros pedidos e atualize cada atendimento.",
  ],
  [
    "/painel/anuncios",
    "share",
    "Publique nos grupos do Facebook",
    "Copie o anúncio com preço, parcela e link do carro. Nesta demonstração, alterações ficam no seu navegador.",
  ],
];
const guides = {
  "/guia/shaken": [
    "O que é shaken?",
    "O shaken é a inspeção periódica obrigatória do veículo no Japão. Confira a validade na ficha do carro. A renovação pode envolver inspeção, seguro obrigatório e tributos.",
  ],
  "/guia/visto": [
    "Financiamento sem visto permanente",
    "É possível solicitar uma análise com outros tipos de visto. Prazo, entrada e necessidade de fiador dependem da financeira e do perfil.",
  ],
  "/guia/preco": [
    "Preço total: o que está incluído?",
    "O preço total soma o veículo aos custos de inspeção e documentação estimados na ficha. A simulação usa esse total para calcular as parcelas.",
  ],
};
function Badge(props) {
  return (
    <span class={"badge " + props.status}>
      <span />
      {statuses[props.status]}
    </span>
  );
}

function CarImage(props) {
  return (
    <Show
      when={props.src}
      fallback={
        <div class="no-photo">
          <CarFront size={36} />
          <span>Foto indisponível</span>
        </div>
      }
    >
      <img
        src={props.src}
        alt={props.alt}
        loading={props.eager ? "eager" : "lazy"}
      />
    </Show>
  );
}

function Card(props) {
  const car = () => props.car;
  return (
    <a class="car-card" href={listing(car())}>
      <div class="car-image">
        <CarImage src={car().photos[0]} alt={carName(car())} />
        <Badge status={car().status} />
      </div>
      <div class="car-content">
        <span class="category">
          {categories[car().category]} <span>·</span> {car().year}
        </span>
        <h3>{carName(car())}</h3>
        <div class="car-spec">
          <span>
            <Gauge size={16} />
            {km(car().km)}
          </span>
          <span>
            <CalendarDays size={15} />
            Shaken {shakenLabel(car())}
          </span>
        </div>
        <div class="card-bottom">
          <Show
            when={car().status !== "vendido"}
            fallback={
              <div>
                <small>Preço total</small>
                <strong>{yen(total(car()))}</strong>
              </div>
            }
          >
            <div>
              <small>A partir de</small>
              <strong class="installment">{yen(payment(total(car())))}</strong>
              <span class="per-month">/mês</span>
            </div>
            <div class="cash">
              <small>Preço total</small>
              <b>{yen(total(car()))}</b>
            </div>
          </Show>
          <span class="card-arrow" aria-label="Ver detalhes">
            <ArrowUpRight size={19} />
          </span>
        </div>
      </div>
    </a>
  );
}

function LeadForm(props) {
  const [sent, setSent] = createSignal(false);
  const submit = (event) => {
    event.preventDefault();
    const entries = Object.fromEntries(new FormData(event.currentTarget));
    const { Nome, Telefone, ...details } = entries;
    props.add(
      props.type,
      props.car,
      Nome,
      Telefone,
      Object.entries(details)
        .map(([key, value]) => key + ": " + value)
        .join(" · "),
    );
    event.currentTarget.reset();
    setSent(true);
  };
  return (
    <form class="form-grid" onSubmit={submit}>
      <label>
        Nome
        <input name="Nome" autocomplete="name" required maxlength="100" />
      </label>
      <label>
        Telefone / WhatsApp
        <input
          name="Telefone"
          type="tel"
          autocomplete="tel"
          required
          minlength="7"
          maxlength="25"
          placeholder="090-0000-0000"
        />
      </label>
      {props.children}
      <button class="btn primary" type="submit">
        {props.submit}
        <ArrowRight size={17} />
      </button>
      <Show when={sent()}>
        <p class="form-result" role="status">
          Pedido registrado nesta demonstração.
        </p>
      </Show>
    </form>
  );
}

function Testimonials(props) {
  const [selected, setSelected] = createSignal(0);
  const current = () => props.stories[selected()];
  return (
    <section
      class="section wrap story-section"
      aria-labelledby="stories-heading"
    >
      <div class="story-index">
        <p class="eyebrow">Depoimentos</p>
        <h2 id="stories-heading">Como é comprar com a gente</h2>
        <div class="story-choices" role="group" aria-label="Escolher um relato">
          <For each={props.stories}>
            {([name, context, , , topic], index) => (
              <button
                type="button"
                aria-pressed={selected() === index()}
                aria-controls="story-quote"
                onClick={() => setSelected(index())}
              >
                <span>
                  <b>{topic}</b>
                  <small>
                    {name} · {context.split(" · ")[0]}
                  </small>
                </span>
                <ArrowRight size={17} />
              </button>
            )}
          </For>
        </div>
        <p class="fine story-disclosure">
          Relatos fictícios criados para demonstrar o atendimento.
        </p>
      </div>
      <div class="story-display" id="story-quote" aria-live="polite">
        <Show when={current()} keyed>
          {([name, context, rating, quote]) => (
            <figure class="story-frame">
              <div class="story-mark" aria-hidden="true">
                “
              </div>
              <blockquote>
                <p>{quote}</p>
              </blockquote>
              <figcaption>
                <div>
                  <b>{name}</b>
                  <span>{context}</span>
                </div>
                <div
                  class="stars"
                  role="img"
                  aria-label={rating + " de 5 estrelas"}
                >
                  {"★".repeat(rating)}
                  {"☆".repeat(5 - rating)}
                </div>
              </figcaption>
            </figure>
          )}
        </Show>
      </div>
    </section>
  );
}

const showroomStyles = [
  { id: "parallax", label: "Paralaxe", car: "prius" },
  { id: "showroom", label: "Showroom", car: "prius" },
  { id: "editorial", label: "Editorial", car: "tanto" },
  { id: "cinema", label: "Cinemático", car: "fit" },
];

function App() {
  const [data, setData] = createStore(
    (() => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        return saved ? { ...saved, testimonials } : seed();
      } catch {
        return seed();
      }
    })(),
  );
  const [storageError, setStorageError] = createSignal(false);
  createEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  });
  const shopStyle = () =>
    showroomStyles.find((item) => item.id === data.shopStyle) ||
    showroomStyles[0];
  const [spotlightId, setSpotlightId] = createSignal(null);
  const [route, setRoute] = createSignal(location.hash.slice(1) || "/");
  const [mobileNav, setMobileNav] = createSignal(false);
  const [step, setStep] = createSignal(-1);
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const [reducedMotion, setReducedMotion] = createSignal(
    motionPreference.matches,
  );
  const syncMotion = (event) => setReducedMotion(event.matches);
  motionPreference.addEventListener("change", syncMotion);
  onCleanup(() => motionPreference.removeEventListener("change", syncMotion));

  createEffect(() => {
    if (route() !== "/" || reducedMotion()) return;
    const entrance = animate(".hero-copy > *, .hero-price", {
      y: [14, 0],
      opacity: [0.55, 1],
      duration: 470,
      delay: stagger(55),
      ease: "out(3)",
    });
    onCleanup(() => entrance.revert());
  });

  createEffect(() => {
    if (step() < 0 || reducedMotion()) return;
    const caption = animate(".tour-caption > *", {
      y: [7, 0],
      opacity: [0.65, 1],
      duration: 220,
      delay: stagger(30),
      ease: "out(3)",
    });
    onCleanup(() => caption.revert());
  });
  const [tourCar, setTourCar] = createSignal("nbox");
  const [tourBox, setTourBox] = createSignal(null);
  const syncRoute = () => {
    setRoute(location.hash.slice(1) || "/");
    setMobileNav(false);
    if (step() < 0) window.scrollTo(0, 0);
  };
  window.addEventListener("hashchange", syncRoute);
  onCleanup(() => window.removeEventListener("hashchange", syncRoute));
  const active = () => data.cars.filter((car) => car.status !== "vendido");
  const sold = () => data.cars.filter((car) => car.status === "vendido");
  const current = () =>
    route().startsWith("/carro/")
      ? data.cars.find((car) => listing(car) === "#" + route().split("?")[0])
      : undefined;
  createEffect(() => {
    const id = current()?.id;
    if (id) setData("stats", "views", id, (count) => (count || 0) + 1);
  });
  const saveCar = (car) => {
    const cars = data.cars.some((item) => item.id === car.id)
      ? data.cars.map((item) => (item.id === car.id ? car : item))
      : [...data.cars, car];
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...data, cars }));
      setData("cars", reconcile(cars));
      return true;
    } catch {
      return false;
    }
  };
  const addLead = (type, car, name, phone, details) => {
    setData("leads", (leads) => [
      {
        id: crypto.randomUUID(),
        type,
        carId: car?.id,
        car: car && carName(car),
        name,
        phone,
        details,
        status: "novo",
        createdAt: new Date().toISOString(),
      },
      ...leads,
    ]);
  };
  const whatsapp = (type, car, message) => {
    addLead(type, car, "", "", message);
    setData("stats", "whatsapp", (count) => count + 1);
  };
  const waLink = (message) =>
    "https://wa.me/819000000000?text=" + encodeURIComponent(message);
  const openTour = (index) => {
    if (index >= intro.length) return closeTour();
    setData("tourSeen", true);
    if (index === 0)
      setTourCar(
        (
          active().find((car) => car.id === "nbox") ||
          active()[0] ||
          data.cars[0]
        )?.id || "",
      );
    setStep(index);
    setTourBox(null);
    const next = intro[index][0].replace(":id", tourCar());
    if (route() !== next) location.hash = next;
  };
  const closeTour = () => {
    setStep(-1);
    setTourBox(null);
    setData("tourSeen", true);
  };
  createEffect(() => {
    const index = step();
    const page = route();
    if (index < 0 || page !== intro[index][0].replace(":id", tourCar())) return;
    const selector = '[data-tour="' + intro[index][1] + '"]';
    const update = () => {
      const target = document.querySelector(selector);
      if (!target) return setTourBox(null);
      const rect = target.getBoundingClientRect();
      setTourBox({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    };
    const frame = requestAnimationFrame(() => {
      const target = document.querySelector(selector);
      if (target)
        target.scrollIntoView({
          block: target.offsetHeight > innerHeight * 0.7 ? "start" : "center",
          behavior: "instant",
        });
      update();
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    });
  });
  const escapeTour = (event) => {
    if (event.key !== "Escape") return;
    if (step() >= 0) closeTour();
    if (mobileNav()) {
      setMobileNav(false);
      document.querySelector(".mobile-menu")?.focus();
    }
  };
  window.addEventListener("keydown", escapeTour);
  onCleanup(() => window.removeEventListener("keydown", escapeTour));
  const links = [
    ["/", "Início"],
    ["/estoque", "Estoque"],
    ["/financiamento", "Financiamento"],
    ["/loja", "Nossa loja"],
  ];
  const featured = () => {
    const cars = active();
    return (
      cars.find((car) => car.id === spotlightId()) ||
      cars.find((car) => car.id === shopStyle().car) ||
      cars[0]
    );
  };
  const featuredIndex = () =>
    active().findIndex((car) => car.id === featured()?.id);
  const browseFeatured = (direction) => {
    const cars = active();
    if (cars.length < 2) return;
    setSpotlightId(
      cars[(featuredIndex() + direction + cars.length) % cars.length].id,
    );
  };
  createEffect(() => {
    if (route() !== "/" || reducedMotion() || !featured()) return;
    const selector =
      shopStyle().id === "cinema" ? ".cinema-backdrop img" : ".hero-photo";
    const frame = requestAnimationFrame(() => {
      const photo = document.querySelector(selector);
      if (!photo) return;
      turn = animate(photo, {
        rotateY: [-14, 0],
        rotateX: [4, 0],
        z: [-55, 0],
        opacity: [0.7, 1],
        duration: 560,
        ease: "out(3)",
      });
    });
    let turn;
    onCleanup(() => {
      cancelAnimationFrame(frame);
      turn?.revert();
    });
  });
  const contactMessage =
    "Olá! Gostaria de saber mais sobre a Hamamatsu Motors.";
  const ShopDetails = () => (
    <div class="shop-details">
      <div>
        <MapPin />
        <span>
          <b>Hamamatsu, Shizuoka</b>
          <br />
          1-1 Sunayamachō, Chūō-ku, Hamamatsu-shi (endereço demonstrativo)
        </span>
      </div>
      <div>
        <Clock3 />
        <span>
          <b>Horário de atendimento</b>
          <br />
          Segunda a sábado, das 9h às 19h
        </span>
      </div>
      <div>
        <CarFront />
        <span>
          <b>Área de entrega</b>
          <br />
          Hamamatsu e arredores. Consulte outras cidades de Shizuoka.
        </span>
      </div>
    </div>
  );
  const SoldStrip = () => (
    <section class="section wrap">
      <div class="section-head">
        <div>
          <p class="eyebrow">Histórico da loja</p>
          <h2>Já encontraram dono</h2>
        </div>
        <a class="text-link" href="#/vendidos">
          Ver vendidos <ArrowRight size={17} />
        </a>
      </div>
      <Show when={sold().length} fallback={<p>Nenhum carro vendido ainda.</p>}>
        <div class="card-grid">
          <For each={sold().slice(0, 3)}>{(car) => <Card car={car} />}</For>
        </div>
      </Show>
    </section>
  );

  return (
    <>
      <header class={"site-header header-" + shopStyle().id}>
        <div class="wrap header-inner">
          <a
            href="#/"
            class="logo"
            aria-label="Hamamatsu Motors, início"
            onClick={() => {
              setMobileNav(false);
              if (route() === "/") window.scrollTo(0, 0);
            }}
          >
            <span class="logo-mark">
              <CarFront size={23} />
            </span>
            <span>
              Hamamatsu<strong>Motors</strong>
            </span>
          </a>
          <button
            class="icon-button mobile-menu"
            aria-label={mobileNav() ? "Fechar menu" : "Abrir menu"}
            aria-controls="site-nav"
            aria-expanded={mobileNav()}
            onClick={() => setMobileNav(!mobileNav())}
          >
            {mobileNav() ? <X /> : <Menu />}
          </button>
          <nav
            id="site-nav"
            classList={{ "menu-open": mobileNav() }}
            aria-label="Navegação principal"
          >
            <For each={links}>
              {([path, label]) => (
                <a
                  href={"#" + path}
                  classList={{
                    "inventory-menu-link": path === "/estoque",
                    selected:
                      route() === path ||
                      (path === "/estoque" && route().startsWith("/carro/")),
                  }}
                  onClick={() => setMobileNav(false)}
                  aria-current={route() === path ? "page" : undefined}
                >
                  {label}
                </a>
              )}
            </For>
            <a
              class="mobile-dealer-link"
              href="#/painel"
              onClick={() => setMobileNav(false)}
            >
              Painel do lojista <ArrowUpRight size={16} />
            </a>
          </nav>
          <a
            class="mobile-inventory"
            href="#/estoque"
            onClick={() => setMobileNav(false)}
          >
            <CarFront size={16} /> Estoque
          </a>
          <a
            class="dealer-link"
            href="#/painel"
            aria-current={route() === "/painel" ? "page" : undefined}
          >
            <span>Painel do lojista</span>
            <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <Show when={storageError()}>
        <div class="error-banner" role="alert">
          O navegador não conseguiu salvar as alterações. Reduza o tamanho das
          fotos ou libere espaço no armazenamento local.
        </div>
      </Show>
      <main
        class={
          route().startsWith("/painel")
            ? undefined
            : (route() === "/" ? "landing " : "storefront ") +
              "style-" +
              shopStyle().id
        }
      >
        <Switch>
          <Match when={route() === "/"}>
            <div
              class="hero-shell"
              onPointerMove={(event) => {
                if (
                  shopStyle().id !== "parallax" ||
                  reducedMotion() ||
                  event.pointerType !== "mouse"
                )
                  return;
                const bounds = event.currentTarget.getBoundingClientRect();
                const x = (event.clientX - bounds.left) / bounds.width - 0.5;
                const y = (event.clientY - bounds.top) / bounds.height - 0.5;
                event.currentTarget.style.setProperty(
                  "--parallax-x",
                  x * 36 + "px",
                );
                event.currentTarget.style.setProperty(
                  "--parallax-y",
                  y * 24 + "px",
                );
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.removeProperty("--parallax-x");
                event.currentTarget.style.removeProperty("--parallax-y");
              }}
            >
              <Show when={shopStyle().id === "cinema" && featured()?.photos[0]}>
                {(src) => (
                  <div class="cinema-backdrop" aria-hidden="true">
                    <CarImage src={src()} alt="" eager />
                  </div>
                )}
              </Show>
              <div class="wrap hero" data-tour="promise">
                <div class="hero-copy">
                  <p class="eyebrow light">
                    <MapPin size={15} /> Hamamatsu, Shizuoka
                  </p>
                  <h1>
                    Seu próximo carro,<span>sem complicação.</span>
                  </h1>
                  <p class="hero-desc">
                    Carros usados no Japão, com preço total na ficha, parcela na
                    tela e atendimento em português.
                  </p>
                  <div class="button-row">
                    <a class="btn light-btn" href="#/estoque">
                      Ver estoque <ArrowRight size={19} />
                    </a>
                    <a
                      class="btn outline-light"
                      href={
                        featured()
                          ? listing(featured()) + "?simular"
                          : "#/financiamento"
                      }
                    >
                      Simular financiamento
                    </a>
                  </div>
                </div>
                <div class="hero-spotlight">
                  <Show when={featured()} keyed>
                    {(car) => (
                      <a
                        class="hero-car"
                        classList={{
                          "hero-cutout":
                            shopStyle().id === "showroom" &&
                            car.photos[0] === "/carros/prius.webp",
                        }}
                        href={listing(car)}
                      >
                        <span class="hero-wordmark" aria-hidden="true">
                          MOTORS
                        </span>
                        <div class="hero-photo">
                          <CarImage
                            src={
                              shopStyle().id === "parallax" &&
                              car.photos[0] === "/carros/prius.webp"
                                ? "/carros/prius-parallax.webp"
                                : car.photos[0]
                            }
                            alt={carName(car)}
                            eager
                          />
                        </div>
                        <div class="hero-price">
                          <div>
                            <span>
                              {carName(car)} · {car.year}
                            </span>
                            <small>A partir de</small>
                            <strong>{yen(payment(total(car)))}</strong>
                            <span class="per-month">/mês</span>
                          </div>
                          <ArrowUpRight size={23} />
                        </div>
                      </a>
                    )}
                  </Show>
                  <Show when={active().length > 1}>
                    <div
                      class="spotlight-controls"
                      role="group"
                      aria-label="Navegar pelos carros em destaque"
                    >
                      <button
                        type="button"
                        aria-label="Carro anterior"
                        onClick={() => browseFeatured(-1)}
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <span aria-live="polite">
                        {featuredIndex() + 1} de {active().length} carros
                      </span>
                      <button
                        type="button"
                        aria-label="Próximo carro"
                        onClick={() => browseFeatured(1)}
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </Show>
                </div>
              </div>
            </div>
            <div class="trust">
              <div class="wrap trust-grid">
                <div>
                  <BadgeCheck />
                  <span>
                    <b>Mais de 10 anos de mercado</b>
                    <small>Atendimento em português</small>
                  </span>
                </div>
                <div>
                  <ShieldCheck />
                  <span>
                    <b>Garantia informada na ficha</b>
                    <small>Cobertura clara em cada veículo</small>
                  </span>
                </div>
                <div>
                  <CarFront />
                  <span>
                    <b>Financiamento sem visto permanente</b>
                    <small>Consulte as condições</small>
                  </span>
                </div>
              </div>
            </div>
            <section class="section wrap featured">
              <div class="section-head">
                <div>
                  <p class="eyebrow">Estoque em Hamamatsu</p>
                  <h2>Carros em destaque</h2>
                </div>
                <a class="text-link" href="#/estoque">
                  Ver todo o estoque <ArrowRight size={17} />
                </a>
              </div>
              <Show
                when={active().length}
                fallback={<p>Não há carros ativos no estoque.</p>}
              >
                <div class="card-grid">
                  <For each={active().slice(0, 3)}>
                    {(car) => <Card car={car} />}
                  </For>
                </div>
              </Show>
              <p class="fine">
                Parcelas estimadas em 120 meses, sem entrada, à taxa
                demonstrativa de 6,9% ao ano.
              </p>
            </section>
            <section class="how-section">
              <div class="section wrap">
                <p class="eyebrow">Da busca à visita</p>
                <h2>Como funciona</h2>
                <div class="three-grid">
                  <For
                    each={[
                      [
                        "Escolha um carro",
                        "Confira fotos, preço total, quilometragem e shaken.",
                      ],
                      [
                        "Simule a parcela",
                        "Ajuste a entrada e o prazo de acordo com o seu bolso.",
                      ],
                      [
                        "Fale com a loja",
                        "Envie sua simulação pelo WhatsApp ou marque uma visita.",
                      ],
                    ]}
                  >
                    {([title, desc], i) => (
                      <div class="panel step-card">
                        <span>0{i() + 1}</span>
                        <h3>{title}</h3>
                        <p>{desc}</p>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </section>
            <Testimonials stories={data.testimonials} />
            <SoldStrip />
          </Match>
          <Match when={route() === "/estoque"}>
            <Catalog cars={active()} showFilters={step() === 1} />
          </Match>
          <Match when={route() === "/vendidos"}>
            <section class="section wrap">
              <p class="eyebrow">Histórico da loja</p>
              <h1>Vendidos</h1>
              <Show
                when={sold().length}
                fallback={<p>Nenhum carro vendido ainda.</p>}
              >
                <div class="card-grid">
                  <For each={sold()}>{(car) => <Card car={car} />}</For>
                </div>
              </Show>
              <p>
                <a class="text-link" href="#/avise-me">
                  Avise-me quando chegar um carro parecido{" "}
                  <ArrowRight size={17} />
                </a>
              </p>
            </section>
          </Match>
          <Match when={current()} keyed>
            {(car) => (
              <CarPage
                car={car}
                addLead={addLead}
                whatsapp={whatsapp}
                waLink={waLink}
                trackSimulation={() =>
                  setData("stats", "simulations", (count) => count + 1)
                }
                jump={route().endsWith("?simular")}
              />
            )}
          </Match>
          <Match when={route() === "/financiamento"}>
            <section class="section wrap">
              <p class="eyebrow">Financiamento</p>
              <h1>Uma parcela que cabe no seu plano</h1>
              <div class="info-grid">
                <article>
                  <h2>Sem visto permanente</h2>
                  <p>
                    Você pode pedir uma análise com outros tipos de visto.
                    Entrada, prazo e aprovação dependem da financeira.
                  </p>
                  <h3>O que é fiador?</h3>
                  <p>
                    É a pessoa que assume a responsabilidade pelo pagamento se o
                    comprador deixar de pagar. A financeira pode exigir um
                    fiador dependendo da análise.
                  </p>
                  <a
                    class="btn secondary"
                    href={
                      featured()
                        ? listing(featured()) + "?simular"
                        : "#/estoque"
                    }
                  >
                    Simular financiamento <ArrowRight size={17} />
                  </a>
                </article>
                <div class="panel">
                  <h2>Pré-análise</h2>
                  <p>Registre seus dados para simular o pedido de análise.</p>
                  <LeadForm
                    type="pre-check"
                    add={addLead}
                    submit="Solicitar pré-análise"
                  >
                    <label>
                      Tipo de visto
                      <select name="Visto" required>
                        <option value="">Selecione</option>
                        <option>Trabalho</option>
                        <option>Residente de longo prazo</option>
                        <option>Visto permanente</option>
                        <option>Outro</option>
                      </select>
                    </label>
                    <label>
                      Tempo no Japão
                      <input
                        name="Tempo no Japão"
                        required
                        placeholder="Ex.: 3 anos"
                      />
                    </label>
                    <label>
                      Tem fiador?
                      <select name="Fiador" required>
                        <option>Não</option>
                        <option>Sim</option>
                      </select>
                    </label>
                    <label>
                      Entrada em ienes
                      <input name="Entrada" type="number" min="0" required />
                    </label>
                  </LeadForm>
                </div>
              </div>
            </section>
          </Match>
          <Match when={route() === "/loja"}>
            <section class="section wrap">
              <p class="eyebrow">Nossa loja</p>
              <h1>Visite a Hamamatsu Motors</h1>
              <div class="info-grid">
                <div class="panel">
                  <ShopDetails />
                  <a
                    class="btn whatsapp"
                    href={waLink(contactMessage)}
                    target="_blank"
                    rel="noopener"
                    onClick={() => whatsapp("whatsapp", null, contactMessage)}
                  >
                    <MessageCircle size={18} /> Falar no WhatsApp
                  </a>
                </div>
                <div class="map-placeholder">
                  <MapPin size={36} />
                  <b>Hamamatsu, Shizuoka</b>
                  <span>Mapa ilustrativo da demonstração</span>
                </div>
              </div>
            </section>
          </Match>
          <Match when={route() === "/compramos" || route() === "/avise-me"}>
            <section class="section wrap narrow">
              <h1>
                {route() === "/compramos"
                  ? "Compramos seu carro"
                  : "Avise-me quando chegar"}
              </h1>
              <div class="panel">
                <Show
                  when={route() === "/compramos"}
                  fallback={
                    <LeadForm
                      type="avise-me"
                      add={addLead}
                      submit="Guardar meu pedido"
                    >
                      <label>
                        Modelo desejado
                        <input name="Modelo" required />
                      </label>
                      <label>
                        Orçamento em ienes
                        <input
                          name="Orçamento"
                          type="number"
                          min="1"
                          required
                        />
                      </label>
                    </LeadForm>
                  }
                >
                  <LeadForm
                    type="compra"
                    add={addLead}
                    submit="Solicitar avaliação"
                  >
                    <label>
                      Modelo
                      <input name="Modelo" required />
                    </label>
                    <label>
                      Ano
                      <input
                        name="Ano"
                        type="number"
                        min="1900"
                        max="2027"
                        required
                      />
                    </label>
                    <label>
                      Quilometragem
                      <input
                        name="Quilometragem"
                        type="number"
                        min="0"
                        required
                      />
                    </label>
                  </LeadForm>
                </Show>
              </div>
            </section>
          </Match>
          <Match when={route() === "/painel" || route().startsWith("/painel/")}>
            <Admin
              route={route()}
              data={data}
              setData={setData}
              saveCar={saveCar}
              reset={() => {
                closeTour();
                setData(reconcile(seed()));
              }}
            />
          </Match>
          <Match when={route() === "/como-funciona"}>
            <section class="section wrap narrow">
              <p class="eyebrow">Para lojistas</p>
              <h1>Como funciona para sua loja</h1>
              <div class="panel">
                <h2>
                  Você postou o mesmo carro 7 vezes. Aqui, posta uma vez só.
                </h2>
                <p>
                  Cadastre o carro no painel e copie o anúncio para o Facebook.
                  O link identifica a ficha do veículo. Nesta demonstração, o
                  estoque editado fica no navegador onde você fez as alterações.
                </p>
                <p>
                  O cliente vê a parcela e o preço total, e pode encaminhar a
                  simulação no WhatsApp. Os pedidos de visita e pré-análise
                  ficam na lista de contatos.
                </p>
                <button class="btn primary" onClick={() => openTour(0)}>
                  Começar o tour <Play size={16} />
                </button>
              </div>
            </section>
          </Match>
          <Match when={route() === "/creditos"}>
            <section class="section wrap narrow">
              <h1>Créditos das fotos</h1>
              <p>
                Fotos ilustrativas do Wikimedia Commons, redimensionadas,
                convertidas para WebP e recortadas na exibição.
              </p>
              <ul class="credits">
                <For each={credits}>
                  {([title, author, license, url]) => (
                    <li>
                      <a
                        href={url}
                        class="text-link"
                        target="_blank"
                        rel="noopener"
                      >
                        {title}
                      </a>
                      <span>
                        {author} ·{" "}
                        <a
                          href={
                            license === "CC0 1.0"
                              ? "https://creativecommons.org/publicdomain/zero/1.0/"
                              : license === "CC BY 2.0"
                                ? "https://creativecommons.org/licenses/by/2.0/"
                                : "https://creativecommons.org/licenses/by-sa/4.0/"
                          }
                          target="_blank"
                          rel="noopener"
                        >
                          {license}
                        </a>
                      </span>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Match>
          <Match when={guides[route()]} keyed>
            {([title, copy]) => (
              <section class="section wrap narrow">
                <p class="eyebrow">Guia do comprador</p>
                <h1>{title}</h1>
                <div class="panel">
                  <p>{copy}</p>
                  <a class="text-link" href="#/estoque">
                    Consultar o estoque <ArrowRight size={17} />
                  </a>
                </div>
              </section>
            )}
          </Match>
          <Match when={true}>
            <section class="section wrap">
              <h1>Página indisponível</h1>
              <p>O veículo pode ter sido removido do estoque.</p>
              <a class="btn primary" href="#/estoque">
                Ver estoque <ArrowRight size={17} />
              </a>
            </section>
          </Match>
        </Switch>
      </main>
      <footer class="footer">
        <div class="wrap footer-grid">
          <div>
            <a class="logo" href="#/">
              <span class="logo-mark">
                <CarFront size={22} />
              </span>
              <span>
                Hamamatsu<strong>Motors</strong>
              </span>
            </a>
            <p>Seu próximo carro, sem complicação.</p>
            <ShopDetails />
            <a href="#/loja">
              Ver localização <ArrowUpRight size={14} />
            </a>
          </div>
          <div>
            <h3>Para compradores</h3>
            <a href="#/estoque">Estoque</a>
            <a href="#/vendidos">Vendidos</a>
            <a href="#/compramos">Compramos seu carro</a>
            <a href="#/avise-me">Avise-me</a>
            <a
              href={waLink(contactMessage)}
              target="_blank"
              rel="noopener"
              onClick={() => whatsapp("whatsapp", null, contactMessage)}
            >
              WhatsApp +81 90-0000-0000
            </a>
          </div>
          <div>
            <h3>Informações</h3>
            <For each={Object.entries(guides)}>
              {([path, [title]]) => <a href={"#" + path}>{title}</a>}
            </For>
            <a href="#/como-funciona">Como funciona para lojistas</a>
            <a href="#/creditos">Créditos das fotos</a>
            <span class="footer-note">
              Loja fictícia · Fotos ilustrativas · Demonstração
            </span>
          </div>
        </div>
      </footer>
      <div
        classList={{
          "tour-trigger": true,
          "above-sticky": !!current() && current().status !== "vendido",
        }}
      >
        <Show when={step() < 0}>
          <div class="demo-controls">
            <Show when={!route().startsWith("/painel")}>
              <label class="demo-style">
                Estilo
                <select
                  aria-label="Estilo da loja"
                  value={shopStyle().id}
                  onChange={(event) => {
                    setSpotlightId(null);
                    setData("shopStyle", event.currentTarget.value);
                  }}
                >
                  <For each={showroomStyles}>
                    {(item) => <option value={item.id}>{item.label}</option>}
                  </For>
                </select>
              </label>
            </Show>
            <button
              class="btn tour-button"
              aria-label="Começar o tour"
              onClick={() => openTour(0)}
            >
              <Play size={15} fill="currentColor" />
              <span>
                {data.tourSeen ? "Começar o tour" : "Tour da demonstração"}
              </span>
              <Show when={!data.tourSeen}>
                <small>2 min</small>
              </Show>
            </button>
          </div>
        </Show>
      </div>
      <Show when={step() >= 0}>
        <Show when={tourBox()}>
          {(box) => (
            <div
              class="tour-outline"
              style={{
                top: box().top + "px",
                left: box().left + "px",
                width: box().width + "px",
                height: box().height + "px",
              }}
            />
          )}
        </Show>
        <aside class="tour-panel panel" aria-label="Tour da demonstração">
          <div class="section-head">
            <p class="eyebrow">
              Tour · {step() + 1} / {intro.length}
            </p>
            <button
              class="icon-button"
              aria-label="Sair do tour"
              onClick={closeTour}
            >
              <X size={19} />
            </button>
          </div>
          <div class="tour-progress" aria-hidden="true">
            <span style={{ "--tour-progress": (step() + 1) / intro.length }} />
          </div>
          <div class="tour-caption">
            <h3>{intro[step()][2]}</h3>
            <p>{intro[step()][3]}</p>
          </div>
          <div class="button-row">
            <button
              class="btn secondary"
              disabled={step() === 0}
              onClick={() => openTour(step() - 1)}
            >
              <ChevronLeft size={17} /> Voltar
            </button>
            <button class="btn primary" onClick={() => openTour(step() + 1)}>
              {step() === intro.length - 1 ? "Concluir" : "Próximo"}{" "}
              <ChevronRight size={17} />
            </button>
          </div>
        </aside>
      </Show>
    </>
  );
}

function Catalog(props) {
  const [category, setCategory] = createSignal("");
  const [maxPrice, setPrice] = createSignal("");
  const [monthly, setMonthly] = createSignal("");
  const [maxKm, setKm] = createSignal("");
  const [minShaken, setShaken] = createSignal("");
  const [sort, setSort] = createSignal("asc");
  const advancedCount = () =>
    [maxPrice(), monthly(), maxKm(), minShaken()].filter(Boolean).length;
  const hasFilters = () => Boolean(category()) || advancedCount() > 0;
  const reset = () => {
    setCategory("");
    setPrice("");
    setMonthly("");
    setKm("");
    setShaken("");
    setSort("asc");
  };
  const filtered = () =>
    props.cars
      .filter(
        (car) =>
          (!category() || category() === car.category) &&
          (!maxPrice() || total(car) <= +maxPrice()) &&
          (!monthly() || payment(total(car)) <= +monthly()) &&
          (!maxKm() || car.km <= +maxKm()) &&
          (!minShaken() || shakenMonths(car) >= +minShaken()),
      )
      .sort((a, b) =>
        sort() === "asc" ? total(a) - total(b) : total(b) - total(a),
      );
  return (
    <section class="section wrap">
      <p class="eyebrow">Hamamatsu, Shizuoka</p>
      <h1>Estoque de veículos</h1>
      <p>
        Encontre um carro pelo preço total ou pela parcela que cabe no seu
        orçamento.
      </p>
      <div class="panel filters" data-tour="filters">
        <div class="chips" aria-label="Filtros rápidos">
          <button
            classList={{ chip: true, on: !hasFilters() }}
            aria-pressed={!hasFilters()}
            onClick={reset}
          >
            Todos
          </button>
          <For each={Object.entries(categories)}>
            {([value, label]) => (
              <button
                classList={{ chip: true, on: category() === value }}
                aria-pressed={category() === value}
                onClick={() => setCategory(category() === value ? "" : value)}
              >
                {label}
              </button>
            )}
          </For>
          <button
            classList={{ chip: true, on: monthly() === "10000" }}
            aria-pressed={monthly() === "10000"}
            onClick={() => setMonthly(monthly() === "10000" ? "" : "10000")}
          >
            Até ¥10 mil/mês
          </button>
        </div>
        <details class="advanced-filters" open={props.showFilters || undefined}>
          <summary>
            <SlidersHorizontal size={18} />
            <span>Filtros avançados</span>
            <Show when={advancedCount()}>
              <span class="filter-count">{advancedCount()} ativos</span>
            </Show>
            <ChevronDown class="filter-chevron" size={17} />
          </summary>
          <div class="filter-fields">
            <label>
              Preço total máximo (¥)
              <input
                type="number"
                min="0"
                placeholder="Qualquer valor"
                value={maxPrice()}
                onInput={(event) => setPrice(event.currentTarget.value)}
              />
            </label>
            <label>
              Parcela máxima (¥)
              <input
                type="number"
                min="0"
                placeholder="Qualquer valor"
                value={monthly()}
                onInput={(event) => setMonthly(event.currentTarget.value)}
              />
            </label>
            <label>
              Quilometragem máxima
              <input
                type="number"
                min="0"
                placeholder="Qualquer km"
                value={maxKm()}
                onInput={(event) => setKm(event.currentTarget.value)}
              />
            </label>
            <label>
              Shaken mínimo
              <select
                value={minShaken()}
                onChange={(event) => setShaken(event.currentTarget.value)}
              >
                <option value="">Qualquer validade</option>
                <option value="6">6 meses</option>
                <option value="12">1 ano</option>
                <option value="24">2 anos</option>
              </select>
            </label>
          </div>
        </details>
      </div>
      <div class="catalog-heading">
        <p aria-live="polite">
          {filtered().length} {filtered().length === 1 ? "veículo" : "veículos"}
        </p>
        <Show when={hasFilters()}>
          <button class="filter-reset" type="button" onClick={reset}>
            Limpar filtros
          </button>
        </Show>
        <label>
          Ordenar por{" "}
          <select
            value={sort()}
            onChange={(event) => setSort(event.currentTarget.value)}
          >
            <option value="asc">Menor preço</option>
            <option value="desc">Maior preço</option>
          </select>
        </label>
      </div>
      <Show
        when={filtered().length}
        fallback={
          <div class="panel">
            <p>Nenhum veículo com esses filtros.</p>
            <button class="btn secondary" onClick={reset}>
              Limpar filtros
            </button>{" "}
            <a class="text-link" href="#/avise-me">
              Avise-me
            </a>
          </div>
        }
      >
        <div class="card-grid">
          <For each={filtered()}>{(car) => <Card car={car} />}</For>
        </div>
      </Show>
      <p class="fine">
        Parcelas estimadas em 120 meses, sem entrada, à taxa demonstrativa de
        6,9% ao ano.
      </p>
    </section>
  );
}

function CarPage(props) {
  const car = () => props.car;
  const [selected, setSelected] = createSignal(0);
  const changePhoto = (direction) => {
    const count = car().photos.length;
    if (count > 1) setSelected((index) => (index + direction + count) % count);
  };
  const [down, setDown] = createSignal(0);
  const [term, setTerm] = createSignal(120);
  const [noVisa, setNoVisa] = createSignal(false);
  const [visit, setVisit] = createSignal(false);
  const isSold = () => car().status === "vendido";
  const monthly = () => payment(total(car()), down(), term(), noVisa());
  const terms = () =>
    "Preço total " +
    yen(total(car())) +
    ", entrada " +
    yen(down()) +
    ", " +
    term() +
    " parcelas estimadas de " +
    yen(monthly()) +
    ", taxa demonstrativa de " +
    annualRate(noVisa()).toLocaleString("pt-BR") +
    "% ao ano" +
    (noVisa() ? ", sem visto permanente." : ".");
  const interested = () =>
    "Olá! Tenho interesse no " +
    carName(car()) +
    " " +
    car().year +
    ". " +
    terms();
  const simulation = () =>
    "Olá! Gostaria de conversar sobre a simulação do " +
    carName(car()) +
    ". " +
    terms();
  const phoneButton = (message, type, label) => (
    <a
      class="btn whatsapp"
      href={props.waLink(message())}
      target="_blank"
      rel="noopener"
      onClick={() => props.whatsapp(type, car(), message())}
    >
      <MessageCircle size={19} />
      {label}
    </a>
  );
  createEffect(() => {
    if (!props.jump) return;
    const frame = requestAnimationFrame(() =>
      document.querySelector("#simulador")?.scrollIntoView(),
    );
    onCleanup(() => cancelAnimationFrame(frame));
  });
  return (
    <section class="section wrap detail">
      <a class="text-link back" href={isSold() ? "#/vendidos" : "#/estoque"}>
        <ChevronLeft size={18} />
        {isSold() ? "Voltar aos vendidos" : "Voltar ao estoque"}
      </a>
      <div class="section-head">
        <div>
          <p class="eyebrow">
            {categories[car().category]} · {car().year}
          </p>
          <h1>{carName(car())}</h1>
        </div>
        <Badge status={car().status} />
      </div>
      <div class="detail-grid">
        <div>
          <div class="detail-gallery">
            <div class="detail-photo" aria-label="Galeria do veículo">
              <CarImage
                src={car().photos[selected()]}
                alt={
                  carName(car()) +
                  (selected() === 0
                    ? " — vista principal"
                    : " — foto " + (selected() + 1))
                }
                eager
              />
              <Show when={car().photos.length > 1}>
                <span class="gallery-count" aria-live="polite">
                  {selected() + 1} / {car().photos.length} fotos
                </span>
                <button
                  class="gallery-arrow previous"
                  aria-label="Foto anterior"
                  onClick={() => changePhoto(-1)}
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  class="gallery-arrow next"
                  aria-label="Próxima foto"
                  onClick={() => changePhoto(1)}
                >
                  <ChevronRight size={22} />
                </button>
              </Show>
            </div>
            <Show when={car().photos.length > 1}>
              <div class="thumbs">
                <For each={car().photos}>
                  {(src, index) => (
                    <button
                      classList={{ selected: selected() === index() }}
                      aria-label={"Ver foto " + (index() + 1)}
                      aria-pressed={selected() === index()}
                      onClick={() => setSelected(index())}
                    >
                      <CarImage src={src} alt="" />
                    </button>
                  )}
                </For>
              </div>
            </Show>
            <p class="fine">Fotos ilustrativas do modelo.</p>
          </div>
          <div class="panel" data-tour="specs">
            <h2>Ficha do veículo</h2>
            <dl class="spec-table">
              <dt>Ano</dt>
              <dd>
                {car().year} · {era(car().year)}
              </dd>
              <dt>Equipamentos</dt>
              <dd>{car().features || "Consulte a loja"}</dd>
              <dt>Histórico de reparo</dt>
              <dd>{car().condition}</dd>
            </dl>
            <p class="warranty">
              <ShieldCheck size={19} /> {car().warranty}
            </p>
          </div>
        </div>
        <div class="detail-side">
          <dl class="detail-stats">
            <div>
              <CarFront size={19} />
              <dt>Categoria</dt>
              <dd>{categories[car().category]}</dd>
            </div>
            <div>
              <Gauge size={19} />
              <dt>Quilometragem</dt>
              <dd>{km(car().km)}</dd>
            </div>
            <div>
              <CalendarDays size={19} />
              <dt>Shaken</dt>
              <dd>{shakenLabel(car())}</dd>
            </div>
          </dl>
          <div class="panel price-box">
            <h2>Preço total</h2>
            <dl class="spec-table">
              <dt>Veículo</dt>
              <dd>{yen(car().price)}</dd>
              <dt>Shaken e documentação estimados</dt>
              <dd>{yen(car().fees)}</dd>
              <dt>Total estimado</dt>
              <dd>
                <strong>{yen(total(car()))}</strong>
              </dd>
            </dl>
          </div>
          <Show
            when={!isSold()}
            fallback={
              <div class="panel">
                <h2>Este carro foi vendido</h2>
                <a class="btn primary" href="#/avise-me">
                  Avise-me quando chegar outro <ArrowRight size={17} />
                </a>
              </div>
            }
          >
            <div class="simulator" id="simulador" data-tour="simulator">
              <p class="eyebrow light">Simulador de parcela</p>
              <div class="sim-amount" aria-live="polite">
                {yen(monthly())}
                <span>/mês</span>
              </div>
              <p class="sim-rate">
                Taxa demonstrativa de{" "}
                {annualRate(noVisa()).toLocaleString("pt-BR")}% ao ano
              </p>
              <label class="range-label">
                <span>
                  Entrada <b>{yen(down())}</b>
                </span>
                <input
                  type="range"
                  min="0"
                  max={total(car())}
                  step="1"
                  value={down()}
                  onInput={(event) => setDown(+event.currentTarget.value)}
                  onChange={props.trackSimulation}
                />
              </label>
              <label class="range-label">
                <span>
                  Prazo <b>{term()} meses</b>
                </span>
                <input
                  type="range"
                  min="12"
                  max={noVisa() ? 60 : 120}
                  value={term()}
                  onInput={(event) => setTerm(+event.currentTarget.value)}
                  onChange={props.trackSimulation}
                />
              </label>
              <label class="toggle-label">
                <input
                  type="checkbox"
                  checked={noVisa()}
                  onChange={(event) => {
                    setNoVisa(event.currentTarget.checked);
                    if (noVisa()) setTerm(Math.min(term(), 60));
                    props.trackSimulation();
                  }}
                />
                Simular sem visto permanente
              </label>
              <p class="sim-rate">
                Estimativa para demonstração. Condições sujeitas à análise.
              </p>
              <div data-tour="contact">
                {phoneButton(
                  simulation,
                  "simulacao",
                  "Enviar simulação no WhatsApp",
                )}
              </div>
            </div>
            <div data-tour="visit">
              <button
                class="btn secondary full"
                aria-expanded={visit()}
                onClick={() => setVisit(!visit())}
              >
                <CalendarDays size={18} /> Agendar visita{" "}
                <ChevronDown size={16} />
              </button>
              <Show when={visit()}>
                <div class="panel visit-form">
                  <LeadForm
                    type="visita"
                    car={car()}
                    add={props.addLead}
                    submit="Solicitar visita"
                  >
                    <label>
                      Data
                      <input name="Data" type="date" required />
                    </label>
                    <label>
                      Horário
                      <input
                        name="Horário"
                        type="time"
                        min="09:00"
                        max="19:00"
                        required
                      />
                    </label>
                  </LeadForm>
                </div>
              </Show>
            </div>
            <div class="sticky-car">
              <div>
                <small>Parcela estimada</small>
                <strong>
                  {yen(monthly())}
                  <span>/mês</span>
                </strong>
              </div>
              {phoneButton(
                interested,
                "whatsapp",
                "Tenho interesse neste carro",
              )}
            </div>
          </Show>
        </div>
      </div>
    </section>
  );
}

render(() => <App />, document.getElementById("root"));
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
