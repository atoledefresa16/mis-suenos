
const API_URL = "http://localhost:3000";

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const encabezados = {
    "Authorization": "Bearer " + token
};

async function peticion(url, opciones = {}) {
    const respuesta = await fetch(API_URL + url, {
        ...opciones,
        headers: {
            ...encabezados,
            ...(opciones.headers || {})
        }
    });

    if (respuesta.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        window.location.href = "login.html";
        throw new Error("Tu sesión terminó.");
    }

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(datos.error || "Ocurrió un error.");
    }

    return datos;
}

// PERFIL
async function cargarPerfil() {
    const perfil = await peticion("/api/perfil");
    document.getElementById("nombre-usuario").textContent = perfil.nombre;
}

document.getElementById("cerrar-sesion").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "login.html";
});

// MAPA
const mapa = L.map("mapa").setView([19.4326, -99.1332], 5);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    
    attribution: "&copy; OpenStreetMap"
}).addTo(mapa);
setTimeout(() => {
  mapa.invalidateSize();
}, 500);

let latitudSeleccionada = null;
let longitudSeleccionada = null;
const marcadores = L.layerGroup().addTo(mapa);

mapa.on("click", (evento) => {
    latitudSeleccionada = evento.latlng.lat;
    longitudSeleccionada = evento.latlng.lng;

    document.getElementById("coordenadas").textContent =
        "Punto seleccionado: " +
        latitudSeleccionada.toFixed(5) + ", " +
        longitudSeleccionada.toFixed(5);

    L.popup()
        .setLatLng(evento.latlng)
        .setContent("Aquí puedes guardar un recuerdo ♡")
        .openOn(mapa);
});

async function cargarLugares() {
    const lugares = await peticion("/api/lugares");

    marcadores.clearLayers();

    const lista = document.getElementById("lista-lugares");
    lista.replaceChildren();

    lugares.forEach((lugar) => {
        const marcador = L.marker([
            Number(lugar.latitud),
            Number(lugar.longitud)
        ]).addTo(marcadores);

        marcador.bindPopup(
            `<strong>${escapar(lugar.nombre)}</strong><br>${escapar(lugar.descripcion || "")}`
        );

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta";

        const titulo = document.createElement("h4");
        titulo.textContent = lugar.nombre;

        const descripcion = document.createElement("p");
        descripcion.textContent = lugar.descripcion || "Sin descripción.";

        const boton = document.createElement("button");
        boton.textContent = "Eliminar";
        boton.className = "eliminar";

        boton.addEventListener("click", async () => {
            if (!confirm("¿Quieres eliminar este lugar?")) return;

            try {
                await peticion("/api/lugares/" + lugar.id, {
                    method: "DELETE"
                });

                cargarLugares();
            } catch (error) {
                alert(error.message);
            }
        });

        tarjeta.append(titulo, descripcion, boton);
        lista.appendChild(tarjeta);
    });
}

document.getElementById("formulario-lugar").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const mensaje = document.getElementById("mensaje-lugar");

    if (latitudSeleccionada === null || longitudSeleccionada === null) {
        mensaje.textContent = "Primero selecciona un punto en el mapa.";
        return;
    }

    try {
        await peticion("/api/lugares", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            nombre: document.getElementById("lugar-nombre").value,
descripcion: document.getElementById("lugar-descripcion").value,
latitud: latitudSeleccionada,
longitud: longitudSeleccionada,
foto: fotoBase64,
frase: document.getElementById("lugar-frase").value,
fecha_meta: document.getElementById("lugar-fecha").value,
logrado: 0
            })
        });

        evento.target.reset();
        latitudSeleccionada = null;
        longitudSeleccionada = null;
        document.getElementById("coordenadas").textContent =
            "Selecciona un punto en el mapa.";

        mensaje.textContent = "¡Tu lugar quedó guardado! ♡";
        cargarLugares();

    } catch (error) {
        mensaje.textContent = error.message;
    }
});

// RECUERDOS Y FOTOGRAFÍAS
async function cargarRecuerdos() {
    const recuerdos = await peticion("/api/recuerdos");

    const galeria = document.getElementById("lista-recuerdos");
    galeria.replaceChildren();

    recuerdos.forEach((recuerdo) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "recuerdo";

        if (recuerdo.imagen) {
            const imagen = document.createElement("img");
            imagen.src = API_URL + recuerdo.imagen;
            imagen.alt = recuerdo.titulo;
            tarjeta.appendChild(imagen);
        }

        const titulo = document.createElement("h3");
        titulo.textContent = recuerdo.titulo;

        const texto = document.createElement("p");
        texto.textContent = recuerdo.texto || "";

        const boton = document.createElement("button");
        boton.textContent = "Eliminar recuerdo";
        boton.className = "eliminar";

        boton.addEventListener("click", async () => {
            if (!confirm("¿Quieres eliminar este recuerdo?")) return;

            try {
                await peticion("/api/recuerdos/" + recuerdo.id, {
                    method: "DELETE"
                });

                cargarRecuerdos();
            } catch (error) {
                alert(error.message);
            }
        });

        tarjeta.append(titulo, texto, boton);
        galeria.appendChild(tarjeta);
    });
}

document.getElementById("formulario-recuerdo").addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const mensaje = document.getElementById("mensaje-recuerdo");
    const formulario = new FormData();

    formulario.append("titulo", document.getElementById("recuerdo-titulo").value);
    formulario.append("texto", document.getElementById("recuerdo-texto").value);

    const archivo = document.getElementById("recuerdo-imagen").files[0];

    if (archivo) {
        formulario.append("imagen", archivo);
    }

    try {
        await peticion("/api/recuerdos", {
            method: "POST",
            body: formulario
        });

        evento.target.reset();
        mensaje.textContent = "¡Tu recuerdo quedó guardado! ♡";
        cargarRecuerdos();

    } catch (error) {
        mensaje.textContent = error.message;
    }
});

// Evitar insertar texto de los usuarios como HTML
function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

// INICIAR PANEL
async function iniciarPanel() {
    try {
        await cargarPerfil();
        await cargarLugares();
        await cargarRecuerdos();

        setTimeout(() => mapa.invalidateSize(), 200);
    } catch (error) {
        console.error(error);
    }
}

iniciarPanel();
// Vista previa de la foto
let fotoBase64 = "";
document.getElementById("lugar-foto").addEventListener("change", (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = () => {
    fotoBase64 = lector.result;
    const vista = document.getElementById("vista-foto");
    vista.src = fotoBase64;
    vista.style.display = "block";
  };
  lector.readAsDataURL(archivo);
});