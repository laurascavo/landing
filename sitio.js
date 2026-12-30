// Dirección del enlace "email contact", común a las dos secciones.
const EMAIL = "";

(() => {
  const seccion = document.body.dataset.seccion;
  const menu = document.getElementById("menu");
  const vista = document.getElementById("proyecto");
  const proyectos = GRUPOS.flatMap((g) => g.proyectos || [g]);
  const fotosDe = (p) => FOTOS[p.id] || [];

  const crear = (etiqueta, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(etiqueta), props);
    el.append(...hijos);
    return el;
  };

  const celular = matchMedia("(max-width: 768px)");
  const desplegables = [];
  const enlace = (p) => crear("a", { href: `#${p.id}`, textContent: p.nombre });
  GRUPOS.forEach((grupo, i) => {
    if (!grupo.proyectos) {
      menu.append(crear("h2", {}, enlace(grupo)));
      return;
    }
    const lista = crear("ul", { id: `grupo-${i}` });
    grupo.proyectos.forEach((p) => lista.append(crear("li", {}, enlace(p))));

    const boton = crear("button", { type: "button", textContent: grupo.titulo });
    boton.setAttribute("aria-controls", lista.id);
    const abrir = (abierta) => {
      lista.hidden = !abierta;
      boton.setAttribute("aria-expanded", abierta);
    };
    boton.addEventListener("click", () => abrir(lista.hidden));
    menu.append(crear("h2", {}, boton), lista);
    desplegables.push(abrir);
  });

  menu.append(
    crear("h2", {}, EMAIL ? crear("a", { href: `mailto:${EMAIL}`, textContent: "email contact" }) : "email contact")
  );

  // "#editorial/ctl" es la serie "ctl" del proyecto "editorial".
  const [idActual, serieActual] = [0, 1].map((i) => () => location.hash.slice(1).split("/")[i]);
  const actual = () => proyectos.find((p) => p.id === idActual());
  const serieDe = ([archivo]) => (archivo.includes("/") ? archivo.split("/")[0] : "");

  // Las secciones arrancan cerradas y solo se abren con un click en su título.
  // En celular se cierran al elegir un proyecto, para que la foto quede a la vista.
  const cerrarMenu = () => desplegables.forEach((abrir) => abrir(false));
  const cerrarEnCelular = () => celular.matches && cerrarMenu();
  cerrarMenu();

  const imagen = (p, [archivo, ancho, alto], props) =>
    crear("img", { width: ancho, height: alto, ...props, src: `../photos/${seccion}/${p.id}/${archivo}` });
  const mini = (p, [archivo, ...medidas], props) =>
    imagen(p, [archivo.replace(/[^/]+$/, "mini/$&"), ...medidas], props);

  // Mosaico de ingreso: todas las fotos de la página mezcladas. El orden cambia en cada visita,
  // pero se mantiene al volver desde un proyecto. Lo que no tiene fotos aporta bloques grises.
  const RATIOS_GRISES = [3 / 2, 2 / 3, 3 / 2, 4 / 5];
  const gris = (i) => ({ ratio: RATIOS_GRISES[i % RATIOS_GRISES.length] });
  const mezclar = (lista) => {
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  };
  const piezas = mezclar(
    proyectos.length
      ? proyectos.flatMap((p, i) =>
          fotosDe(p).length
            ? fotosDe(p).map((foto) => ({ p, foto, ratio: foto[1] / foto[2] }))
            : [{ p, ...gris(2 * i) }, { p, ...gris(2 * i + 1) }]
        )
      : Array.from({ length: 20 }, (_, i) => gris(i))
  );
  const sumaRatios = piezas.reduce((suma, x) => suma + x.ratio, 0);

  const crearPieza = ({ p, foto, ratio }) => {
    const destino = p && (p.editoriales && foto ? `${p.id}/${serieDe(foto)}` : p.id);
    const el = p ? crear("a", { href: `#${destino}` }) : crear("div");
    if (foto) el.append(mini(p, foto, { alt: p.nombre, loading: "lazy" }));
    else if (p) el.setAttribute("aria-label", p.nombre);
    el.className = foto ? "pieza" : "pieza gris";
    el.style.flexGrow = ratio;
    el.style.aspectRatio = ratio;
    return el;
  };

  // Reparte las piezas en filas de ancho completo y alto parecido (alrededor de 200 px, 130 en celular).
  let cantidadFilas = 0;
  const armarMosaico = (mosaico) => {
    const alto = celular.matches ? 130 : 200;
    const filas = Math.max(1, Math.round((sumaRatios * alto) / mosaico.clientWidth));
    if (filas === cantidadFilas && mosaico.children.length) return;
    cantidadFilas = filas;
    const reparto = Array.from({ length: filas }, () => []);
    let recorrido = 0;
    for (const pieza of piezas) {
      reparto[Math.floor(((recorrido + pieza.ratio / 2) / sumaRatios) * filas)].push(pieza);
      recorrido += pieza.ratio;
    }
    mosaico.replaceChildren(
      ...reparto.filter((f) => f.length).map((f) => crear("div", { className: "fila" }, ...f.map(crearPieza)))
    );
  };
  addEventListener("resize", () => {
    const mosaico = vista.querySelector(".mosaico");
    if (mosaico) armarMosaico(mosaico);
  });

  // Pantallas de un editorial: una horizontal o dos verticales. Una vertical suelta
  // se completa con la vertical siguiente, igual que en .fotos.
  const armarPantallas = (fotos) => {
    const pantallas = [];
    let suelta = null;
    for (const foto of fotos) {
      if (foto[1] > foto[2]) pantallas.push([foto]);
      else if (suelta) {
        suelta.push(foto);
        suelta = null;
      } else pantallas.push((suelta = [foto]));
    }
    return pantallas;
  };

  const FLECHA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

  const crearEditorial = (p, { serie, nombre }, orden) => {
    const fotos = fotosDe(p).filter((f) => serieDe(f) === serie);
    const pantallas = armarPantallas(fotos);
    const tira = crear("div", { className: "tira", tabIndex: 0 });
    tira.setAttribute("role", "group");
    tira.setAttribute("aria-label", `${nombre}, photos`);
    pantallas.forEach((pantalla, i) => {
      const el = crear("div", { className: pantalla.length === 1 && pantalla[0][1] <= pantalla[0][2] ? "pantalla sola" : "pantalla" });
      pantalla.forEach((foto) => {
        const img = imagen(p, foto, {
          alt: `${nombre}, photo ${fotos.indexOf(foto) + 1} of ${fotos.length}`,
          loading: orden === 0 && i === 0 ? "eager" : "lazy",
          draggable: false,
        });
        img.style.flexGrow = foto[1] / foto[2];
        el.append(img);
      });
      tira.append(el);
    });

    const flecha = (lado, etiqueta) => {
      const boton = crear("button", { type: "button", className: `flecha ${lado}`, innerHTML: FLECHA });
      boton.setAttribute("aria-label", etiqueta);
      return boton;
    };
    const anterior = flecha("izquierda", "Previous photos");
    const siguiente = flecha("derecha", "Next photos");
    const marco = crear("div", { className: "marco" }, tira, anterior, siguiente);

    const posicion = () => Math.round(tira.scrollLeft / tira.clientWidth);
    const mover = (paso) => tira.scrollTo({ left: (posicion() + paso) * tira.clientWidth });
    const actualizar = () => {
      anterior.hidden = posicion() <= 0;
      siguiente.hidden = posicion() >= pantallas.length - 1;
    };
    anterior.addEventListener("click", () => mover(-1));
    siguiente.addEventListener("click", () => mover(1));
    tira.addEventListener("scroll", actualizar, { passive: true });

    // La flecha del lado del mouse aparece al moverlo y se va cuando queda quieto.
    let quieto;
    marco.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const { left, width } = marco.getBoundingClientRect();
      marco.dataset.lado = e.clientX < left + width / 2 ? "izquierda" : "derecha";
      clearTimeout(quieto);
      if (!e.target.closest(".flecha")) quieto = setTimeout(() => delete marco.dataset.lado, 1800);
    });
    marco.addEventListener("pointerleave", () => delete marco.dataset.lado);

    siguiente.hidden = pantallas.length < 2;
    anterior.hidden = true;
    const el = crear("section", { className: "editorial" }, crear("h2", { textContent: nombre }), marco);
    el.dataset.serie = serie;
    return el;
  };

  function mostrar() {
    const p = actual();
    document.documentElement.classList.toggle("por-pantalla", Boolean(p && p.editoriales));
    menu.querySelectorAll("a").forEach((a) => {
      if (p && a.hash === `#${p.id}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = `${p ? p.nombre : seccion}, laura scavo`;

    if (!p) {
      const mosaico = crear("div", { className: "mosaico" });
      vista.replaceChildren(crear("h1", { className: "oculto", textContent: seccion }), mosaico);
      armarMosaico(mosaico);
      return;
    }

    if (p.editoriales) {
      vista.replaceChildren(
        crear("h1", { className: "oculto", textContent: p.nombre }),
        ...p.editoriales.map((e, i) => crearEditorial(p, e, i))
      );
      return;
    }

    const titulo = crear("h1", {}, crear("strong", { textContent: p.nombre }));
    if (p.tipo) {
      const separador = crear("strong", { textContent: " I " });
      separador.setAttribute("aria-hidden", "true");
      titulo.append(separador, p.tipo);
    }

    // Horizontales a todo el ancho y verticales de a dos por fila (ver .fotos en estilo.css).
    // Cada serie, que es una subcarpeta ("ctl/01.jpg"), arma sus pares por separado.
    const fotos = fotosDe(p);
    const series = new Map();
    fotos.forEach((foto, i) => {
      const [, ancho, alto] = foto;
      const serie = serieDe(foto);
      if (!series.has(serie)) series.set(serie, crear("div", { className: "fotos" }));
      series.get(serie).append(
        imagen(p, foto, {
          className: ancho > alto ? "horizontal" : "vertical",
          alt: `${p.nombre}, photo ${i + 1} of ${fotos.length}`,
          loading: i < 2 ? "eager" : "lazy",
        })
      );
    });
    vista.replaceChildren(titulo, ...(fotos.length ? series.values() : [crear("div", { className: "pendiente" })]));
  }

  const irASerie = () => {
    const el = [...vista.querySelectorAll(".editorial")].find((e) => e.dataset.serie === serieActual());
    if (el) el.scrollIntoView({ behavior: "instant" });
  };

  // Al volver al mosaico se retoma el punto donde estaba la página.
  history.scrollRestoration = "manual";
  let alturaMosaico = 0;
  addEventListener("hashchange", () => {
    if (vista.querySelector(".mosaico")) alturaMosaico = scrollY;
    mostrar();
    cerrarEnCelular();
    scrollTo(0, actual() ? 0 : alturaMosaico);
    irASerie();
    vista.focus({ preventScroll: true });
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest('a[href^="#"]')) cerrarEnCelular();
  });
  mostrar();
  irASerie();
})();
