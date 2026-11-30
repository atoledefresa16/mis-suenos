const formulario = document.getElementById("formulario-auth");
const campoNombre = document.getElementById("campo-nombre");
const nombre = document.getElementById("nombre");
const titulo = document.getElementById("titulo-formulario");
const descripcion = document.getElementById("descripcion-formulario");
const botonEnviar = document.getElementById("boton-enviar");
const botonCambio = document.getElementById("boton-cambio");
const textoCambio = document.getElementById("texto-cambio");
const mensaje = document.getElementById("mensaje-auth");

let modoRegistro = false;

botonCambio.addEventListener("click", () => {
  modoRegistro = !modoRegistro;
  mensaje.textContent = "";
  formulario.reset();

  campoNombre.hidden = !modoRegistro;
  nombre.required = modoRegistro;

  if (modoRegistro) {
    titulo.textContent = "Comienza tu viaje";
    descripcion.textContent = "Crea tu cuenta para guardar tus propios sueños.";
    botonEnviar.textContent = "Crear cuenta";
    textoCambio.textContent = "¿Ya tienes una cuenta?";
    botonCambio.textContent = "Iniciar sesión";
    document.getElementById("contrasena").autocomplete = "new-password";
  } else {
    titulo.textContent = "Me alegra volver a verte";
    descripcion.textContent = "Inicia sesión para continuar tu viaje.";
    botonEnviar.textContent = "Iniciar sesión";
    textoCambio.textContent = "¿Aún no tienes cuenta?";
    botonCambio.textContent = "Crear cuenta";
    document.getElementById("contrasena").autocomplete = "current-password";
  }
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensaje.textContent = "";

  const correo = document.getElementById("correo").value.trim();
  const contrasena = document.getElementById("contrasena").value;

  if (!correo || !contrasena || (modoRegistro && !nombre.value.trim())) {
    mensaje.textContent = "Completa todos los campos para continuar.";
    return;
  }

  if (contrasena.length < 6) {
    mensaje.textContent = "La contraseña debe tener al menos 6 caracteres.";
    return;
  }

  mensaje.textContent = "Conectando...";
  botonEnviar.disabled = true;

  try {
    // Si es registro va a /registro, si es login va a /login
    const url = modoRegistro ? "http://localhost:3000/registro" : "http://localhost:3000/login";

    const datosAEnviar = modoRegistro
      ? { nombre: nombre.value.trim(), correo, contrasena }
      : { correo, contrasena };

    const respuesta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosAEnviar),
    });

    const datos = await respuesta.json();

    if (datos.error) {
      mensaje.textContent = datos.error;
      botonEnviar.disabled = false;
      return;
    }

    // Guardamos quién inició sesión
    localStorage.setItem("usuario", JSON.stringify({ id: datos.id, nombre: datos.nombre || nombre.value.trim() }));

    if (modoRegistro) {
      mensaje.textContent = "¡Cuenta creada! Ahora puedes iniciar sesión.";
      // Lo pasamos a modo login automáticamente
      botonCambio.click();
    } else {
      mensaje.textContent = datos.mensaje + " ❤️ Redirigiendo...";
      setTimeout(() => {
        window.location.href = "mapa.html";
      }, 1500);
    }

  } catch (error) {
    mensaje.textContent = "No se pudo conectar con el servidor. ¿Está corriendo node servidor.js?";
  }

  botonEnviar.disabled = false;
});