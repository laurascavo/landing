/* Contenido de la sección commercial, en el orden en que aparece en el menú.
   Con titulo y proyectos es una sección desplegable; con id y fotos es una
   sección directa, que muestra sus fotos al tocar el título.
   id:     va en la dirección (commercial/#converse) y es la carpeta en photos/commercial/
   tipo:   opcional, lo que sigue al nombre en el título ("Converse I product")
   fotos:  [archivo, ancho, alto] en píxeles, en el orden en que se ven */
const GRUPOS = [
  {
    titulo: "fashion Brands",
    proyectos: [
      { id: "converse", nombre: "Converse", tipo: "product", fotos: [["01.jpg", 1072, 713]] },
      { id: "revolver", nombre: "Revolver", fotos: [] },
      { id: "polonia-cruz-1", nombre: "Polonia Cruz I", fotos: [] },
      { id: "polonia-cruz-2", nombre: "Polonia Cruz II", fotos: [] },
      { id: "polonia-cruz-3", nombre: "Polonia Cruz III", fotos: [] },
      { id: "polonia-cruz-4", nombre: "Polonia Cruz IV", fotos: [] },
      { id: "cabinet-oseo", nombre: "Cabinet Oseo", fotos: [] },
      { id: "black-mamba", nombre: "Black Mamba", fotos: [] },
      { id: "black-mamba-products", nombre: "Black Mamba products", fotos: [] },
      { id: "mmw", nombre: "MMW", fotos: [] },
      { id: "ml-jewelry", nombre: "ML Jewelry", fotos: [] },
      { id: "maria-vazquez", nombre: "María Vázquez", fotos: [] },
      { id: "maria-vazquez-baf", nombre: "María Vázquez BAF", fotos: [] },
    ],
  },
  { id: "editorial", nombre: "editorial", fotos: [] },
  { id: "adv", nombre: "Adv.", fotos: [] },
];
