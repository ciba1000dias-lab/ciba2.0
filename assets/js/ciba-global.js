
// CIBA · SISTEMA GLOBAL
// Navegación principal y buscador ancestral.

(() => {
  'use strict';

  if (window.__CIBA_GLOBAL_INICIADO__) return;
  window.__CIBA_GLOBAL_INICIADO__ = true;

  const RAIZ = new URL('../../', import.meta.url);
  const RUTA_CATALOGO = new URL('data/catalogo.json', RAIZ);
  const RUTA_ALIMENTOS = new URL('assets/data/alimentos-busqueda.json', RAIZ);
  const RUTA_CSS = new URL('../css/ciba-global.css?v=20261122-01', import.meta.url);

  let catalogo = null;
  let alimentos = null;
  let menuAbierto = false;
  let transicionActiva = false;

  // CIBA · selector universal de idiomas (10 ediciones y estados transparentes).
  const idiomasCiba = [
    {code:"es",name:"Español",native:"Español",path:"index.html",state:"Edición principal"},
    {code:"en",name:"Inglés",native:"English",path:"en/index.html",state:"Portada localizada"},
    {code:"pt",name:"Portugués",native:"Português",path:"pt/index.html",state:"Portada localizada"},
    {code:"fr",name:"Francés",native:"Français",path:"fr/index.html",state:"Portada localizada · revisión lingüística pendiente"},
    {code:"ru",name:"Ruso",native:"Русский",path:"ru/index.html",state:"Portada localizada · revisión lingüística pendiente"},
    {code:"ht",name:"Criollo haitiano",native:"Kreyòl ayisyen",path:"ht/index.html",state:"Portada localizada · revisión lingüística pendiente"},
    {code:"ar",name:"Árabe",native:"العربية",path:"ar/index.html",state:"Portada localizada · revisión lingüística pendiente"},
    {code:"qu",name:"Quechua sureño",native:"Runasimi · Cusco-Collao",path:"qu/index.html",state:"Edición piloto bilingüe · revisión comunitaria pendiente"},
    {code:"gn",name:"Guaraní paraguayo",native:"Avañe’ẽ",path:"gn/index.html",state:"Edición piloto bilingüe · revisión comunitaria pendiente"},
    {code:"nah",name:"Náhuatl de la Huasteca",native:"Nawatlahtolli",path:"nah/index.html",state:"Edición piloto bilingüe · revisión comunitaria pendiente"}
  ];
  const textosSelectorIdiomas = {
    es:{menu:"Idioma",boton:"Idioma",aria:"Selector de idioma"},
    en:{menu:"Language",boton:"Language",aria:"Language selector"},
    pt:{menu:"Idioma",boton:"Idioma",aria:"Seletor de idioma"},
    fr:{menu:"Langue",boton:"Langue",aria:"Sélecteur de langue"},
    ru:{menu:"Язык",boton:"Язык",aria:"Выбор языка"},
    ht:{menu:"Lang",boton:"Lang",aria:"Chwazi lang"},
    ar:{menu:"اللغة",boton:"اللغة",aria:"اختيار اللغة"},
    qu:{menu:"Simi",boton:"Simi",aria:"Simi akllay"},
    gn:{menu:"Ñe’ẽ",boton:"Ñe’ẽ",aria:"Ñe’ẽ poravo"},
    nah:{menu:"Tlahtolli",boton:"Tlahtolli",aria:"Tlahtolli tlapehpenilistli"}
  };
  const textosMenuCiba = {
    es:{open:"Abrir menú de navegación",close:"Cerrar menú de navegación",label:"Navegación principal",home:"⌂ Inicio CIBA",resources:"☆ Recursos útiles",explore:"Explora CIBA",pillars:["Crianza","Informática","Bienestar","Acompañamiento"],other:"Otras secciones",language:"Idioma"},
    en:{open:"Open navigation menu",close:"Close navigation menu",label:"Main navigation",home:"⌂ CIBA home",resources:"☆ Useful resources",explore:"Explore CIBA",pillars:["Parenting","Digital literacy","Wellbeing","Family support"],other:"Other sections · In translation",language:"Language"},
    pt:{open:"Abrir menu de navegação",close:"Fechar menu de navegação",label:"Navegação principal",home:"⌂ Início CIBA",resources:"☆ Recursos úteis",explore:"Explore a CIBA",pillars:["Parentalidade","Informação digital","Bem-estar","Acompanhamento"],other:"Outras seções · Em tradução",language:"Idioma"},
    fr:{open:"Ouvrir le menu",close:"Fermer le menu",label:"Navigation principale",home:"⌂ Accueil CIBA",resources:"☆ Ressources utiles",explore:"Explorer CIBA",pillars:["Parentalité","Culture numérique","Bien-être","Accompagnement"],other:"Autres rubriques · En traduction",language:"Langue"},
    ru:{open:"Открыть меню",close:"Закрыть меню",label:"Главная навигация",home:"⌂ Главная CIBA",resources:"☆ Полезные материалы",explore:"Разделы CIBA",pillars:["Родительство","Цифровая грамотность","Благополучие","Поддержка"],other:"Другие разделы · Перевод готовится",language:"Язык"},
    ht:{open:"Louvri meni an",close:"Fèmen meni an",label:"Navigasyon prensipal",home:"⌂ Paj dakèy CIBA",resources:"☆ Resous itil",explore:"Dekouvri CIBA",pillars:["Paran ak timoun","Konpetans dijital","Byennèt","Akonpayman"],other:"Lòt seksyon · Tradiksyon ap fèt",language:"Lang"},
    ar:{open:"فتح القائمة",close:"إغلاق القائمة",label:"التنقل الرئيسي",home:"⌂ الصفحة الرئيسية لـ CIBA",resources:"☆ موارد مفيدة",explore:"استكشفوا CIBA",pillars:["التربية الوالدية","الثقافة الرقمية","العافية","المساندة"],other:"أقسام أخرى · الترجمة قيد الإعداد",language:"اللغة"},
    qu:{open:"Abrir menú",close:"Cerrar menú",label:"Navegación principal",home:"⌂ Inicio CIBA",resources:"☆ Recursos útiles",explore:"Explora CIBA",pillars:["Wawakuna · Crianza","Yachay digital · Informática","Allin kawsay · Bienestar","Ayllu · Acompañamiento"],other:"Otras secciones",language:"Simi · Idioma"},
    gn:{open:"Abrir menú",close:"Cerrar menú",label:"Navegación principal",home:"⌂ Inicio CIBA",resources:"☆ Recursos útiles",explore:"Explora CIBA",pillars:["Mitã · Crianza","Tekombo’e · Educación","Teko porã · Bienestar","Ñopytyvõ · Apoyo"],other:"Otras secciones",language:"Ñe’ẽ · Idioma"},
    nah:{open:"Abrir menú",close:"Cerrar menú",label:"Navegación principal",home:"⌂ Inicio CIBA",resources:"☆ Recursos útiles",explore:"Explora CIBA",pillars:["Crianza · Mitã","Informática","Bienestar","Acompañamiento"],other:"Otras secciones",language:"Nawatlahtolli"}
  };
  const idiomaActual = (document.documentElement.lang || "es").toLowerCase();
  const textoSelectorActual = textosSelectorIdiomas[idiomaActual] || textosSelectorIdiomas.es;
  const datosIdiomaActual = idiomasCiba.find(item => item.code === idiomaActual) || idiomasCiba[0];

  function agregarIdiomasMenu(panel, encabezado = textoSelectorActual.menu) {
    panel.appendChild(elemento("div","ciba-global-enlace ciba-global-superseccion",encabezado));
    idiomasCiba.forEach(idioma => {
      const item = enlace(new URL(idioma.path, RAIZ).href, idioma.native + " · " + idioma.code.toUpperCase(), "ciba-global-enlace ciba-global-subenlace ciba-idioma-opcion");
      item.lang = idioma.code;
      item.title = idioma.state;
      if (idioma.code === "ar") item.dir = "rtl";
      if (idioma.code === idiomaActual) item.setAttribute("aria-current","page");
      panel.appendChild(item);
    });
  }

  function actualizarSelectorIdiomas() {
    const nav = document.querySelector(".hero-idiomas");
    if (!nav || nav.dataset.cibaActualizado === "true") return;
    nav.dataset.cibaActualizado = "true";
    nav.setAttribute("aria-label",textoSelectorActual.aria);
    nav.replaceChildren();

    const details = elemento("details","ciba-idioma-selector");
    const summary = elemento("summary","ciba-idioma-boton");
    summary.innerHTML = '<svg class="ciba-idioma-icono" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.1"></circle><path d="M2.9 12h18.2M12 2.9c2.4 2.5 3.6 5.5 3.6 9.1s-1.2 6.6-3.6 9.1c-2.4-2.5-3.6-5.5-3.6-9.1s1.2-6.6 3.6-9.1Z"></path></svg><span class="ciba-idioma-etiqueta"></span><span class="ciba-idioma-codigo"></span><span class="ciba-idioma-flecha" aria-hidden="true">⌄</span>';
    summary.querySelector(".ciba-idioma-etiqueta").textContent = datosIdiomaActual.native;
    summary.querySelector(".ciba-idioma-codigo").textContent = idiomaActual.toUpperCase();
    summary.setAttribute("aria-label",textoSelectorActual.aria);

    const lista = elemento("div","ciba-idioma-lista");
    const titulo = elemento("div","ciba-idioma-lista-titulo",textoSelectorActual.menu);
    lista.appendChild(titulo);
    idiomasCiba.forEach(idioma => {
      const a = enlace(new URL(idioma.path, RAIZ).href, "", "ciba-idioma-enlace");
      a.lang = idioma.code;
      a.title = idioma.state;
      if (idioma.code === "ar") a.dir = "rtl";
      const nombre = elemento("span","ciba-idioma-nombre",idioma.native);
      const codigo = elemento("span","ciba-idioma-codigo-lista",idioma.code.toUpperCase());
      a.append(nombre,codigo);
      if (idioma.code === idiomaActual) a.setAttribute("aria-current","page");
      lista.appendChild(a);
    });
    details.append(summary,lista);
    nav.appendChild(details);
  }

  function actualizarVisibilidadBuscador() {
    const buscador = document.querySelector('.ciba-global-buscador');
    if (!buscador) return;
    // El Oráculo permanece visible incluso cuando se despliega el menú.
    buscador.classList.remove('ciba-oraculo-oculto');
  }

  const columnas = [
    { id: 'C', titulo: '🌱 Crianza' },
    { id: 'I', titulo: '💻 Informática' },
    { id: 'B', titulo: '💚 Bienestar' },
    { id: 'A', titulo: '🤝 Acompañamiento' }
  ];

  function elemento(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  }

  function enlace(ruta, texto, clase = '') {
    const nodo = elemento('a', clase, texto);
    nodo.href = ruta;
    return nodo;
  }

  function normalizar(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function urlPublica(ruta) {
    return new URL(
      String(ruta || '').replace(/^\/+/, ''),
      RAIZ
    ).href;
  }

  function esPortada() {
    const actual = window.location.pathname.replace(/index\.html$/, '');
    return actual === RAIZ.pathname || /\/(?:en|pt|fr|ru|ht|ar|qu|gn|nah)\/(?:under-construction|em-construcao)?\/?$/.test(actual);
  }

  function cargarEstilos() {
    if (document.getElementById('ciba-global-css')) return;

    const css = document.createElement('link');
    css.id = 'ciba-global-css';
    css.rel = 'stylesheet';
    css.href = RUTA_CSS.href;
    document.head.appendChild(css);
  }

  async function obtenerCatalogo() {
    if (catalogo) return catalogo;

    const respuesta = await fetch(RUTA_CATALOGO.href, {
      cache: 'no-cache'
    });

    if (!respuesta.ok) {
      throw new Error('No se pudo cargar el catálogo de CIBA.');
    }

    catalogo = await respuesta.json();
    return catalogo;
  }

  async function obtenerAlimentos() {
    if (alimentos) return alimentos;

    const respuesta = await fetch(RUTA_ALIMENTOS.href, { cache: 'no-cache' });
    if (!respuesta.ok) throw new Error('No se pudo cargar el índice de búsqueda de alimentos.');
    const indice = await respuesta.json();
    if (!Array.isArray(indice.alimentos)) throw new Error('Índice de búsqueda de alimentos inválido.');
    alimentos = indice;
    return alimentos;
  }

  function resolverSeccion(consulta) {
    const q = normalizar(consulta);
    const reglas = [
      { clave: 'preparaciones-cubanas', etiqueta: 'Preparaciones cubanas del arroz', patrones: ['congri', 'moros y cristianos', 'moros', 'arroz amarillo', 'arroz con pollo', 'arroz con vegetales', 'arroz con frijoles'] },
      { clave: 'edad', etiqueta: 'Edad de introducción', patrones: ['edad', 'desde cuando', 'a partir de cuando', 'cuando introducir', 'cuando puedo', 'meses puede', 'a que edad'] },
      { clave: 'preparacion', etiqueta: 'Preparación según la etapa', patrones: ['preparar', 'preparacion', 'como dar', 'como ofrecer', 'textura', 'trozos', 'pure', 'papilla', 'aplastar', 'triturar', 'cortar para'] },
      { clave: 'seguridad', etiqueta: 'Preparación segura', patrones: ['lavar', 'limpiar', 'quitar semillas', 'quitar cascara', 'seguro', 'segura', 'hueso'] },
      { clave: 'precauciones', etiqueta: 'Precauciones', patrones: ['precaucion', 'precauciones', 'alergia', 'alergico', 'atragantamiento', 'peligro', 'riesgo', 'evitar', 'contraindicacion'] },
      { clave: 'recetas', etiqueta: 'Recetas sencillas', patrones: ['receta', 'recetas', 'que puedo cocinar', 'cocinar', 'que puedo preparar'] },
      { clave: 'conservacion', etiqueta: 'Conservación', patrones: ['conservar', 'conservacion', 'guardar', 'nevera', 'refrigerar', 'cuanto dura', 'congelar', 'almacenar'] },
      { clave: 'beneficios', etiqueta: 'Beneficios', patrones: ['beneficio', 'beneficios', 'para que sirve', 'es bueno', 'bueno para'] },
      { clave: 'propiedades', etiqueta: 'Propiedades nutricionales', patrones: ['propiedad', 'propiedades', 'vitamina', 'vitaminas', 'nutriente', 'nutrientes', 'fibra', 'proteina', 'calorias', 'grasa', 'composicion', 'nutricional'] },
      { clave: 'fuentes', etiqueta: 'Fuentes y referencias', patrones: ['fuente', 'fuentes', 'referencia', 'referencias', 'bibliografia', 'evidencia'] },
      { clave: 'video', etiqueta: 'Video relacionado', patrones: ['video', 'youtube', 'short'] },
      { clave: 'descripcion', etiqueta: 'Información general', patrones: ['que es', 'informacion general', 'descripcion', 'describe'] }
    ];
    return reglas.find((regla) => regla.patrones.some((patron) => q.includes(patron))) || null;
  }

  function cerrarMenu(panel, boton) {
    menuAbierto = false;
    actualizarVisibilidadBuscador();
    panel.classList.remove('abierto');
    panel.setAttribute('aria-hidden', 'true');
    const textos = textosMenuCiba[idiomaActual] || textosMenuCiba.es;
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label',
      textos.open);
  }

  let secuenciaSubmenusPreparacion = 0;

  function crearSubmenu(titulo, opciones, panel) {
    const grupo = elemento('div', 'ciba-global-grupo');
    const lista = elemento('div', 'ciba-global-submenu');
    lista.id = 'ciba-submenu-preparacion-' + (++secuenciaSubmenusPreparacion);
    lista.hidden = true;

    const encabezado = elemento(
      'button',
      'ciba-global-enlace ciba-global-submenu-toggle',
      titulo
    );

    encabezado.type = 'button';
    encabezado.setAttribute('aria-controls', lista.id);
    encabezado.setAttribute('aria-expanded', 'false');

    encabezado.addEventListener('click', () => {
      const abrir = lista.hidden;
      lista.hidden = !abrir;
      encabezado.setAttribute('aria-expanded', String(abrir));
    });

    opciones.forEach((opcion) => {
      const item = elemento(
        'span',
        'ciba-global-enlace ciba-global-subenlace',
        opcion
      );

      item.setAttribute('aria-disabled', 'true');
      item.title = 'Apartado en preparación';
      lista.appendChild(item);
    });

    grupo.append(encabezado, lista);
    panel.appendChild(grupo);
  }

  function resolverColumnaActual() {
    const ruta = window.location.pathname;
    const relativa = ruta.startsWith(RAIZ.pathname) ? ruta.slice(RAIZ.pathname.length) : ruta.replace(/^\/+/, '');
    const prefijo = relativa.match(/^([ciba])(?:\/|$)/i);
    let id = prefijo ? prefijo[1].toUpperCase() : '';
    if (!id) {
      const articulo = document.querySelector('.ciba-articulo');
      const clase = articulo ? Array.from(articulo.classList).find(x => /^articulo-(crianza|informatica|internet|bienestar|acompanamiento)$/.test(x)) : '';
      const equivalencias = { 'articulo-crianza':'C', 'articulo-informatica':'I', 'articulo-internet':'I', 'articulo-bienestar':'B', 'articulo-acompanamiento':'A' };
      id = equivalencias[clase] || '';
    }
    if (window.location.pathname.includes('/plataforma/')) return { id:'', titulo:'Plataforma' };
    return columnas.find(c => c.id === id) || { id:'', titulo:'Explora CIBA' };
  }

  function crearCabeceraGlobal() {
    if (esPortada() || document.querySelector('.ciba-global-cabecera')) return null;

    // Retirar las antiguas barras de marca, pero nunca cabeceras editoriales
    // que formen parte del cuerpo de un artículo (p. ej. .ciba-articulo > .cabecera).
    document.querySelectorAll('header.cabecera, header.top, header.cab, header.plataforma-top').forEach((anterior) => {
      if (!anterior.closest('.ciba-articulo')) anterior.remove();
    });
    // Algunas páginas auxiliares usan un header sin clase para mostrar solo el logotipo.
    // Se conserva igualmente cualquier cabecera que pertenezca al contenido editorial.
    document.querySelectorAll('header:not(.hero):not(.cabecera-articulo)').forEach((anterior) => {
      if (!anterior.closest('.ciba-articulo') && anterior.querySelector('a.marca')) anterior.remove();
    });

    const actual = resolverColumnaActual();
    const colores = { C:'#397653', I:'#287B9A', B:'#8C671F', A:'#A9443B' };
    if (actual.id) document.body.dataset.cibaColumna = actual.id.toLowerCase();
    if (/\/c\/C2(?:\/|$)/i.test(window.location.pathname) && document.querySelector('.ciba-articulo')) document.body.classList.add('ciba-area-sueno-descanso');
    const cabecera = elemento('header','ciba-global-cabecera');
    cabecera.dataset.columna = actual.id;
    cabecera.style.setProperty('--ciba-columna-color', colores[actual.id] || '#493A32');
    cabecera.setAttribute('aria-label','Identidad y navegación de CIBA');
    const marca = elemento('a','ciba-global-marca','CIBA');
    marca.href = new URL('index.html',RAIZ).href;
    marca.setAttribute('aria-label','Volver al inicio de CIBA');
    const contexto = elemento('span','ciba-global-contexto',actual.titulo);
    contexto.style.setProperty('--ciba-columna-color',colores[actual.id] || '#493A32');
    contexto.dataset.columna = actual.id;
    cabecera.append(marca,contexto);
    document.body.insertBefore(cabecera,document.body.firstChild);
    document.body.classList.add('ciba-con-cabecera-global');
    return cabecera;
  }

  function activarTransicionColumnas() {
    const colores = { C:'#397653', I:'#287B9A', B:'#8C671F', A:'#A9443B' };
    document.addEventListener('click', evento => {
      const ancla = evento.target.closest('a[href]');
      if (!ancla || evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      const destino = new URL(ancla.href,window.location.href);
      const actual = resolverColumnaActual().id;
      const siguiente = (destino.pathname.match(/\/c\/([CIBA])\d?\//i) || [])[1]?.toUpperCase();
      if (!siguiente || !actual || siguiente === actual || destino.origin !== location.origin) return;
      evento.preventDefault();
      const velo = elemento('div','ciba-transicion-columnas');
      velo.style.setProperty('--color-origen',colores[actual]);
      velo.style.setProperty('--color-destino',colores[siguiente]);
      velo.innerHTML = '<span class="ciba-transicion-luz"></span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50 C50 35 70 38 70 52 C70 72 43 78 30 60 C10 32 43 10 66 20 C95 32 92 70 70 84 C42 103 8 78 13 45"/></svg>';
      document.body.appendChild(velo);
      requestAnimationFrame(()=>velo.classList.add('activa'));
      window.setTimeout(()=>{ window.location.href = destino.href; },680);
    });
  }

  function crearMenu() {
    if (document.querySelector('.ciba-global-menu')) return;

    const cabeceraGlobal = crearCabeceraGlobal();
    const contenedor = elemento('div', 'ciba-global-menu');

    const boton = elemento('button', 'ciba-global-menu-boton');
    boton.type = 'button';
    boton.setAttribute('aria-label', 'Abrir menú de navegación');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', 'ciba-menu-panel');

    for (let i = 0; i < 3; i++) {
      boton.appendChild(elemento('span'));
    }

    const panel = elemento('nav', 'ciba-global-panel');
    panel.id = 'ciba-menu-panel';
    panel.setAttribute('aria-label', 'Navegación principal');
    panel.setAttribute('aria-hidden', 'true');

    // Localized homepage navigation: all untranslated sections lead to the
    // matching language notice instead of exposing Spanish-only destinations.
    const idiomaEdicion = (document.documentElement.lang || "es").toLowerCase();
    if (idiomaEdicion !== "es" && idiomasCiba.some(item => item.code === idiomaEdicion)) {
      const textos = textosMenuCiba[idiomaEdicion] || textosMenuCiba.es;
      const inicioLocal = new URL(idiomaEdicion + "/index.html", RAIZ).href;
      const avisoLocal = new URL(idiomaEdicion === "pt" ? "pt/em-construcao/" : idiomaEdicion + "/under-construction/", RAIZ).href;
      panel.setAttribute("aria-label",textos.label);
      boton.setAttribute("aria-label",textos.open);
      panel.appendChild(enlace(inicioLocal,textos.home,"ciba-global-enlace ciba-global-acceso-principal"));
      panel.appendChild(enlace(inicioLocal + "#recursos-destacados",textos.resources,"ciba-global-enlace ciba-global-acceso-principal"));
      panel.appendChild(elemento("div","ciba-global-enlace ciba-global-superseccion",textos.explore));
      textos.pillars.forEach(rotulo => panel.appendChild(enlace(avisoLocal,rotulo,"ciba-global-enlace ciba-global-subenlace")));
      panel.appendChild(enlace(avisoLocal,textos.other,"ciba-global-enlace ciba-global-subenlace"));
      agregarIdiomasMenu(panel,textos.language);
      boton.addEventListener("click",() => {
        const abierto=panel.classList.toggle("abierto");
        menuAbierto=abierto;
        actualizarVisibilidadBuscador();
        panel.setAttribute("aria-hidden",String(!abierto));
        boton.setAttribute("aria-expanded",String(abierto));
        boton.setAttribute("aria-label",abierto?textos.close:textos.open);
      });
      panel.addEventListener("click",evento=>{if(evento.target.closest("a"))cerrarMenu(panel,boton);});
      document.addEventListener("click",evento=>{if(!contenedor.contains(evento.target)&&!panel.contains(evento.target))cerrarMenu(panel,boton);});
      document.addEventListener("keydown",evento=>{if(evento.key==="Escape"&&panel.classList.contains("abierto")){cerrarMenu(panel,boton);boton.focus();}});
      contenedor.appendChild(boton);
      if(cabeceraGlobal)cabeceraGlobal.prepend(contenedor);
      else{
        const barraPortada=document.querySelector("header.cabecera .barra");
        if(barraPortada)barraPortada.prepend(contenedor);
        else document.body.appendChild(contenedor);
      }
      document.body.appendChild(panel);
      return;
    }

    // Accesos directos de inicio.
    panel.appendChild(enlace(new URL('index.html', RAIZ).href,'📌 Inicio CIBA','ciba-global-enlace ciba-global-acceso-principal'));
    panel.appendChild(enlace(new URL('index.html#recursos-destacados', RAIZ).href,'⭐ Recursos imperdibles','ciba-global-enlace ciba-global-acceso-principal'));
    panel.appendChild(enlace(new URL('market/', RAIZ).href,'🛍️ CIBA Market','ciba-global-enlace ciba-global-acceso-principal'));

    let secuenciaSubmenus = 0;

    function crearDesplegable(titulo, clase='', ruta=null) {
      const grupo=elemento('div','ciba-global-grupo '+clase);
      const lista=elemento('div','ciba-global-submenu');
      lista.id = 'ciba-submenu-' + (++secuenciaSubmenus);
      lista.hidden=true;

      let botonGrupo;
      if(ruta) {
        const cabecera=elemento('div','ciba-global-cabecera-grupo');
        botonGrupo=enlace(urlPublica(ruta),titulo,'ciba-global-enlace ciba-global-enlace-directo');
        const control=elemento('button','ciba-global-enlace ciba-global-desplegable ciba-global-desplegable-control');
        control.type='button';
        control.setAttribute('aria-label','Mostrar u ocultar '+titulo);
        control.setAttribute('aria-controls', lista.id);
        control.setAttribute('aria-expanded','false');
        control.addEventListener('click',()=>{
          const abrir=lista.hidden;
          if(abrir){
            Array.from(grupo.parentElement.children).forEach(hermano=>{
              if(hermano===grupo || !hermano.classList.contains('ciba-global-grupo')) return;
              const submenu=Array.from(hermano.children).find(hijo=>hijo.classList.contains('ciba-global-submenu'));
              const controlHermano=hermano.querySelector(':scope > .ciba-global-cabecera-grupo > .ciba-global-desplegable-control, :scope > .ciba-global-desplegable');
              if(submenu && controlHermano){
                submenu.hidden=true;
                controlHermano.setAttribute('aria-expanded','false');
                hermano.classList.remove('desplegado');
              }
            });
          }
          lista.hidden=!abrir;
          control.setAttribute('aria-expanded',String(abrir));
          grupo.classList.toggle('desplegado',abrir);
        });
        cabecera.append(botonGrupo,control);
        grupo.append(cabecera,lista);
      } else {
        botonGrupo=elemento('button','ciba-global-enlace ciba-global-desplegable',titulo);
        botonGrupo.type='button';
        botonGrupo.setAttribute('aria-controls', lista.id);
        botonGrupo.setAttribute('aria-expanded','false');
        botonGrupo.addEventListener('click',()=>{
          const abrir=lista.hidden;
          if(abrir){
            Array.from(grupo.parentElement.children).forEach(hermano=>{
              if(hermano===grupo || !hermano.classList.contains('ciba-global-grupo')) return;
              const submenu=Array.from(hermano.children).find(hijo=>hijo.classList.contains('ciba-global-submenu'));
              const controlHermano=hermano.querySelector(':scope > .ciba-global-cabecera-grupo > .ciba-global-desplegable-control, :scope > .ciba-global-desplegable');
              if(submenu && controlHermano){
                submenu.hidden=true;
                controlHermano.setAttribute('aria-expanded','false');
                hermano.classList.remove('desplegado');
              }
            });
          }
          lista.hidden=!abrir;
          botonGrupo.setAttribute('aria-expanded',String(abrir));
          grupo.classList.toggle('desplegado',abrir);
        });
        grupo.append(botonGrupo,lista);
      }
      return {grupo,botonGrupo,lista};
    }

    function agregarEnlace(lista,ruta,titulo,clase='ciba-global-enlace ciba-global-subenlace') {
      if(!ruta) return;
      lista.appendChild(enlace(urlPublica(ruta),titulo,clase));
    }

    // Supersecciones principales: solo Las cuatro columnas comienza desplegada.
    const grupoColumnas = crearDesplegable('🏛️ Las cuatro columnas','ciba-global-superseccion');
    grupoColumnas.lista.hidden = false;
    grupoColumnas.botonGrupo.setAttribute('aria-expanded','true');
    grupoColumnas.grupo.classList.add('desplegado');
    panel.appendChild(grupoColumnas.grupo);

    const grupoExplorar = crearDesplegable('🧭 Explorar CIBA','ciba-global-superseccion');
    [
      ['plataforma/navegacion/','Navegación'],
      ['plataforma/navegacion/series/','Series'],
      ['plataforma/navegacion/glosario/','Glosario'],
      ['plataforma/navegacion/indice-tematico/','Índice temático']
    ].forEach(([ruta,titulo]) => agregarEnlace(grupoExplorar.lista,ruta,titulo));
    panel.appendChild(grupoExplorar.grupo);

    const grupoPlataforma = crearDesplegable('⚙️ Plataforma','ciba-global-superseccion');
    [
      ['plataforma/sobre-ciba/','Sobre CIBA'],
      ['plataforma/sobre-ciba/nuestro-equipo/','Equipo'],
      ['plataforma/comunidad/','Comunidad'],
      ['plataforma/configuracion/','Configuración'],
      ['plataforma/confianza-y-legal/','Aspectos legales']
    ].forEach(([ruta,titulo]) => agregarEnlace(grupoPlataforma.lista,ruta,titulo));
    panel.appendChild(grupoPlataforma.grupo);

    const grupoRecursosValiosos = crearDesplegable('📚 Recursos valiosos','ciba-global-superseccion');
    [
      ['plataforma/recursos/descargables/','Descargables'],
      ['plataforma/recursos/multimedia/','Multimedia'],
      ['plataforma/recursos/enlaces-recomendados/','Enlaces recomendados'],
      ['plataforma/recursos/redes-sociales/','Nuestras redes']
    ].forEach(([ruta,titulo]) => agregarEnlace(grupoRecursosValiosos.lista,ruta,titulo));

    // Se conservan los accesos útiles que ya existían en el menú anterior.
    const grupoHerramientas = crearDesplegable('Herramientas y espacios útiles','ciba-global-area');
    [
      ['c/C1/alimentos/','Biblioteca de alimentos'],
      ['c/C1/recetario/','¿Qué cocino hoy?'],
      ['c/C1/fonoteca/','Fonoteca infantil'],
      ['plataforma/recursos/descargables/','Recursos descargables'],
      ['plataforma/comunidad/','Comunidad CIBA'],
      ['c/C1/podcast/','Zona Podcast'],
      ['c/C6/','Prevención y seguridad en el hogar'],
      ['i/I7/','Apps, plataformas y herramientas digitales'],
      ['i/I7/#apps-10','Las 10 apps que no te pueden faltar']
    ].forEach(([ruta,titulo]) => agregarEnlace(grupoHerramientas.lista,ruta,titulo));
    grupoRecursosValiosos.lista.appendChild(grupoHerramientas.grupo);
    panel.appendChild(grupoRecursosValiosos.grupo);

    agregarIdiomasMenu(panel);

    async function construirNavegacionEditorial() {
      const datos = await obtenerCatalogo();

      // Taxonomía oficial: 23 áreas hermanas distribuidas en cuatro columnas.
      // Alimentación y Lactancia comparten la carpeta fuente C1, pero tienen
      // portadas y rutas públicas independientes.
      const taxonomia = {
        C: [
          { id:'C1-ALIMENTACION', fuente:'C1', titulo:'Alimentación', ruta:'c/C1/alimentacion/' },
          { id:'C1-LACTANCIA', fuente:'C1', titulo:'Lactancia', ruta:'c/C1/lactancia/' },
          { id:'C2', titulo:'Sueño y descanso' },
          { id:'C3', titulo:'Cuidados básicos y autonomía' },
          { id:'C4', titulo:'Juego, estimulación y aprendizaje' },
          { id:'C5', titulo:'Vínculo, apego y desarrollo socioemocional' },
          { id:'C6', titulo:'Prevención y seguridad en el hogar' },
          { id:'C7', titulo:'Cultura, rutinas y vida cotidiana' }
        ],
        I: [
          { id:'I1', titulo:'Alfabetización sanitaria digital', ruta:'i/I1/' },
          { id:'I2', titulo:'Desinformación y consejos virales', ruta:'i/I2/' },
          { id:'I3', titulo:'Privacidad y seguridad infantil en redes', ruta:'i/I3/' },
          { id:'I4', titulo:'Pantallas y desarrollo', ruta:'i/I4/' },
          { id:'I5', titulo:'Inteligencia artificial e infancias', ruta:'i/I5/' },
          { id:'I6', titulo:'Redes sociales y salud mental familiar', ruta:'i/I6/' },
          { id:'I7', titulo:'Apps, plataformas y herramientas digitales', ruta:'i/I7/' },
          { id:'I8', titulo:'Telemedicina y comunicación digital con el sistema de salud', ruta:'i/I8/' },
          { id:'I9', titulo:'Contenido infantil y consumo audiovisual', ruta:'i/I9/' },
          { id:'I10', titulo:'Ciudadanía digital y futuro', ruta:'i/I10/' }
        ],
        B: [
          { id:'B1', titulo:'Salud del bebé', ruta:'b/#tema-01' },
          { id:'B2', titulo:'Salud materna y posparto', ruta:'b/#tema-02' },
          { id:'B3', titulo:'Salud emocional perinatal', ruta:'b/#tema-03' },
          { id:'B4', titulo:'Nutrición y estado nutricional', ruta:'b/#tema-04' },
          { id:'B5', titulo:'Prevención clínica y vacunas', ruta:'b/#tema-05' },
          { id:'B6', titulo:'Crecimiento y desarrollo', ruta:'b/#tema-06' },
          { id:'B7', titulo:'Enfermedades frecuentes y condiciones de salud en la primera infancia', ruta:'b/#tema-07' },
          { id:'B8', titulo:'Señales de alarma y urgencias', ruta:'b/#tema-08' },
          { id:'B9', titulo:'Salud bucal y hábitos saludables', ruta:'b/#tema-09' },
          { id:'B10', titulo:'Salud ambiental y prevención de riesgos clínicos', ruta:'b/#tema-10' }
        ],
        A: [
          { id:'A1', titulo:'Apoyo emocional a la familia', ruta:'a/#tema-01' },
          { id:'A2', titulo:'Corresponsabilidad y familia', ruta:'a/#tema-02' },
          { id:'A3', titulo:'Redes de apoyo y comunidad', ruta:'a/#tema-03' },
          { id:'A4', titulo:'Cuidado del cuidador', ruta:'a/#tema-04' },
          { id:'A5', titulo:'Acompañamiento práctico y seguimiento', ruta:'a/#tema-05' },
          { id:'A6', titulo:'Crianza a distancia y migración', ruta:'a/#tema-06' },
          { id:'A7', titulo:'Abuelos y cuidadores', ruta:'a/#tema-07' },
          { id:'A8', titulo:'Familias diversas y situaciones especiales', ruta:'a/#tema-08' },
          { id:'A9', titulo:'Duelo, pérdida y situaciones difíciles', ruta:'a/#tema-09' },
          { id:'A10', titulo:'Comunidad CIBA y acompañamiento entre familias', ruta:'a/#tema-10' }
        ]
      };

      // Corrige la ubicación de tres contenidos heredados de la clasificación
      // inicial: desarrollo infantil, sueño y la serie de lactancia.
      function resolverAreaEditorial(pagina) {
        const id = String(pagina.id || '');
        if (id === 'C1-01') return 'C4';
        if (id === 'C1-03') return 'C2';
        if (/^C1-(?:1[6-9]|[2-3]\d|40)$/.test(id)) return 'C1-LACTANCIA';
        // El catálogo conserva C1 como área fuente compartida.
        // Los demás contenidos se indexan bajo el área hermana Alimentación.
        if (pagina.columna === 'C' && pagina.area === 'C1') return 'C1-ALIMENTACION';
        return pagina.area;
      }

      function ordenarPaginas(a, b) {
        const numeroA = Number((String(a.id || '').match(/-(\d+)$/) || [])[1] || 0);
        const numeroB = Number((String(b.id || '').match(/-(\d+)$/) || [])[1] || 0);
        if (numeroA && numeroB && numeroA !== numeroB) return numeroA - numeroB;
        return String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es');
      }

      function agregarPaginasDeArea(lista, paginas) {
        const grupos = new Map();
        paginas.forEach(pagina => {
          const nombre = pagina.subseccion || 'Contenidos generales';
          if (!grupos.has(nombre)) grupos.set(nombre, []);
          grupos.get(nombre).push(pagina);
        });

        const nombresSubseccionB = {
          'B5-01': 'Vacunación infantil',
          'B5-02': 'Vacunación materna',
          'B5-03': 'Puericultura y seguimiento preventivo',
          'B5-04': 'Prevención de infecciones',
          'B5-05': 'Prevención clínica según la edad'
        };

        grupos.forEach((items, nombre) => {
          // En BIENESTAR, las subsecciones se conservan visibles aunque
          // solo tengan un artículo publicado. El código interno nunca
          // sustituye al título editorial de la subsección.
          if (paginas.some(pagina => pagina.area === 'B5') && nombresSubseccionB[nombre]) {
            const subgrupo = crearDesplegable(nombresSubseccionB[nombre], 'ciba-global-subarea');
            items.forEach(pagina => {
              agregarEnlace(subgrupo.lista, pagina.ruta_publica, pagina.titulo);
            });
            lista.appendChild(subgrupo.grupo);
          } else if (grupos.size > 1) {
            const subgrupo = crearDesplegable(nombre, 'ciba-global-subarea');
            items.forEach(pagina => {
              agregarEnlace(subgrupo.lista, pagina.ruta_publica, pagina.titulo);
            });
            lista.appendChild(subgrupo.grupo);
          } else {
            items.forEach(pagina => {
              agregarEnlace(lista, pagina.ruta_publica, pagina.titulo);
            });
          }
        });
      }

      async function agregarSubseccionesB7(lista) {
        // B7 conserva su árbol editorial propio: área > subsección > artículo.
        // Se consulta la estructura oficial para no duplicar títulos ni estados.
        const respuesta = await fetch(new URL('content/b/estructura.json', RAIZ), {
          cache: 'no-cache'
        });
        if (!respuesta.ok) throw new Error('No se pudo cargar la estructura editorial de BIENESTAR.');
        const estructura = await respuesta.json();
        const seccion = (estructura.secciones || []).find(item => item.id === 'B7');
        if (!seccion) return;

        (seccion.subsecciones || [])
          .slice()
          .sort((a, b) => (a.orden || 0) - (b.orden || 0))
          .forEach(subseccion => {
            const grupo = crearDesplegable(
              subseccion.titulo,
              'ciba-global-subarea',
              'b/B7/' + subseccion.id + '/'
            );

            (subseccion.articulos || [])
              .slice()
              .sort((a, b) => (a.id || '').localeCompare(b.id || '', 'es', { numeric: true }))
              .forEach(articulo => {
                if (articulo.enlace_activo && articulo.ruta) {
                  agregarEnlace(grupo.lista, articulo.ruta, articulo.titulo);
                } else {
                  const pendiente = elemento(
                    'span',
                    'ciba-global-enlace ciba-global-subenlace',
                    articulo.titulo + ' · En preparación'
                  );
                  pendiente.setAttribute('aria-disabled', 'true');
                  grupo.lista.appendChild(pendiente);
                }
              });

            if (!subseccion.articulos || !subseccion.articulos.length) {
              const pendiente = elemento(
                'span',
                'ciba-global-enlace ciba-global-subenlace',
                'Contenidos en preparación'
              );
              pendiente.setAttribute('aria-disabled', 'true');
              grupo.lista.appendChild(pendiente);
            }

            lista.appendChild(grupo.grupo);
          });
      }

      function agregarPaginasAlimentacion(lista, paginas) {
        const subsecciones = [
          { titulo: 'Gestación', clave: ['gestacion', 'gestación'] },
          { titulo: 'Primer año de Vida', clave: ['primer año de vida', 'primer ano de vida'] },
          { titulo: 'Segundo Año de Vida', clave: ['segundo año de vida', 'segundo ano de vida'] }
        ];

        subsecciones.forEach((subseccion) => {
          const grupo = crearDesplegable(subseccion.titulo, 'ciba-global-subarea');
          const articulos = paginas.filter((pagina) => {
            const nombre = normalizar(pagina.subseccion || '');
            return subseccion.clave.some((clave) => normalizar(clave) === nombre);
          }).sort(ordenarPaginas);

          articulos.forEach((pagina) => {
            agregarEnlace(grupo.lista, pagina.ruta_publica, pagina.titulo);
          });

          if (!articulos.length) {
            const pendiente = elemento('span', 'ciba-global-enlace ciba-global-subenlace', 'Contenidos en preparación');
            pendiente.setAttribute('aria-disabled', 'true');
            grupo.lista.appendChild(pendiente);
          }

          lista.appendChild(grupo.grupo);
        });
      }

      function agregarPaginasNutricion(lista) {
        const subsecciones = [
          {
            titulo: 'Estado nutricional materno',
            articulos: [
              ['B4-01-01', 'Necesidades nutricionales y evaluación durante el embarazo', 'b/B4/B4-01/B4-01-01/', 'Artículo publicado']
            ]
          },
          {
            titulo: 'Evaluación nutricional infantil',
            articulos: [
              ['B4-02-01', 'Cómo valorar el estado nutricional durante los primeros dos años', 'b/B4/B4-02/B4-02-01/', 'Vista previa pública · En revisión editorial'],
              ['B4-02-02', 'Interpretación clínica de peso, longitud y perímetro cefálico', 'b/B4/B4-02/B4-02-02/', 'Vista previa pública · En revisión editorial']
            ]
          },
          {
            titulo: 'Deficiencias nutricionales',
            articulos: [
              ['B4-03-01', 'Anemia por deficiencia de hierro en la primera infancia', 'b/B4/B4-03/B4-03-01/', 'Artículo validado y publicado'],
              ['B4-03-02', 'Deficiencia de vitamina D y raquitismo', 'b/B4/B4-03/B4-03-02/', 'Vista previa pública · En revisión editorial'],
              ['B4-03-03', 'Otras deficiencias de micronutrientes', 'b/B4/B4-03/B4-03-03/', 'Vista previa pública · En revisión editorial']
            ]
          },
          {
            titulo: 'Alteraciones de la nutrición',
            articulos: [
              ['B4-04-01', 'Desnutrición infantil: señales, causas y atención', 'b/B4/B4-04/B4-04-01/', 'Artículo validado y publicado'],
              ['B4-04-02', 'Sobrepeso temprano: evaluación y prevención sin estigmas', 'b/B4/B4-04/B4-04-02/', 'Vista previa pública · En revisión editorial']
            ]
          }
        ];

        subsecciones.forEach((subseccion) => {
          const grupo = crearDesplegable(subseccion.titulo, 'ciba-global-subarea');
          subseccion.articulos.forEach((articulo) => {
            agregarEnlace(
              grupo.lista,
              articulo[2],
              articulo[1] + ' · ' + articulo[3]
            );
          });
          lista.appendChild(grupo.grupo);
        });
      }

      function agregarPaginasCrecimiento(lista) {
        const grupo = crearDesplegable('Crecimiento físico y antropometría', 'ciba-global-subarea');
        agregarEnlace(grupo.lista, 'b/B6/B6-01/B6-01-01/', 'Peso, longitud y perímetro cefálico: qué significan');
        agregarEnlace(grupo.lista, 'b/B6/B6-01/B6-01-02/', 'Curvas de crecimiento: lectura e interpretación');
        lista.appendChild(grupo.grupo);
      }

      function agregarPaginasVigilanciaDesarrollo(lista) {
        const grupo = crearDesplegable('Vigilancia del desarrollo', 'ciba-global-subarea');
        agregarEnlace(grupo.lista, 'b/B6/B6-02/B6-02-01/', 'Hitos del desarrollo: cómo interpretarlos sin comparaciones');
        lista.appendChild(grupo.grupo);
      }

      for (const columna of columnas) {
        const areasFuente = (datos.areas || []).filter(area => area.columna === columna.id);
        const areasColumna = taxonomia[columna.id] || [];
        const rutaColumna = ({ I:'i/', B:'b/', A:'a/' })[columna.id] || (areasFuente.sort((a, b) => (a.orden || 0) - (b.orden || 0))[0]?.ruta_publica || null);
        const grupoColumna = crearDesplegable(
          columna.titulo,
          'ciba-global-columna ciba-global-columna-' + columna.id.toLowerCase(),
          rutaColumna
        );

        const letra = elemento('span', 'ciba-global-letra', columna.id);
        grupoColumna.botonGrupo.prepend(letra);

        // Insertar cada columna antes de procesar sus contenidos. Un error en
        // una subsección no puede hacer desaparecer esta columna ni las siguientes.
        grupoColumnas.lista.appendChild(grupoColumna.grupo);

        for (const areaMenu of areasColumna) {
          const areaFuente = areasFuente.find(area => area.id === (areaMenu.fuente || areaMenu.id));
          const rutaArea = areaMenu.ruta || areaFuente?.ruta_publica ||
            (columna.id.toLowerCase() + '/' + (areaMenu.fuente || areaMenu.id) + '/');

          const tituloArea = areaMenu.titulo;
          const grupoArea = crearDesplegable(
            tituloArea,
            'ciba-global-area',
            rutaArea
          );

          // La entrada del área también se incorpora antes de construir su árbol.
          grupoColumna.lista.appendChild(grupoArea.grupo);

          try {
            const paginas = (datos.paginas || [])
              .filter(pagina =>
                pagina.columna === columna.id &&
                resolverAreaEditorial(pagina) === areaMenu.id &&
                pagina.mostrar_en_area !== false
              )
              .sort(ordenarPaginas);

            if (columna.id === 'I') {
              agregarPaginasDeArea(grupoArea.lista, paginas);
            } else if (areaMenu.id === 'B4') {
              agregarPaginasNutricion(grupoArea.lista);
            } else if (areaMenu.id === 'B7') {
              await agregarSubseccionesB7(grupoArea.lista);
            } else if (areaMenu.id === 'B6') {
              agregarPaginasCrecimiento(grupoArea.lista);
              agregarPaginasVigilanciaDesarrollo(grupoArea.lista);
            } else if (areaMenu.id === 'C1-ALIMENTACION') {
              agregarPaginasAlimentacion(grupoArea.lista, paginas);
            } else {
              agregarPaginasDeArea(grupoArea.lista, paginas);
            }
          } catch (error) {
            console.error('CIBA: error al construir el área ' + areaMenu.id + '.', error);
            const aviso = elemento(
              'span',
              'ciba-global-enlace ciba-global-subenlace',
              'Contenidos temporalmente no disponibles'
            );
            aviso.setAttribute('aria-disabled', 'true');
            grupoArea.lista.appendChild(aviso);
          }
        }
      }
    }

    // El buscador queda dentro de Explorar CIBA, junto a las herramientas
    // de orientación del catálogo.
    const buscar=elemento('button','ciba-global-enlace ciba-global-herramienta','Buscador CIBA');
    buscar.type='button';
    buscar.addEventListener('click',()=>{
      cerrarMenu(panel,boton);
      const oraculo=document.querySelector('.ciba-global-oraculo');
      if(oraculo) oraculo.click();
      else if(esPortada()) abrirBuscadorDePortada();
    });
    grupoExplorar.lista.appendChild(buscar);

    construirNavegacionEditorial().catch(error=>console.warn('CIBA: no se pudo construir el índice jerárquico del menú.',error));

    boton.addEventListener('click', () => {
      const abierto = panel.classList.toggle('abierto');
      menuAbierto = abierto;

      if (abierto) {
        const panelBusqueda = document.querySelector('.ciba-global-panel-busqueda');
        const botonBusqueda = document.querySelector('.ciba-global-oraculo');
        if (panelBusqueda) panelBusqueda.classList.remove('abierto');
        if (botonBusqueda) botonBusqueda.setAttribute('aria-expanded', 'false');
      }
      actualizarVisibilidadBuscador();

      panel.setAttribute('aria-hidden', String(!abierto));
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute(
        'aria-label',
        abierto
          ? 'Cerrar menú de navegación'
          : 'Abrir menú de navegación'
      );
    });

    panel.addEventListener('click', (evento) => {
      if (
        evento.target.closest('a') &&
        !evento.target.closest('.ciba-global-grupo > a')
      ) {
        cerrarMenu(panel, boton);
      }
    });

    document.addEventListener('click', (evento) => {
      if (!contenedor.contains(evento.target) && !panel.contains(evento.target)) {
        cerrarMenu(panel, boton);
      }
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && panel.classList.contains('abierto')) {
        cerrarMenu(panel, boton);
        boton.focus();
      }
    });

    contenedor.appendChild(boton);
    // Portal global: el botón y el panel viven directamente en body para
    // escapar de stacking contexts creados por cabeceras, heroes o micrositios.
    // Así la navegación conserva prioridad visual en todas las columnas.
    // Botón integrado a la izquierda de la cabecera; panel en body para evitar capas locales.
    if (cabeceraGlobal) {
      cabeceraGlobal.prepend(contenedor);
    } else {
      const barraPortada = document.querySelector('header.cabecera .barra');
      if (barraPortada) barraPortada.prepend(contenedor);
      else document.body.appendChild(contenedor);
    }
    document.body.appendChild(panel);


  }

  function abrirBuscadorDePortada() {
    const formulario = document.querySelector(
      '#form-busqueda, form.busqueda, .busqueda form'
    );

    const entrada = document.querySelector(
      '#consulta, input[type="search"]'
    );

    const destino = formulario ||
      document.querySelector('.busqueda');

    if (destino) {
      destino.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }

    if (entrada) {
      setTimeout(() => entrada.focus(), 400);
    }
  }

  function crearBuscador() {
    const idiomaBuscador = (document.documentElement.lang || "es").toLowerCase();
    const textosBusqueda = {
      es:{open:"Abrir buscador ancestral de CIBA",button:"CONSULTAR CIBA",aria:"Buscador de CIBA",title:"Explora CIBA",close:"Cerrar buscador",placeholder:"Ej.: boniato, cólicos, gripe, mocos",input:"Buscar en CIBA por palabras clave",search:"BUSCAR",help:"Este es un buscador simple por palabras clave. Escribe una o varias palabras; no redactes una oración ni una pregunta.",examples:"Ejemplos: boniato · cólicos · gripe · mocos",unavailable:"La búsqueda de contenidos se está traduciendo y revisando para esta edición."},
      en:{open:"Open CIBA search",button:"SEARCH CIBA",aria:"CIBA search",title:"Explore CIBA",close:"Close search",placeholder:"E.g. feeding, sleep, fever, cough",input:"Search CIBA by keywords",search:"SEARCH",help:"This is a simple keyword search. Enter one or more words rather than a full question.",examples:"Examples: feeding · colic · fever · cough",unavailable:"The keyword library is being translated and reviewed for this edition."},
      pt:{open:"Abrir pesquisa da CIBA",button:"PESQUISAR CIBA",aria:"Pesquisa da CIBA",title:"Explore a CIBA",close:"Fechar pesquisa",placeholder:"Ex.: alimentação, sono, febre, tosse",input:"Pesquisar na CIBA por palavras-chave",search:"PESQUISAR",help:"Esta é uma pesquisa simples por palavras-chave. Digite uma ou mais palavras, não uma frase ou pergunta.",examples:"Exemplos: alimentação · cólicas · febre · tosse",unavailable:"A biblioteca de pesquisa está sendo traduzida e revisada para esta edição."},
      fr:{open:"Ouvrir la recherche CIBA",button:"RECHERCHER CIBA",aria:"Recherche CIBA",title:"Explorer CIBA",close:"Fermer la recherche",placeholder:"Ex. : alimentation, sommeil, fièvre, toux",input:"Rechercher dans CIBA par mots-clés",search:"RECHERCHER",help:"Recherche simple par mots-clés : saisissez un ou plusieurs mots, pas une question complète.",examples:"Exemples : alimentation · coliques · fièvre · toux",unavailable:"La bibliothèque de recherche est en cours de traduction et de révision pour cette édition."},
      ru:{open:"Открыть поиск CIBA",button:"ПОИСК CIBA",aria:"Поиск CIBA",title:"Разделы CIBA",close:"Закрыть поиск",placeholder:"Например: питание, сон, температура, кашель",input:"Поиск по ключевым словам CIBA",search:"ПОИСК",help:"Простой поиск по ключевым словам. Введите одно или несколько слов, а не целый вопрос.",examples:"Примеры: питание · колики · температура · кашель",unavailable:"Поисковая библиотека переводится и проверяется для этой языковой версии."},
      ht:{open:"Louvri rechèch CIBA",button:"CHÈCHE NAN CIBA",aria:"Rechèch CIBA",title:"Dekouvri CIBA",close:"Fèmen rechèch la",placeholder:"Egzanp: manje, dòmi, lafyèv, tous",input:"Chèche nan CIBA avèk mo kle",search:"CHÈCHE",help:"Sa a se yon rechèch senp ak mo kle. Ekri youn oswa plizyè mo, pa yon kesyon antye.",examples:"Egzanp: manje · kolik · lafyèv · tous",unavailable:"N ap tradui epi revize bibliyotèk rechèch la pou edisyon sa a."},
      ar:{open:"فتح بحث CIBA",button:"ابحثوا في CIBA",aria:"بحث CIBA",title:"استكشفوا CIBA",close:"إغلاق البحث",placeholder:"مثال: التغذية، النوم، الحمى، السعال",input:"البحث في CIBA باستخدام الكلمات المفتاحية",search:"بحث",help:"بحث بسيط بالكلمات المفتاحية. اكتبوا كلمة أو أكثر بدلًا من سؤال كامل.",examples:"أمثلة: التغذية · المغص · الحمى · السعال",unavailable:"تجري ترجمة مكتبة البحث ومراجعتها لهذه النسخة."},
      qu:{open:"Abrir buscador CIBA",button:"CONSULTAR CIBA",aria:"Buscador CIBA",title:"Explora CIBA",close:"Cerrar buscador",placeholder:"Ej.: alimentación, sueño, fiebre, tos",input:"Buscar en CIBA por palabras clave",search:"BUSCAR",help:"Buscador por palabras clave en español mientras se prepara la revisión en Runasimi.",examples:"Ejemplos: alimentación · sueño · fiebre · tos",unavailable:"La biblioteca de búsqueda aún no está traducida al quechua sureño."},
      gn:{open:"Abrir buscador CIBA",button:"CONSULTAR CIBA",aria:"Buscador CIBA",title:"Explora CIBA",close:"Cerrar buscador",placeholder:"Ej.: alimentación, sueño, fiebre, tos",input:"Buscar en CIBA por palabras clave",search:"BUSCAR",help:"Buscador por palabras clave en español mientras se prepara la revisión en Avañe’ẽ.",examples:"Ejemplos: alimentación · sueño · fiebre · tos",unavailable:"La biblioteca de búsqueda aún no está traducida al guaraní paraguayo."},
      nah:{open:"Abrir buscador CIBA",button:"CONSULTAR CIBA",aria:"Buscador CIBA",title:"Explora CIBA",close:"Cerrar buscador",placeholder:"Ej.: alimentación, sueño, fiebre, tos",input:"Buscar en CIBA por palabras clave",search:"BUSCAR",help:"Buscador por palabras clave en español mientras se prepara la revisión en Nawatlahtolli.",examples:"Ejemplos: alimentación · sueño · fiebre · tos",unavailable:"La biblioteca de búsqueda aún no está traducida al náhuatl de la Huasteca."}
    };
    const t = textosBusqueda[idiomaBuscador] || textosBusqueda.es;

    // El oráculo flotante está disponible en portada y páginas interiores.
    // La portada conserva además su buscador integrado como vía alternativa.
    if (document.querySelector('.ciba-global-buscador')) return;

    const contenedor = elemento(
      'div',
      'ciba-global-buscador'
    );

    const boton = elemento(
      'button',
      'ciba-global-oraculo'
    );

    boton.type = 'button';
    boton.setAttribute(
      'aria-label',
      t.open
    );
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute(
      'aria-controls',
      'ciba-busqueda-panel'
    );

    const orbita = elemento(
      'span',
      'ciba-global-orbita'
    );

    const svg = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    );

    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'ciba-global-espiral');
    svg.setAttribute('aria-hidden', 'true');

    const camino = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    );

    camino.setAttribute(
      'd',
      'M50 50 C50 35 70 38 70 52 C70 72 43 78 30 60 C10 32 43 10 66 20 C95 32 92 70 70 84 C42 103 8 78 13 45'
    );

    svg.appendChild(camino);
    boton.append(orbita, svg);

    const etiqueta = elemento(
      'span',
      'ciba-global-etiqueta',
      t.button
    );

    const panel = elemento(
      'section',
      'ciba-global-panel-busqueda'
    );

    panel.id = 'ciba-busqueda-panel';
    panel.setAttribute(
      'aria-label',
      t.aria
    );

    const cabecera = elemento(
      'div',
      'ciba-global-busqueda-cabecera'
    );

    const titulo = elemento(
      'h2',
      'ciba-global-busqueda-titulo',
      t.title
    );

    const cerrar = elemento(
      'button',
      'ciba-global-cerrar',
      '×'
    );

    cerrar.type = 'button';
    cerrar.setAttribute(
      'aria-label',
      t.close
    );

    cabecera.append(titulo, cerrar);

    const formulario = elemento(
      'form',
      'ciba-global-formulario'
    );

    const entrada = elemento(
      'input',
      'ciba-global-entrada'
    );

    entrada.type = 'search';
    entrada.placeholder = t.placeholder;
    entrada.setAttribute(
      'aria-label',
      t.input
    );
    entrada.setAttribute('aria-describedby', 'ciba-oraculo-ayuda');
    entrada.autocomplete = 'off';
    entrada.required = true;

    const enviar = elemento(
      'button',
      'ciba-global-enviar',
      t.search
    );

    enviar.type = 'submit';
    formulario.append(entrada, enviar);

    const resultados = elemento(
      'div',
      'ciba-global-resultados'
    );

    resultados.setAttribute('aria-live', 'polite');

    const ayuda = elemento(
      'p',
      'ciba-global-busqueda-ayuda',
      t.help
    );
    ayuda.id = 'ciba-oraculo-ayuda';
    const ejemplos = elemento(
      'p',
      'ciba-global-busqueda-ejemplos',
      t.examples
    );

    panel.append(cabecera, ayuda, ejemplos, formulario, resultados);

    function cerrarPanel() {
      panel.classList.remove('abierto');
      boton.setAttribute('aria-expanded', 'false');
    }

    function abrirPanel() {
      panel.classList.add('abierto');
      boton.setAttribute('aria-expanded', 'true');

      setTimeout(() => entrada.focus(), 150);
    }

    boton.addEventListener('click', () => {
      if (panel.classList.contains('abierto')) {
        cerrarPanel();
      } else {
        abrirPanel();
      }
    });

    cerrar.addEventListener('click', cerrarPanel);

    formulario.addEventListener(
      'submit',
      async (evento) => {
        evento.preventDefault();
        if (idiomaBuscador !== 'es') {
          resultados.replaceChildren(elemento('p','ciba-global-mensaje',
            t.unavailable));
          return;
        }

        const consulta = normalizar(entrada.value);
        if (!consulta) return;
        const palabrasIgnoradas = new Set(['mi','mis','el','la','los','las','un','una','unos','unas','puede','pueden','puedo','podria','dar','darle','ofrecer','ofrecerle','comer','para','desde','cuando','como','que','es','de','del','y','a','esta','este','bebe','bebes','mes','meses','ano','anos']);
        const terminos = consulta.split(/\s+/).filter((t) => t.length > 1 && !palabrasIgnoradas.has(t) && !/^\d+$/.test(t));
        const seccionSolicitada = resolverSeccion(consulta);

        resultados.replaceChildren(
          elemento(
            'p',
            'ciba-global-mensaje',
            'Consultando el conocimiento de CIBA...'
          )
        );

        try {
          const datos = await obtenerCatalogo();
          const datosAlimentos = await obtenerAlimentos().catch(() => ({ alimentos: [] }));
          const paginas = datos.paginas || [];
          // Entrada de área para que Oráculo encuentre la sección incluso antes
          // de publicar sus diez guías individuales.
          const paginasConAreas = [...paginas, {
            id: 'C6',
            titulo: 'Prevención y seguridad en el hogar',
            descripcion: 'Guía de CIBA para prevenir accidentes domésticos y responder ante riesgos durante los primeros dos años: sueño seguro, atragantamiento, ahogamiento, quemaduras, caídas, electricidad, intoxicaciones, objetos pequeños, humo, monóxido y plan familiar de emergencia.',
            columna: 'C',
            area: 'C6',
            subseccion: 'Prevención y seguridad en el hogar',
            palabras_clave: ['prevencion', 'seguridad', 'accidentes', 'hogar', 'casa', 'riesgos', 'sueño seguro', 'muerte subita', 'atragantamiento', 'asfixia', 'ahogamiento', 'baño seguro', 'quemaduras', 'caidas', 'golpes', 'enchufes', 'electricidad', 'intoxicaciones', 'productos de limpieza', 'medicamentos', 'plantas toxicas', 'objetos pequeños', 'pilas', 'imanes', 'humo', 'monoxido de carbono', 'ventilacion', 'botiquin', 'emergencia', 'primeros auxilios', 'lactante', 'bebe'],
            ruta_publica: 'c/C6/'
          }];

          // Buscar tanto artículos como fichas de la biblioteca de alimentos.
          const coincidencias = paginasConAreas.filter((pagina) => {
            const contenido = normalizar([
              pagina.titulo,
              pagina.descripcion,
              pagina.id,
              pagina.area,
              pagina.subseccion,
              ...(pagina.palabras_clave || [])
            ].join(' '));
            const aciertos = terminos.filter((termino) => contenido.includes(termino)).length;
            return terminos.length ? aciertos / terminos.length >= 0.5 : contenido.includes(consulta);
          });

          const coincidenciasAlimentos = (datosAlimentos.alimentos || []).map((alimento) => {
            const contenido = normalizar([
              alimento.nombre, alimento.categoria, alimento.resumen,
              'edad introduccion cuando desde que edad meses',
              'preparacion preparar ofrecer dar textura trozos pure papilla triturar aplastar',
              'seguridad seguro lavar limpiar cortar retirar semillas cascara',
              'recetas receta cocinar',
              'precauciones alergia atragantamiento riesgo evitar',
              'conservacion conservar guardar refrigerar nevera congelar',
              'beneficios beneficio bueno para que sirve',
              'propiedades nutricionales vitaminas nutrientes fibra proteina calorias grasas',
              'video youtube short',
              ...(alimento.nombres_alternativos || []),
              ...(alimento.palabras_clave || [])
            ].join(' '));
            const aciertos = terminos.filter((termino) => contenido.includes(termino)).length;
            return { alimento, puntuacion: terminos.length ? aciertos / terminos.length : (contenido.includes(consulta) ? 1 : 0) };
          }).filter((item) => item.puntuacion >= 0.5).sort((a,b) => b.puntuacion-a.puntuacion).map((item) => item.alimento);

          resultados.replaceChildren();

          if (!coincidencias.length && !coincidenciasAlimentos.length) {
            resultados.appendChild(
              elemento(
                'p',
                'ciba-global-mensaje',
                'No encontramos coincidencias. Prueba con otras palabras.'
              )
            );
            return;
          }

          coincidenciasAlimentos.slice(0, 10).forEach((alimento) => {
            const ancla = seccionSolicitada ? '--' + seccionSolicitada.clave : '';
            const rutaAlimento = alimento.ruta_publica || 'c/C1/alimentos/';
            const destino = new URL(
              rutaAlimento + '#alimento-' + encodeURIComponent(alimento.id) + ancla,
              RAIZ
            ).href;
            const resultado = enlace(
              destino,
              '',
              'ciba-global-resultado'
            );
            const nombre = elemento('strong', '', alimento.nombre || 'Alimento');
            const descripcion = elemento('small', '', alimento.resumen || 'Consultar ficha de alimento');
            const seccion = elemento(
              'small',
              'ciba-global-subseccion',
              seccionSolicitada
                ? 'Ir directamente a: ' + seccionSolicitada.etiqueta
                : 'Abrir ficha · ' + (alimento.categoria || 'Alimentación')
            );
            resultado.append(nombre, descripcion, seccion);
            resultados.appendChild(resultado);
          });

          coincidencias.slice(0, Math.max(0, 10 - coincidenciasAlimentos.length)).forEach((pagina) => {
            const resultado = enlace(
              urlPublica(pagina.ruta_publica),
              '',
              'ciba-global-resultado'
            );

            const nombre = elemento('strong', '', pagina.titulo || 'Contenido de CIBA');
            const descripcion = elemento('small', '', pagina.descripcion || 'Explorar contenido');
            resultado.append(nombre, descripcion);

            if (pagina.subseccion) {
              resultado.appendChild(
                elemento('small', 'ciba-global-subseccion', 'Sección: ' + pagina.subseccion)
              );
            }

            resultados.appendChild(resultado);
          });
        } catch (error) {
          console.error(
            'CIBA: error en el buscador.',
            error
          );

          resultados.replaceChildren(
            elemento(
              'p',
              'ciba-global-mensaje',
              'No pudimos consultar el catálogo. Inténtalo de nuevo.'
            )
          );
        }
      }
    );

    document.addEventListener('click', (evento) => {
      if (!contenedor.contains(evento.target)) {
        cerrarPanel();
      }
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') cerrarPanel();
    });

    contenedor.append(boton, etiqueta, panel);
    contenedor.classList.add('ciba-oraculo-oculto');
    document.body.appendChild(contenedor);

    // El oráculo aparece cuando el contenido inicial ya está asentado.
    window.setTimeout(() => {
      if (!menuAbierto && !transicionActiva) {
        contenedor.classList.remove('ciba-oraculo-oculto');
      }
    }, 650);

    // Al navegar a otra página o artículo, se desvanece antes del cambio.
    document.addEventListener('click', (evento) => {
      const ancla = evento.target.closest('a[href]');
      if (!ancla || evento.defaultPrevented || evento.button !== 0 ||
          evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey ||
          ancla.target === '_blank') return;
      const destino = new URL(ancla.href, window.location.href);
      if (destino.origin !== window.location.origin ||
          destino.pathname === window.location.pathname) return;
      transicionActiva = true;
      actualizarVisibilidadBuscador();
    }, true);

    // El Oráculo permanece disponible durante toda la lectura.
  }

  function crearPieInstitucional() {
    if (document.querySelector('.ciba-pie-institucional')) return;

    // El pie institucional nuevo es el único pie visible en todas las páginas.
    // Retiramos los cierres antiguos que algunas páginas ya incorporaban.
    document.querySelectorAll('footer:not(.ciba-pie-institucional)').forEach((anterior) => {
      anterior.remove();
    });

    const pie = elemento('footer', 'ciba-pie-institucional');
    const identidad = elemento('p', 'ciba-pie-identidad',
      'CIBA: plataforma digital cubana de educación parental en los primeros mil días de las infancias.');
    const lema = elemento('p', 'ciba-pie-lema', 'Crecemos acompañándonos.');
    const nav = elemento('nav', 'ciba-pie-navegacion');
    nav.setAttribute('aria-label', 'Navegación principal de CIBA');
    const enlaces = [
      ['Crianza', 'c/C1/'],
      ['INFORMÁTICA', 'i/'],
      ['Bienestar', 'b/B1/'],
      ['Acompañamiento', 'a/A1/'],
      ['Configuración de la plataforma', 'plataforma/configuracion/']
    ];
    enlaces.forEach(([nombre, ruta]) => {
      nav.appendChild(enlace(urlPublica(ruta), nombre, 'ciba-pie-enlace'));
    });
    pie.append(identidad, lema, nav);
    document.body.appendChild(pie);
  }


  const CLAVE_PREFERENCIAS = 'ciba-preferencias-lectura-v1';
  const PREFERENCIAS_BASE = {
    texto: '100',
    contraste: 'normal',
    espacio: 'normal',
    ancho: 'normal',
    movimiento: 'normal',
    tema: 'claro'
  };

  function leerPreferencias() {
    try {
      const guardadas = JSON.parse(localStorage.getItem(CLAVE_PREFERENCIAS) || '{}');
      return { ...PREFERENCIAS_BASE, ...guardadas };
    } catch (_) {
      return { ...PREFERENCIAS_BASE };
    }
  }

  function aplicarPreferencias(preferencias = leerPreferencias()) {
    const html = document.documentElement;
    html.dataset.cibaContraste = preferencias.contraste;
    html.dataset.cibaEspacio = preferencias.espacio;
    html.dataset.cibaAncho = preferencias.ancho;
    html.dataset.cibaMovimiento = preferencias.movimiento;
    html.dataset.cibaTema = preferencias.tema || 'claro';
    html.style.fontSize = (16 * Number(preferencias.texto || 100) / 100) + 'px';
    try {
      localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(preferencias));
    } catch (_) {}
    document.querySelectorAll('[data-ciba-setting]').forEach((control) => {
      const clave = control.dataset.cibaSetting;
      const valor = preferencias[clave] || PREFERENCIAS_BASE[clave];
      control.setAttribute('aria-pressed', String(control.dataset.value === valor));
      control.classList.toggle('activo', control.dataset.value === valor);
    });
    document.querySelectorAll('[data-ciba-current]').forEach((nodo) => {
      const clave = nodo.dataset.cibaCurrent;
      const valor = preferencias[clave] || PREFERENCIAS_BASE[clave];
      const etiquetas = {
        texto: { '90':'Pequeña', '100':'Estándar', '110':'Grande', '120':'Muy grande' },
        contraste: { normal:'Estándar', alto:'Alto' },
        espacio: { normal:'Estándar', amplio:'Ampliado' },
        ancho: { normal:'Estándar', amplio:'Amplio' },
        movimiento: { normal:'Habitual', reducido:'Reducido' },
        tema: { claro:'Claro', oscuro:'Oscuro' }
      };
      nodo.textContent = (etiquetas[clave] && etiquetas[clave][valor]) || valor;
    });
  }

  function iniciarPreferencias() {
    aplicarPreferencias();
    document.addEventListener('click', (evento) => {
      const control = evento.target.closest('[data-ciba-setting]');
      if (control) {
        const preferencias = leerPreferencias();
        preferencias[control.dataset.cibaSetting] = control.dataset.value;
        aplicarPreferencias(preferencias);
        return;
      }
      const restablecer = evento.target.closest('[data-ciba-reset]');
      if (restablecer) aplicarPreferencias({ ...PREFERENCIAS_BASE });
    });
  }


  // Microinteracciones ligeras para la iconografía de toda la plataforma.
  // No descarga bibliotecas ni imágenes externas; también cubre componentes dinámicos.
  function activarMicrointeraccionesIconos() {
    const selector = [
      '[class*="icon"]', '[class*="Icon"]', '[class*="ico"]',
      '[class*="simbolo"]', '[class*="espiral"]', '[class*="oraculo"]',
      '[class^="fa-"]', '[class*=" fa-"]', '.fa', '.fas', '.far', '.fab',
      '[class^="bi-"]', '[class*=" bi-"]',
      '[class^="lucide"]', '[class*=" lucide"]', '[data-lucide]',
      '.material-icons', '.material-symbols-outlined',
      '.estado-icono', '.equipo-avatar-sello', '.ciba-info',
      '.ciba-columna-acceso .letra', '.ciba-global-letra',
      'i[class]', '.plataforma-estado i',
      'svg', 'span[aria-hidden="true"]', 'i[aria-hidden="true"]'
    ].join(',');

    const marcar = (raiz) => {
      if (!raiz || raiz.nodeType !== 1) return;
      if (raiz.matches(selector)) raiz.classList.add('ciba-icono-vivo');
      raiz.querySelectorAll(selector).forEach((nodo) => {
        nodo.classList.add('ciba-icono-vivo');
      });
    };

    marcar(document.body);
    const observador = new MutationObserver((cambios) => {
      cambios.forEach((cambio) => {
        cambio.addedNodes.forEach((nodo) => marcar(nodo));
      });
    });
    observador.observe(document.body, { childList: true, subtree: true });
  }


  // Vectores editoriales SVG: aparecen al entrar en pantalla, también en móvil.
  // Se insertan solo en aperturas de sección y párrafos introductorios para evitar ruido.
  function activarVectoresDeLectura() {
    const articulos = document.querySelectorAll('.ciba-articulo');
    if (!articulos.length) return;

    const NS = 'http://www.w3.org/2000/svg';
    const motivos = [
      {
        clase: 'hoja',
        trazos: [
          ['path', 'M8 37 C8 17 22 7 39 8 C39 25 29 39 8 37 Z'],
          ['path', 'M9 37 C17 27 25 20 37 10'],
          ['path', 'M20 27 C19 20 15 17 11 15']
        ]
      },
      {
        clase: 'espiral',
        trazos: [
          ['path', 'M24 24 C24 16 36 16 36 25 C36 39 14 40 10 25 C5 5 35 1 43 18'],
          ['path', 'M24 24 C27 21 30 24 28 27 C26 30 21 28 21 24']
        ]
      },
      {
        clase: 'vinculo',
        trazos: [
          ['path', 'M8 25 C8 14 17 8 25 14 C32 19 31 29 24 34'],
          ['path', 'M40 23 C40 34 31 40 23 34 C16 29 17 19 24 14'],
          ['path', 'M17 24 L31 24']
        ]
      }
    ];

    function crearVector(indice, tipo) {
      const motivo = motivos[indice % motivos.length];
      const marca = document.createElement('span');
      marca.className = 'ciba-vector-lectura ciba-vector-' + motivo.clase + ' ciba-vector-' + tipo;
      marca.setAttribute('aria-hidden', 'true');
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 48 48');
      svg.setAttribute('focusable', 'false');
      motivo.trazos.forEach(([etiqueta, d]) => {
        const trazo = document.createElementNS(NS, etiqueta);
        trazo.setAttribute('d', d);
        trazo.setAttribute('class', 'ciba-vector-trazo');
        svg.appendChild(trazo);
      });
      marca.appendChild(svg);
      return marca;
    }

    let indice = 0;
    const observados = [];
    articulos.forEach((articulo) => {
      const cabecera = articulo.querySelector('.cabecera-articulo');
      const primerParrafo = cabecera && cabecera.nextElementSibling;
      if (primerParrafo && primerParrafo.matches('p') && !primerParrafo.querySelector('.ciba-vector-lectura')) {
        primerParrafo.prepend(crearVector(indice++, 'parrafo'));
        observados.push(primerParrafo.querySelector('.ciba-vector-lectura'));
      }

      articulo.querySelectorAll('h2, h3').forEach((titulo) => {
        if (titulo.querySelector('.ciba-vector-lectura')) return;
        titulo.prepend(crearVector(indice++, 'titulo'));
        observados.push(titulo.querySelector('.ciba-vector-lectura'));

        const siguiente = titulo.nextElementSibling;
        if (siguiente && siguiente.matches('p') && !siguiente.querySelector('.ciba-vector-lectura')) {
          siguiente.prepend(crearVector(indice++, 'parrafo'));
          observados.push(siguiente.querySelector('.ciba-vector-lectura'));
        }
      });
    });

    if (!observados.length) return;
    const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.cibaMovimiento === 'reducido';

    if (movimientoReducido || !('IntersectionObserver' in window)) {
      observados.forEach((marca) => marca.classList.add('ciba-vector-visible'));
      return;
    }

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('ciba-vector-visible');
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

    observados.forEach((marca) => observador.observe(marca));
  }

  function iniciar() {
    iniciarPreferencias();
    activarMicrointeraccionesIconos();
    activarVectoresDeLectura();
    cargarEstilos();
    crearPieInstitucional();
    crearMenu();
    crearBuscador();
    actualizarSelectorIdiomas();

    document.documentElement.dataset.cibaGlobal = 'listo';
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      iniciar,
      { once: true }
    );
  } else {
    iniciar();
  }
})();
