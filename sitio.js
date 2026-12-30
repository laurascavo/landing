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

  const actual = () => proyectos.find((p) => `#${p.id}` === location.hash);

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
    const el = p ? crear("a", { href: `#${p.id}` }) : crear("div");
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

  function mostrar() {
    const p = actual();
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
      const [archivo, ancho, alto] = foto;
      const serie = archivo.includes("/") ? archivo.split("/")[0] : "";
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

  // Al volver al mosaico se retoma el punto donde estaba la página.
  history.scrollRestoration = "manual";
  let alturaMosaico = 0;
  addEventListener("hashchange", () => {
    if (vista.querySelector(".mosaico")) alturaMosaico = scrollY;
    mostrar();
    cerrarEnCelular();
    scrollTo(0, actual() ? 0 : alturaMosaico);
    vista.focus({ preventScroll: true });
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest('a[href^="#"]')) cerrarEnCelular();
  });
  mostrar();
})();
