/* ============================================================
   FERREX — Catálogo de productos
   Precios en soles peruanos (PEN) y referenciales.
   ============================================================ */

window.JC_CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'herramientas', label: 'Herramientas' },
  { id: 'electricidad', label: 'Electricidad' },
  { id: 'plomeria', label: 'Plomería' },
  { id: 'pinturas', label: 'Pinturas' },
  { id: 'tornilleria', label: 'Tornillería' },
  { id: 'seguridad', label: 'Seguridad' }
];

window.JC_PRODUCTS = [
  /* ---------- Herramientas ---------- */
  {
    id: 'taladro-percutor',
    category: 'herramientas',
    name: 'Taladro percutor 1/2"',
    description: 'Taladro eléctrico de alto torque, ideal para concreto, metal y madera. 710W.',
    price: 189.00,
    unit: 'unidad',
    icon: 'drill',
    badge: 'Más pedido',
    image: 'assets/products/taladro.jpg'
  },
  {
    id: 'martillo-carpintero',
    category: 'herramientas',
    name: 'Martillo carpintero 16 oz',
    description: 'Mango ergonómico de fibra de vidrio, cabeza de acero forjado.',
    price: 32.00,
    unit: 'unidad',
    icon: 'hammer',
    image: 'assets/products/martillo.jpg'
  },
  {
    id: 'juego-llaves',
    category: 'herramientas',
    name: 'Juego de llaves mixtas',
    description: 'Set de 12 piezas en acero cromo-vanadio, medidas 6mm a 22mm.',
    price: 65.00,
    unit: 'juego',
    icon: 'wrench',
    image: 'assets/products/llaves.jpg'
  },
  {
    id: 'cinta-metrica',
    category: 'herramientas',
    name: 'Cinta métrica 5 m',
    description: 'Cinta retráctil con carcasa reforzada y freno, graduación en mm/pulgadas.',
    price: 18.00,
    unit: 'unidad',
    icon: 'ruler',
    image: 'assets/products/cinta.jpg'
  },

  /* ---------- Electricidad ---------- */
  {
    id: 'cable-thw',
    category: 'electricidad',
    name: 'Cable THW 2.5 mm² (rollo)',
    description: 'Rollo x 100 m, cobre 100%, aislante termoplástico para instalaciones eléctricas.',
    price: 85.00,
    unit: 'rollo',
    icon: 'bolt',
    badge: 'Más pedido',
    image: 'assets/products/cables.jpg'
  },
  {
    id: 'foco-led',
    category: 'electricidad',
    name: 'Foco LED 12W',
    description: 'Luz blanca fría, ahorro de energía hasta 80%, vida útil 25,000 horas.',
    price: 9.90,
    unit: 'unidad',
    icon: 'bolt',
    image: 'assets/products/foco.jpg'
  },
  {
    id: 'tomacorriente-doble',
    category: 'electricidad',
    name: 'Tomacorriente doble',
    description: 'Con toma a tierra, placa incluida, acabado resistente y seguro.',
    price: 14.50,
    unit: 'unidad',
    icon: 'plug',
    image: 'assets/products/tomacorriente.jpg'
  },

  /* ---------- Plomería ---------- */
  {
    id: 'tubo-pvc',
    category: 'plomeria',
    name: 'Tubo PVC 1/2" x 3 m',
    description: 'Tubería para agua fría, presión nominal, unión por pegamento.',
    price: 12.00,
    unit: 'unidad',
    icon: 'pipe',
    image: 'assets/products/tubos.jpg'
  },
  {
    id: 'grifo-lavatorio',
    category: 'plomeria',
    name: 'Grifo para lavatorio',
    description: 'Cuerpo de latón cromado, manija ergonómica, incluye conexiones.',
    price: 45.00,
    unit: 'unidad',
    icon: 'pipe',
    badge: 'Nuevo',
    image: 'assets/products/grifo.jpg'
  },
  {
    id: 'cinta-teflon',
    category: 'plomeria',
    name: 'Cinta teflón 3/4"',
    description: 'Sellador de roscas para conexiones de agua y gas, rollo de 10 m.',
    price: 2.50,
    unit: 'unidad',
    icon: 'pipe',
    image: 'assets/products/cinta.jpg'
  },

  /* ---------- Pinturas ---------- */
  {
    id: 'pintura-latex',
    category: 'pinturas',
    name: 'Pintura látex 1 galón',
    description: 'Acabado mate lavable para interiores, alto rendimiento y cobertura.',
    price: 58.00,
    unit: 'galón',
    icon: 'paint',
    badge: 'Más pedido',
    image: 'assets/products/pintura.jpg'
  },
  {
    id: 'rodillo-pintura',
    category: 'pinturas',
    name: 'Rodillo de pintura 9"',
    description: 'Felpa anti-gota, mango cómodo, ideal para muros y techos.',
    price: 16.00,
    unit: 'unidad',
    icon: 'paint',
    image: 'assets/products/rodillo.jpg'
  },
  {
    id: 'brocha-2pulg',
    category: 'pinturas',
    name: 'Brocha 2"',
    description: 'Cerdas sintéticas resistentes, acabado uniforme para cortes y detalles.',
    price: 8.50,
    unit: 'unidad',
    icon: 'paint',
    image: 'assets/products/brocha.jpg'
  },

  /* ---------- Tornillería ---------- */
  {
    id: 'tornillos-madera',
    category: 'tornilleria',
    name: 'Tornillos para madera (x100)',
    description: 'Acero zincado, punta fina, cabeza plana. Medidas surtidas.',
    price: 15.00,
    unit: 'pack x100',
    icon: 'screw',
    image: 'assets/products/tornillos.jpg'
  },
  {
    id: 'pernos-anclaje',
    category: 'tornilleria',
    name: 'Pernos de anclaje 3/8" (x10)',
    description: 'Anclaje de expansión para concreto, alta resistencia.',
    price: 22.00,
    unit: 'pack x10',
    icon: 'screw',
    image: 'assets/products/tornillos.jpg'
  },
  {
    id: 'clavos-acero',
    category: 'tornilleria',
    name: 'Clavos de acero 2" (x1 kg)',
    description: 'Clavos para construcción general, acabado brillante.',
    price: 9.00,
    unit: 'kg',
    icon: 'screw',
    image: 'assets/products/tornillos.jpg'
  },

  /* ---------- Seguridad ---------- */
  {
    id: 'casco-seguridad',
    category: 'seguridad',
    name: 'Casco de seguridad',
    description: 'Casco dieléctrico con ajuste de matraca, certificado para obra.',
    price: 28.00,
    unit: 'unidad',
    icon: 'shield',
    image: 'assets/products/casco.jpg'
  },
  {
    id: 'guantes-trabajo',
    category: 'seguridad',
    name: 'Guantes de trabajo',
    description: 'Recubrimiento antideslizante, protección y comodidad para uso rudo.',
    price: 12.00,
    unit: 'par',
    icon: 'shield',
    image: 'assets/products/guantes.jpg'
  },
  {
    id: 'candado-bronce',
    category: 'seguridad',
    name: 'Candado de bronce 40mm',
    description: 'Cuerpo macizo, arco de acero templado, incluye 3 llaves.',
    price: 19.00,
    unit: 'unidad',
    icon: 'shield',
    badge: 'Recomendado',
    image: 'assets/products/candado.jpg'
  }
];

window.JC_FACEBOOK_URL = 'https://www.facebook.com/share/1CSAyEig69/';
window.JC_TIKTOK_URL = 'https://www.tiktok.com/@inversionesferrex?_r=1&_t=ZS-9C87gQBwEbp';
window.JC_WHATSAPP_NUMBER = '51999999999';
