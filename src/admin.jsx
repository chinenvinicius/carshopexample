import { createSignal, For, Show } from "solid-js";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  Clipboard,
  LayoutDashboard,
  MessageCircle,
  Plus,
  RotateCcw,
} from "lucide-solid";
import {
  categories,
  statuses,
  leadTypes,
  leadStages,
  yen,
  km,
  carName,
  shakenDate,
  shakenDays,
  shakenLabel,
  payment,
} from "./data";

const imageData = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ownerLinks = [
  ["/painel", "Visão geral", LayoutDashboard],
  ["/painel/estoque", "Estoque", CarFront],
  ["/painel/shaken", "Shaken", CalendarDays],
  ["/painel/contatos", "Contatos", MessageCircle],
  ["/painel/anuncios", "Anúncios", Clipboard],
];

function shakenStatus(car) {
  const days = shakenDays(car);
  if (days === null) return "sem-data";
  if (days < 0) return "vencido";
  return days <= 60 ? "proximo" : "valido";
}

const shakenStates = {
  vencido: "Vencido",
  proximo: "Vence em até 60 dias",
  "sem-data": "Sem data",
  valido: "Em dia",
};

export function Admin(props) {
  const [stockQuery, setStockQuery] = createSignal("");
  const [leadFilter, setLeadFilter] = createSignal("");
  const listed = () =>
    props.data.cars.filter((car) => car.status !== "vendido");
  const due = () =>
    listed().filter((car) => shakenStatus(car) !== "valido").length;
  const newLeads = () =>
    props.data.leads.filter((lead) => lead.status === "novo").length;
  const [editing, setEditing] = createSignal(null);
  const [editorKey, setEditorKey] = createSignal(0);
  const [shareId, setShareId] = createSignal("");
  const [notice, setNotice] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [copied, setCopied] = createSignal(false);
  const edit = (car) => {
    setEditing(car);
    setEditorKey((key) => key + 1);
    setNotice("");
    if (car) location.hash = "/painel/cadastro";
    if (car)
      requestAnimationFrame(() =>
        document.querySelector("#cadastro")?.scrollIntoView({ block: "start" }),
      );
  };
  const patch = (id, change) =>
    props.setData("cars", (car) => car.id === id, change);
  const save = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const old = editing();
    const fields = new FormData(form);
    const files = fields.getAll("photos").filter((file) => file.size);
    setNotice("");
    if (
      files.length > 4 ||
      files.some(
        (file) =>
          file.size > 600_000 ||
          !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
            file.type,
          ),
      )
    ) {
      return setNotice(
        "Escolha até 4 fotos JPG, PNG, WebP ou GIF de até 600 KB cada.",
      );
    }
    setBusy(true);
    try {
      const photos = files.length
        ? await Promise.all(files.map(imageData))
        : fields.has("removePhotos")
          ? []
          : old?.photos || [];
      const car = {
        id: old?.id || crypto.randomUUID(),
        createdAt: old?.createdAt || new Date().toISOString(),
        photos,
      };
      for (const key of [
        "brand",
        "model",
        "category",
        "status",
        "features",
        "warranty",
        "condition",
      ])
        car[key] = fields.get(key).trim();
      for (const key of ["year", "km", "price", "fees"])
        car[key] = Number(fields.get(key));
      car.shakenExpiry = fields.get("shakenExpiry");
      if (!car.brand || !car.model || !car.warranty || !car.condition)
        return setNotice("Preencha marca, modelo, garantia e histórico.");
      if (!props.saveCar(car))
        return setNotice(
          "Armazenamento local cheio ou indisponível. Use fotos menores ou libere espaço no navegador.",
        );
      edit(null);
      setNotice("Carro salvo. O estoque foi atualizado.");
    } catch {
      setNotice("Não foi possível ler as fotos. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };
  const remove = (car) => {
    if (!confirm("Excluir " + carName(car) + " do estoque desta demonstração?"))
      return;
    props.setData("cars", (cars) => cars.filter((item) => item.id !== car.id));
    if (editing()?.id === car.id) edit(null);
  };
  const shareCar = () =>
    props.data.cars.find((car) => car.id === shareId()) ||
    props.data.cars.find((car) => car.status === "disponivel") ||
    props.data.cars[0];
  const shareText = () => {
    const car = shareCar();
    if (!car) return "";
    const total = car.price + car.fees;
    return [
      carName(car).toLocaleUpperCase("pt-BR") +
        " " +
        car.year +
        " — " +
        statuses[car.status].toLocaleUpperCase("pt-BR"),
      "🚗 " + km(car.km) + " · " + categories[car.category],
      "📅 Shaken: " + shakenLabel(car),
      "💴 Preço total: " + yen(total),
      "🛡️ " + car.warranty,
      car.status === "vendido"
        ? "Veículo vendido."
        : "💬 Financiamento sob análise, inclusive sem visto permanente. A partir de " +
          yen(payment(total)) +
          "/mês (estimativa em 120 meses).",
      "📍 Hamamatsu, Shizuoka · Atendimento em português",
      new URL("#/carro/" + car.id, location.href).href,
    ].join("\n");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText());
      setCopied(true);
    } catch {
      document.querySelector("#texto-facebook")?.select();
    }
  };
  return (
    <section class="section wrap admin">
      <div class="section-head">
        <div>
          <p class="eyebrow">Modo demonstração</p>
          <h1>Painel do lojista</h1>
          <p>
            Organize o estoque, acompanhe os contatos e confira os prazos de
            shaken.
          </p>
        </div>
        <button
          class="btn secondary"
          onClick={() => {
            if (
              confirm(
                "Restaurar a demonstração e apagar todas as alterações deste navegador?",
              )
            ) {
              edit(null);
              setShareId("");
              setCopied(false);
              props.reset();
            }
          }}
        >
          <RotateCcw size={17} /> Restaurar demonstração
        </button>
      </div>
      <nav class="owner-nav" aria-label="Menu do lojista">
        <For each={ownerLinks}>
          {([path, label, Icon]) => (
            <a
              classList={{ active: props.route === path }}
              href={"#" + path}
              aria-current={props.route === path ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
            </a>
          )}
        </For>
      </nav>
      <Show when={props.route === "/painel"}>
        <div class="owner-overview">
          <div class="section-head">
            <h2>Visão geral</h2>
            <a
              class="btn primary"
              href="#/painel/cadastro"
              onClick={() => edit(null)}
            >
              <Plus size={18} /> Cadastrar carro
            </a>
          </div>
          <div class="owner-metrics">
            <a class="panel owner-metric" href="#/painel/estoque">
              <CarFront size={20} />
              <strong>{listed().length}</strong>
              <span>Carros no estoque</span>
              <ArrowRight size={16} />
            </a>
            <a class="panel owner-metric" href="#/painel/shaken">
              <CalendarDays size={20} />
              <strong>{due()}</strong>
              <span>Shaken para conferir</span>
              <ArrowRight size={16} />
            </a>
            <a class="panel owner-metric" href="#/painel/contatos">
              <MessageCircle size={20} />
              <strong>{newLeads()}</strong>
              <span>Novos contatos</span>
              <ArrowRight size={16} />
            </a>
          </div>
          <div class="panel owner-activity">
            <h3>Atividade do catálogo</h3>
            <span>
              <b>{props.data.stats.simulations}</b> simulações
            </span>
            <span>
              <b>{props.data.stats.whatsapp}</b> cliques no WhatsApp
            </span>
          </div>
          <p class="fine">Dados de demonstração salvos neste navegador.</p>
        </div>
      </Show>
      <Show when={props.route === "/painel/shaken"}>
        <ShakenManager cars={listed()} saveCar={props.saveCar} />
      </Show>
      <Show when={props.route === "/painel/cadastro"}>
        <div class="panel admin-block" id="cadastro" data-tour="editor">
          <h2>{editing() ? "Editar carro" : "Cadastrar carro"}</h2>
          <p>Aqui você cadastra um carro em 2 minutos.</p>
          <For each={[editorKey()]}>
            {() => (
              <form class="form-grid" onSubmit={save}>
                <label>
                  Marca
                  <input
                    name="brand"
                    required
                    maxlength="50"
                    value={editing()?.brand || ""}
                  />
                </label>
                <label>
                  Modelo
                  <input
                    name="model"
                    required
                    maxlength="60"
                    value={editing()?.model || ""}
                  />
                </label>
                <label>
                  Ano
                  <input
                    name="year"
                    type="number"
                    min="1926"
                    max="2027"
                    required
                    value={editing()?.year || ""}
                  />
                </label>
                <label>
                  Quilometragem
                  <input
                    name="km"
                    type="number"
                    min="0"
                    required
                    value={editing()?.km ?? ""}
                  />
                </label>
                <label>
                  Preço do veículo (¥)
                  <input
                    name="price"
                    type="number"
                    min="1"
                    required
                    value={editing()?.price || ""}
                  />
                </label>
                <label>
                  Shaken e documentação (¥)
                  <input
                    name="fees"
                    type="number"
                    min="0"
                    required
                    value={editing()?.fees ?? 0}
                  />
                </label>
                <label>
                  Vencimento do shaken
                  <input
                    name="shakenExpiry"
                    type="date"
                    required
                    value={editing() ? shakenDate(editing()) : ""}
                  />
                </label>
                <label>
                  Categoria
                  <select name="category" value={editing()?.category || "kei"}>
                    <For each={Object.entries(categories)}>
                      {([key, name]) => <option value={key}>{name}</option>}
                    </For>
                  </select>
                </label>
                <label>
                  Disponibilidade
                  <select
                    name="status"
                    value={editing()?.status || "disponivel"}
                  >
                    <For each={Object.entries(statuses)}>
                      {([key, name]) => <option value={key}>{name}</option>}
                    </For>
                  </select>
                </label>
                <label>
                  Equipamentos
                  <input
                    name="features"
                    maxlength="160"
                    value={editing()?.features || ""}
                  />
                </label>
                <label>
                  Garantia
                  <input
                    name="warranty"
                    required
                    maxlength="120"
                    placeholder="Ex.: 3 meses para motor e câmbio"
                    value={editing()?.warranty || ""}
                  />
                </label>
                <label>
                  Histórico de reparo
                  <input
                    name="condition"
                    required
                    maxlength="180"
                    placeholder="Ex.: sem reparo estrutural informado"
                    value={editing()?.condition || ""}
                  />
                </label>
                <label class="wide">
                  Fotos opcionais
                  <input
                    name="photos"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                  />
                  <small>
                    Até 4 fotos de 600 KB. Novas fotos substituem as atuais.
                  </small>
                </label>
                <Show when={editing()?.photos.length}>
                  <label class="toggle-label wide">
                    <input type="checkbox" name="removePhotos" /> Remover fotos
                    atuais
                  </label>
                </Show>
                <div class="button-row wide">
                  <button class="btn primary" type="submit" disabled={busy()}>
                    <Plus size={18} />
                    {editing() ? "Salvar alterações" : "Cadastrar carro"}
                  </button>
                  <Show when={editing()}>
                    <button
                      class="btn secondary"
                      type="button"
                      onClick={() => edit(null)}
                    >
                      Cancelar
                    </button>
                  </Show>
                </div>
              </form>
            )}
          </For>
          <Show when={notice()}>
            <p role="status">{notice()}</p>
          </Show>
        </div>
      </Show>
      <Show when={props.route === "/painel/estoque"}>
        <div class="panel admin-block" data-tour="stock">
          <div class="section-head">
            <h2>Gerenciar estoque</h2>
            <a
              class="btn primary"
              href="#/painel/cadastro"
              onClick={() => edit(null)}
            >
              <Plus size={18} /> Cadastrar carro
            </a>
          </div>
          <p>Toque em uma situação para atualizar o catálogo imediatamente.</p>
          <label class="owner-filter">
            Buscar carro
            <input
              type="search"
              placeholder="Marca, modelo ou ano"
              value={stockQuery()}
              onInput={(event) => setStockQuery(event.currentTarget.value)}
            />
          </label>
          <For
            each={props.data.cars.filter((car) =>
              (carName(car) + " " + car.year)
                .toLocaleLowerCase("pt-BR")
                .includes(stockQuery().trim().toLocaleLowerCase("pt-BR")),
            )}
            fallback={<p>Nenhum carro encontrado.</p>}
          >
            {(car) => (
              <div class="admin-row">
                <div>
                  <a class="text-link" href={"#/carro/" + car.id}>
                    {carName(car)} <ArrowUpRight size={14} />
                  </a>
                  <small>
                    {car.year} · {yen(car.price + car.fees)} ·{" "}
                    {props.data.stats.views[car.id] || 0} visualizações
                  </small>
                </div>
                <div class="status-buttons">
                  <For each={Object.entries(statuses)}>
                    {([key, name]) => (
                      <button
                        classList={{ chip: true, on: car.status === key }}
                        aria-pressed={car.status === key}
                        onClick={() => patch(car.id, { status: key })}
                      >
                        {name}
                      </button>
                    )}
                  </For>
                </div>
                <div class="row-actions">
                  <button class="btn secondary" onClick={() => edit(car)}>
                    Editar
                  </button>
                  <button class="btn danger" onClick={() => remove(car)}>
                    Excluir
                  </button>
                </div>
              </div>
            )}
          </For>
          <p>
            <a href="#/estoque" class="text-link">
              Abrir estoque
            </a>{" "}
            ·{" "}
            <a href="#/vendidos" class="text-link">
              Abrir vendidos
            </a>
          </p>
        </div>
      </Show>
      <Show when={props.route === "/painel/contatos"}>
        <div class="panel admin-block" data-tour="inbox">
          <h2>Caixa de contatos</h2>
          <p>Os pedidos e cliques do site aparecem aqui.</p>
          <label class="owner-filter">
            Filtrar por situação
            <select
              value={leadFilter()}
              onChange={(event) => setLeadFilter(event.currentTarget.value)}
            >
              <option value="">Todos os contatos</option>
              <For each={Object.entries(leadStages)}>
                {([key, label]) => <option value={key}>{label}</option>}
              </For>
            </select>
          </label>
          <For
            each={props.data.leads.filter(
              (lead) => !leadFilter() || lead.status === leadFilter(),
            )}
            fallback={<p>Nenhum contato registrado.</p>}
          >
            {(lead) => (
              <div class="admin-row lead-row">
                <div>
                  <b>{lead.name || "Contato via WhatsApp"}</b>{" "}
                  <span class="category">{leadTypes[lead.type]}</span>
                  <small>
                    {[
                      lead.car,
                      lead.phone,
                      new Date(lead.createdAt).toLocaleDateString("pt-BR"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                  <p>{lead.details}</p>
                </div>
                <label>
                  Situação
                  <select
                    aria-label={
                      "Situação de " + (lead.name || leadTypes[lead.type])
                    }
                    value={lead.status}
                    onChange={(event) =>
                      props.setData(
                        "leads",
                        (item) => item.id === lead.id,
                        "status",
                        event.currentTarget.value,
                      )
                    }
                  >
                    <For each={Object.entries(leadStages)}>
                      {([key, name]) => <option value={key}>{name}</option>}
                    </For>
                  </select>
                </label>
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={props.route === "/painel/anuncios"}>
        <div class="panel admin-block" data-tour="share">
          <h2>Compartilhar no Facebook</h2>
          <p>Escolha um carro e copie o anúncio para publicar no grupo.</p>
          <Show
            when={shareCar()}
            fallback={<p>Cadastre um carro para gerar um anúncio.</p>}
          >
            <label>
              Carro
              <select
                value={shareCar().id}
                onChange={(event) => {
                  setShareId(event.currentTarget.value);
                  setCopied(false);
                }}
              >
                <For each={props.data.cars}>
                  {(car) => (
                    <option value={car.id}>
                      {carName(car)} · {statuses[car.status]}
                    </option>
                  )}
                </For>
              </select>
            </label>
            <label>
              Texto do anúncio
              <textarea
                id="texto-facebook"
                rows="8"
                readonly
                value={shareText()}
              />
            </label>
            <button class="btn primary" onClick={copy}>
              <Clipboard size={17} />
              {copied() ? "Texto copiado" : "Copiar texto"}
            </button>
          </Show>
        </div>
      </Show>
    </section>
  );
}

function ShakenManager(props) {
  const [filter, setFilter] = createSignal("");
  const [message, setMessage] = createSignal("");
  const vehicles = () =>
    props.cars
      .filter((car) => !filter() || shakenStatus(car) === filter())
      .sort(
        (a, b) => (shakenDays(a) ?? Infinity) - (shakenDays(b) ?? Infinity),
      );
  const save = (event, car) => {
    event.preventDefault();
    const expiry = new FormData(event.currentTarget).get("expiry");
    if (!expiry) return;
    setMessage(
      props.saveCar({ ...car, shakenExpiry: expiry })
        ? "Validade atualizada para " + carName(car) + "."
        : "Não foi possível salvar a data neste navegador.",
    );
  };
  return (
    <section class="panel admin-block">
      <h2>Gestão de shaken</h2>
      <p>
        Confira os vencimentos do estoque ativo. Depois da renovação, informe a
        nova data do documento.
      </p>
      <label class="owner-filter">
        Filtrar por prazo
        <select
          value={filter()}
          onChange={(event) => setFilter(event.currentTarget.value)}
        >
          <option value="">Todos os prazos</option>
          <For each={Object.entries(shakenStates)}>
            {([key, label]) => <option value={key}>{label}</option>}
          </For>
        </select>
      </label>
      <p class="owner-notice" role="status">
        {message()}
      </p>
      <For each={vehicles()} fallback={<p>Nenhum veículo com este prazo.</p>}>
        {(car) => (
          <div class="shaken-row">
            <div>
              <a class="text-link" href={"#/carro/" + car.id}>
                {carName(car)} <ArrowUpRight size={14} />
              </a>
              <p>
                <span class={"shaken-status " + shakenStatus(car)}>
                  {shakenStates[shakenStatus(car)]}
                </span>{" "}
                <small>
                  • {shakenLabel(car)}
                  {shakenDate(car) && !car.shakenExpiry
                    ? " · data estimada"
                    : ""}
                </small>
              </p>
            </div>
            <form class="shaken-form" onSubmit={(event) => save(event, car)}>
              <label>
                Data de vencimento
                <input
                  aria-label={"Vencimento do shaken de " + carName(car)}
                  name="expiry"
                  type="date"
                  required
                  value={shakenDate(car)}
                />
              </label>
              <button class="btn secondary" type="submit">
                Salvar data
              </button>
            </form>
          </div>
        )}
      </For>
    </section>
  );
}
