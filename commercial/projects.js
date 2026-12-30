/* Contenido de la sección commercial, en el orden en que aparece en el menú.
   Con titulo y proyectos es una sección desplegable; solo con id es una
   sección directa, que muestra sus fotos al tocar el título.
   id:     va en la dirección (commercial/#converse) y es la carpeta en photos/commercial/
   tipo:   opcional, lo que sigue al nombre en el título ("Converse I product")
   editoriales: opcional, una pantalla por editorial con recorrido horizontal;
           serie es la subcarpeta de fotos y nombre es el título que se ve
   Las fotos de cada id están en fotos.js. */
const GRUPOS = [
  {
    titulo: "fashion Brands",
    proyectos: [
      { id: "voodoo", nombre: "Voodoo" },
      { id: "converse", nombre: "Converse", tipo: "product" },
      { id: "revolver", nombre: "Revolver" },
      { id: "polonia-cruz-1", nombre: "Polonia Cruz I" },
      { id: "polonia-cruz-2", nombre: "Polonia Cruz II" },
      { id: "polonia-cruz-3", nombre: "Polonia Cruz III" },
      { id: "polonia-cruz-4", nombre: "Polonia Cruz IV" },
      { id: "cabinet-oseo", nombre: "Cabinet Oseo" },
      { id: "black-mamba", nombre: "Black Mamba" },
      { id: "black-mamba-products", nombre: "Black Mamba products" },
      { id: "mmw", nombre: "MMW" },
      { id: "ml-jewelry", nombre: "ML Jewelry" },
      { id: "maria-vazquez", nombre: "María Vázquez" },
      { id: "maria-vazquez-baf", nombre: "María Vázquez BAF" },
    ],
  },
  {
    id: "editorial",
    nombre: "editorial",
    editoriales: [
      { serie: "ctl", nombre: "CTL" },
      { serie: "d-mag", nombre: "D MAG" },
      { serie: "jime-lean", nombre: "Jime Lean" },
      { serie: "new-kids", nombre: "New kids on the block" },
      { serie: "vane", nombre: "Vane" },
      { serie: "wkd", nombre: "WKD" },
    ],
  },
  { id: "still-life", nombre: "still life" },
  { id: "adv", nombre: "Adv." },
];
