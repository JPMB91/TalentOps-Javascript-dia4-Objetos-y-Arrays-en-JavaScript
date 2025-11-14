console.log("=== SISTEMA DE GESTIÓN DE BIBLIOTECA ===\n");

// Base de datos de libros
const libros = [
  {
    id: 1,
    titulo: "JavaScript: The Good Parts",
    autor: "Douglas Crockford",
    genero: "Programación",
    disponible: true,
  },
  {
    id: 2,
    titulo: "Clean Code",
    autor: "Robert C. Martin",
    genero: "Programación",
    disponible: false,
  },
  {
    id: 3,
    titulo: "The Pragmatic Programmer",
    autor: "Andrew Hunt",
    genero: "Programación",
    disponible: true,
  },
  {
    id: 4,
    titulo: "1984",
    autor: "George Orwell",
    genero: "Ficción",
    disponible: false,
  },
  {
    id: 5,
    titulo: "To Kill a Mockingbird",
    autor: "Harper Lee",
    genero: "Ficción",
    disponible: false,
  },
];

const usuarios = [
  {
    id: 1,
    nombre: "test",
    email: "test@test.com",
    librosSolicitados: [
      {
        id: 4,
        fechaPrestamo: "2025-11-10T15:30:45.123Z",
        fechaLimiteDevolucion: "2025-11-12T15:30:45.123Z",
        fechaDevolucionEfectiva: null,
        titulo: "1984",
        autor: "George Orwell",
        genero: "Ficción",
        disponible: true,
      },
      {
        id: 5,
        fechaPrestamo: "2025-11-13T15:30:45.123Z",
        fechaLimiteDevolucion: "2025-11-25T15:30:45.123Z",
        fechaDevolucionEfectiva: "2025-11-13T15:30:45.123Z",
        titulo: "To Kill a Mockingbird",
        autor: "Harper Lee",
        genero: "Ficción",
        disponible: false,
      },
    ],
  },
  {
    id: 2,
    nombre: "test",
    email: "test@test.com",
    librosSolicitados: [
      {
        id: 1,
        titulo: "JavaScript: The Good Parts",
        autor: "Douglas Crockford",
        genero: "Programación",
        disponible: true,
      },
      {
        id: 2,
        titulo: "Clean Code",
        autor: "Robert C. Martin",
        genero: "Programación",
        disponible: false,
      },
    ],
  },
];

// Sistema de gestión
const biblioteca = {
  // Obtener libros disponibles
  obtenerDisponibles() {
    return libros.filter((libro) => libro.disponible);
  },

  // Buscar libros por título o autor
  buscar(criterio) {
    const termino = criterio.toLowerCase();
    return libros.filter(
      (libro) =>
        libro.titulo.toLowerCase().includes(termino) ||
        libro.autor.toLowerCase().includes(termino)
    );
  },

  // Prestar libro
  prestar(idLibro, idUsuario, cantidadDias) {
    const libro = libros.find((l) => l.id === idLibro);

    const usuario = this.buscarUsuarioPorId(idUsuario);

    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };

    if (!usuario || usuario.exito === false)
      return { exito: false, mensaje: "Usuario no encontrado" };

    if (!libro.disponible)
      return { exito: false, mensaje: "Libro no disponible" };

    libro.disponible = false;

    const fechaHoy = new Date();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + cantidadDias);

    // fechas + informacion del libro
    usuario.librosSolicitados.push({
      ...libro,
      fechaPrestamo: fechaHoy.toISOString(),
      fechaLimiteDevolucion: fechaLimite.toISOString(),
      fechaDevolucionEfectiva: null,
    });

    return {
      exito: true,
      mensaje: `Libro "${libro.titulo}" prestado exitosamente`,
    };
  },

  calcularMultaPorAtraso(idLibro, idUsuario) {
    const sancionDiaria = 500;

    const usuario = this.buscarUsuarioPorId(idUsuario);

    const libroSolicitado = usuario.librosSolicitados.find(
      (l) => l.id === idLibro
    );

    const fechaEsperadaDevolucion = usuario.librosSolicitados.find(
      (l) => l.id === idLibro
    ).fechaLimiteDevolucion;

    const fechaDevolucion = libroSolicitado.fechaDevolucionEfectiva;
    const diasAtrasados = Math.floor(
      ((fechaEsperadaDevolucion - fechaDevolucion) / 1000) * 60 * 60 * 24
    );

    if (diasAtrasados > 0) {
      return diasAtrasados * sancionDiaria;
    }
    return 0;
  },

  // Devolver libro
  devolver(idLibro, idUsuario) {
    const libro = libros.find((l) => l.id === idLibro);
    const usuario = this.buscarUsuarioPorId(idUsuario);

    if (!usuario || usuario.exito === false)
      return { exito: false, mensaje: "Usuario no encontrado" };

    if (!libro) return { exito: false, mensaje: "Libro no encontrado" };
    if (libro.disponible)
      return { exito: false, mensaje: "Este libro ya está disponible" };

    const libroSolicitado = usuario.librosSolicitados.find(
      (l) => l.id === idLibro
    );
    if (libroSolicitado) {
      libroSolicitado.fechaDevolucionEfectiva = new Date().toISOString();
    }
    libro.disponible = true;

    // aplicacion calculo de multas.

    const calcularMulta = this.calcularMultaPorAtraso(idLibro, idUsuario);

    calcularMulta > 0
      ? {
          exito: true,
          mensaje: `Libro "${libro.titulo}" devuelto exitosamente`,
        }
      : {
          exito: true,
          mensaje: `Libro "${libro.titulo}" devuelto exitosamente. Por atraso, debe pagar una multa de ${calcularMulta}`,
        };
  },

  // Estadísticas
  obtenerEstadisticas() {
    const total = libros.length;
    const disponibles = libros.filter((l) => l.disponible).length;
    const prestados = total - disponibles;

    // Agrupar por género usando reduce
    const porGenero = libros.reduce((acc, libro) => {
      acc[libro.genero] = (acc[libro.genero] || 0) + 1;
      return acc;
    }, {});

    return { total, disponibles, prestados, porGenero };
  },

  buscarUsuarioPorId(idUsuario) {
    const usuario = usuarios.find((u) => u.id === idUsuario);
    if (!usuario) return { exito: false, mensaje: "Usuario no encontrado" };

    return usuario;
  },

  obtenerLibrosPorUsuario(idUsuario) {
    const usuario = this.buscarUsuarioPorId(idUsuario);

    const librosSolicitados = usuario.librosSolicitados;

    if (librosSolicitados.length === 0)
      return "Este usuario no ha solicitado libros aún";

    return librosSolicitados;
  },
};

// Demostraciones prácticas
console.log("📚 LIBROS DISPONIBLES:");
biblioteca.obtenerDisponibles().forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n🔍 BÚSQUEDA 'JavaScript':");
biblioteca.buscar("JavaScript").forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n📊 ESTADÍSTICAS:");
const stats = biblioteca.obtenerEstadisticas();
console.log(`Total de libros: ${stats.total}`);
console.log(`Disponibles: ${stats.disponibles}`);
console.log(`Prestados: ${stats.prestados}`);
console.log("Por género:", stats.porGenero);

//considera tanto el id del usuario como el del libro
console.log("\n📖 OPERACIONES DE PRÉSTAMO:");
console.log(biblioteca.prestar(1, 2, 10).mensaje);
console.log(biblioteca.prestar(1, 5, 24).mensaje); // Intento fallido
console.log(biblioteca.devolver(4, 1).mensaje);

console.log("\n📖 Libros PRESTADOS POR USUARIO ID:");
const librosPrestados = biblioteca.obtenerLibrosPorUsuario(1);
librosPrestados.forEach(({ titulo, autor }) => {
  console.log(`- "${titulo}" por ${autor}`);
});

console.log("\n=== DEMOSTRACIÓN DE DESTRUCTURING ===\n");

// búsqueda avanzada por múltiples criterios,
// sistema de usuarios con historial de préstamos,
//  cálculo de multas por retrasos,
//  y reportes de popularidad de libros.
//  Usa destructuring, métodos modernos de arrays y objetos para implementar estas características.

// Función que usa destructuring extensivamente
function procesarPrestamo({ id, titulo, autor, disponible }) {
  if (!disponible) {
    return `❌ "${titulo}" no está disponible`;
  }

  const resultado = biblioteca.prestar(id);
  return resultado.exito
    ? `✅ ${resultado.mensaje}`
    : `❌ ${resultado.mensaje}`;
}

// Procesar múltiples libros con destructuring
const librosParaProcesar = [
  {
    id: 1,
    titulo: "JavaScript: The Good Parts",
    autor: "Douglas Crockford",
    disponible: true,
  },
  { id: 4, titulo: "1984", autor: "George Orwell", disponible: true },
];

librosParaProcesar.forEach((libro) => {
  console.log(procesarPrestamo(libro));
});

// Destructuring en bucles
console.log("\n📋 LISTADO DE LIBROS CON DESTRUCTURING:");
for (const { titulo, autor, genero, disponible } of libros) {
  const estado = disponible ? "✅ Disponible" : "❌ Prestado";
  console.log(`${titulo} - ${autor} (${genero}) ${estado}`);
}

// Estadísticas avanzadas usando métodos modernos
console.log("\n🎯 ANÁLISIS AVANZADO:");
const librosPorGenero = libros.reduce((acc, { genero, disponible }) => {
  if (!acc[genero]) acc[genero] = { total: 0, disponibles: 0 };
  acc[genero].total++;
  if (disponible) acc[genero].disponibles++;
  return acc;
}, {});

Object.entries(librosPorGenero).forEach(([genero, stats]) => {
  console.log(`${genero}: ${stats.disponibles}/${stats.total} disponibles`);
});
