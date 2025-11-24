// =================================================================
// SIMULACIÓN DE BASE DE DATOS Y DATOS PREDEFINIDOS
// =================================================================

// Lista de lavadores disponibles (¡CON FOTOS!)
const LAVADORES = [
    { id: 'L001', nombre: 'Juan Pérez', fotoUrl: 'https://i.ibb.co/L9QkM1q/juan-perez.jpg' },
    { id: 'L002', nombre: 'María López', fotoUrl: 'https://i.ibb.co/S6FvN3Y/maria-lopez.jpg' },
    { id: 'L003', nombre: 'Carlos Ruiz', fotoUrl: 'https://i.ibb.co/Q8Rj2Z1/carlos-ruiz.jpg' }
];

// Datos bancarios
const DATOS_BANCO = {
    banco: "Banco Ejemplo de Transferencia",
    nombreCuenta: "Tu Nombre / Nombre de la Empresa",
    numeroCuenta: "1234567890",
    rut: "12.345.678-9",
    tipoCuenta: "Cuenta Corriente"
};

// Array que simula la base de datos de reservas, cargando desde localStorage
let reservas = JSON.parse(localStorage.getItem('autolavadoReservas')) || [];

// =================================================================
// FUNCIONES DE UTILIDAD Y PERSISTENCIA
// =================================================================

/**
 * Guarda el array de reservas en el almacenamiento local del navegador.
 */
function guardarReservas() {
    localStorage.setItem('autolavadoReservas', JSON.stringify(reservas));
}

/**
 * Busca el objeto completo del lavador usando su ID.
 * @param {string} id ID del lavador.
 * @returns {Object|null} Objeto del lavador, o null si no se encuentra.
 */
function getLavador(id) {
    return LAVADORES.find(l => l.id === id);
}

/**
 * Busca el nombre de un lavador usando su ID.
 * @param {string} id ID del lavador.
 * @returns {string} Nombre del lavador.
 */
function getNombreLavador(id) {
    const lavador = getLavador(id);
    return lavador ? lavador.nombre : 'No asignado';
}

/**
 * Genera un ID único simple para la reserva.
 */
function generarIdReserva() {
    return 'RES-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);
}

// =================================================================
// VISTA DEL CLIENTE: GESTIÓN DE RESERVA (Añadida la foto)
// =================================================================

/**
 * Carga las opciones de lavadores en el formulario del cliente.
 */
function cargarLavadores() {
    const selectLavador = document.getElementById('lavador-seleccionado');
    
    LAVADORES.forEach(lavador => {
        const option = document.createElement('option');
        option.value = lavador.id;
        option.textContent = lavador.nombre;
        selectLavador.appendChild(option);
    });

    // Añade el Event Listener para mostrar la foto al seleccionar
    selectLavador.addEventListener('change', mostrarFotoLavadorSeleccionado);
}

/**
 * Muestra el nombre y la foto del lavador seleccionado por el cliente.
 */
function mostrarFotoLavadorSeleccionado() {
    const lavadorId = document.getElementById('lavador-seleccionado').value;
    const lavador = getLavador(lavadorId);
    const contenedor = document.getElementById('info-lavador-seleccionado');

    if (lavador) {
        contenedor.innerHTML = `
            <div class="perfil-lavador">
                <img src="${lavador.fotoUrl}" alt="Foto de ${lavador.nombre}" class="foto-lavador-reserva">
                <p>Has seleccionado a **${lavador.nombre}**.</p>
            </div>
        `;
    } else {
        contenedor.innerHTML = '';
    }
}

/**
 * Maneja el envío del formulario de reserva del cliente.
 */
function manejarEnvioReserva(event) {
    event.preventDefault();

    const lavadorIdSeleccionado = document.getElementById('lavador-seleccionado').value;
    const horaAtencionDeseada = document.getElementById('hora-atencion').value; 

    const nuevaReserva = {
        id: generarIdReserva(),
        nombre: document.getElementById('cliente-nombre').value,
        telefono: document.getElementById('cliente-telefono').value,
        modeloVehiculo: document.getElementById('vehiculo-modelo').value,
        patente: document.getElementById('vehiculo-patente').value,
        horaDeseada: horaAtencionDeseada,
        lavadorId: lavadorIdSeleccionado,
        estado: 'PENDIENTE',
        horaEntrada: null,
        horaSalida: null,
        lavadorRealId: null,
        motivoCambioLavador: null,
        linkPago: null
    };

    reservas.push(nuevaReserva);
    guardarReservas();

    const horaMostrar = new Date(horaAtencionDeseada).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const mensajeCliente = document.getElementById('mensaje-cliente');
    mensajeCliente.textContent = `¡Reserva Confirmada! Tu ID es: ${nuevaReserva.id}. Te esperamos a las ${horaMostrar} para lavar tu ${nuevaReserva.modeloVehiculo}.`;
    mensajeCliente.style.display = 'block';

    document.getElementById('formulario-reserva').reset();
    document.getElementById('info-lavador-seleccionado').innerHTML = ''; // Limpiar la foto

    actualizarListaReservas();
}

// =================================================================
// VISTA DEL ADMINISTRADOR: GESTIÓN DE SERVICIOS (Añadida la foto)
// =================================================================

/**
 * Genera el HTML para mostrar el perfil (foto y nombre) del lavador.
 * @param {string} id ID del lavador.
 * @param {string} clase CSS a usar.
 * @returns {string} HTML con el perfil.
 */
function generarPerfilLavadorHTML(id, clase) {
    const lavador = getLavador(id);
    if (!lavador) return 'Lavador no encontrado.';
    return `
        <span class="info-lavador-detalle">
            <img src="${lavador.fotoUrl}" alt="${lavador.nombre}" class="foto-gestion"> 
            ${lavador.nombre}
        </span>
    `;
}

/**
 * Actualiza la lista de reservas en el panel de gestión.
 */
function actualizarListaReservas() {
    const listaReservasUL = document.getElementById('reservas-pendientes');
    listaReservasUL.innerHTML = ''; 

    if (reservas.length === 0) {
        listaReservasUL.innerHTML = '<li>No hay reservas registradas.</li>';
        return;
    }

    const reservasOrdenadas = [...reservas].sort((a, b) => {
        const estados = ['PENDIENTE', 'EN_CURSO', 'FINALIZADO_PAGO', 'COMPLETADO'];
        return estados.indexOf(a.estado) - estados.indexOf(b.estado);
    });

    reservasOrdenadas.forEach(reserva => {
        const li = document.createElement('li');
        
        const perfilLavadorHTML = generarPerfilLavadorHTML(reserva.lavadorId, 'foto-gestion');
        
        li.innerHTML = `
            <span>**${reserva.id}** (${reserva.estado}) - ${reserva.nombre} (${reserva.patente}) - Asignado: ${perfilLavadorHTML}</span>
        `;
        
        if (reserva.estado !== 'COMPLETADO') {
             li.innerHTML += `<button class="boton-gestion" onclick="mostrarDetalleGestion('${reserva.id}')">Gestionar</button>`;
        } else {
             li.innerHTML += `<span>✅ Finalizado</span>`;
        }
        
        li.className = `estado-${reserva.estado.toLowerCase().replace('_', '-')}`; 
        listaReservasUL.appendChild(li);
    });
}

/**
 * Muestra el panel detallado para gestionar una reserva.
 */
function mostrarDetalleGestion(id) {
    const reserva = reservas.find(r => r.id === id);
    if (!reserva) return;

    const lavadorAsignado = getLavador(reserva.lavadorId);
    const lavadorRealOAsignadoId = reserva.lavadorRealId || reserva.lavadorId; 

    const detalleDiv = document.getElementById('detalle-gestion');
    detalleDiv.innerHTML = `
        <h3>Detalle de Gestión - Reserva ${reserva.id}</h3>
        <p>Cliente: **${reserva.nombre}** (${reserva.telefono})</p>
        <p>Vehículo: **${reserva.modeloVehiculo}** (Patente: ${reserva.patente})</p>
        <p>Hora Deseada: ${new Date(reserva.horaDeseada).toLocaleString()}</p>
        <p>Lavador Asignado: ${generarPerfilLavadorHTML(reserva.lavadorId, 'foto-gestion')}</p>
        <hr>
    `;

    // --- SECCIÓN DE INGRESO/SALIDA Y LAVADOR REAL ---
    if (reserva.estado === 'PENDIENTE' || reserva.estado === 'EN_CURSO') {
        let botonEntrada = '';
        let botonSalida = '';

        if (reserva.estado === 'PENDIENTE') {
            botonEntrada = `<button onclick="registrarEntrada('${reserva.id}')">Registrar Entrada Ahora</button>`;
        } else if (reserva.estado === 'EN_CURSO') {
            const optionsLavadores = LAVADORES.map(l => 
                `<option value="${l.id}" ${l.id === lavadorRealOAsignadoId ? 'selected' : ''}>${l.nombre}</option>`
            ).join('');

            const motivoActual = reserva.motivoCambioLavador || '';

            botonSalida = `
                <h4>Registro de Salida</h4>
                <label for="lavador-real-${id}">Lavador que Atendió (Actual: ${generarPerfilLavadorHTML(lavadorRealOAsignadoId, 'foto-gestion')}):</label>
                <select id="lavador-real-${id}">
                    ${optionsLavadores}
                </select><br>

                <label for="motivo-cambio-${id}">Motivo (Si se cambió el lavador):</label>
                <input type="text" id="motivo-cambio-${id}" value="${motivoActual}" placeholder="Obligatorio si cambia el lavador"><br>

                <button onclick="registrarSalida('${reserva.id}')">Registrar Salida Ahora y Generar Pago</button>
            `;
        }

        detalleDiv.innerHTML += `
            <div style="border: 1px dashed #007bff; padding: 10px; margin-top: 10px;">
                <h4>Gestión del Servicio</h4>
                ${botonEntrada}
                ${botonSalida}
            </div>
        `;
    }

    // --- SECCIÓN DE PAGO (Una vez finalizado el servicio) ---
    if (reserva.estado === 'FINALIZADO_PAGO') {
        detalleDiv.innerHTML += generarSeccionPago(reserva);
    }
}

/**
 * Registra la hora de entrada del vehículo.
 */
function registrarEntrada(id) {
    const reserva = reservas.find(r => r.id === id);
    if (!reserva) return;

    reserva.horaEntrada = new Date().toISOString(); 
    reserva.estado = 'EN_CURSO';
    guardarReservas();

    alert(`Entrada de ${reserva.nombre} registrada a las ${new Date(reserva.horaEntrada).toLocaleTimeString()}.`);
    
    actualizarListaReservas();
    mostrarDetalleGestion(id); 
}

/**
 * Registra la hora de salida y finaliza el servicio.
 */
function registrarSalida(id) {
    const reserva = reservas.find(r => r.id === id);
    if (!reserva) return;

    const lavadorRealId = document.getElementById(`lavador-real-${id}`).value;
    const motivoCambio = document.getElementById(`motivo-cambio-${id}`).value.trim();
    
    // VALIDACIÓN
    if (lavadorRealId !== reserva.lavadorId && motivoCambio === '') {
        alert("Atención: Ha seleccionado un lavador diferente al asignado. Debe ingresar un motivo para el cambio.");
        return; 
    }

    reserva.horaSalida = new Date().toISOString();
    reserva.lavadorRealId = lavadorRealId;
    reserva.motivoCambioLavador = (lavadorRealId !== reserva.lavadorId) ? motivoCambio : null;
    reserva.estado = 'FINALIZADO_PAGO';

    reserva.linkPago = `https://pagos.ejemplo.com/pago?reserva=${reserva.id}&vehiculo=${reserva.patente}`; 
    
    guardarReservas();

    alert(`Salida de ${reserva.nombre} registrada. Estado: Pendiente de Pago.`);

    actualizarListaReservas();
    mostrarDetalleGestion(id);
}

// --- SECCIÓN DE PAGO Y ENCUESTA ---

/**
 * Genera el HTML para la sección de pago.
 */
function generarSeccionPago(reserva) {
    const perfilLavadorRealHTML = generarPerfilLavadorHTML(reserva.lavadorRealId, 'foto-gestion');
    
    return `
        <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; margin-top: 15px;">
            <h4>💰 Enviar Solicitud de Pago al Cliente</h4>
            <p>El servicio ha sido finalizado por: ${perfilLavadorRealHTML}</p>
            ${reserva.motivoCambioLavador ? `<p style="color: red; font-weight: bold;">* Cambio de lavador: ${reserva.motivoCambioLavador}</p>` : ''}
            
            <p>--- **Opción 1: Link de Pago** ---</p>
            <p>Link para que el cliente pague online:</p>
            <a href="${reserva.linkPago}" target="_blank">${reserva.linkPago} (Simulación)</a>

            <p>--- **Opción 2: Transferencia Bancaria** ---</p>
            <p>Datos de Banco para Transferencia:</p>
            <ul>
                <li>**Banco:** ${DATOS_BANCO.banco}</li>
                <li>**Nombre:** ${DATOS_BANCO.nombreCuenta}</li>
                <li>**N° Cuenta:** ${DATOS_BANCO.numeroCuenta} (${DATOS_BANCO.tipoCuenta})</li>
                <li>**RUT/Identificación:** ${DATOS_BANCO.rut}</li>
            </ul>

            <button onclick="confirmarPagoYEncuesta('${reserva.id}')" style="background-color: #007bff; margin-top: 15px;">Confirmar Pago Recibido y Enviar Encuesta</button>
        </div>
    `;
}

/**
 * Confirma el pago, marca como completado y simula el mensaje de agradecimiento/encuesta.
 */
function confirmarPagoYEncuesta(id) {
    const reserva = reservas.find(r => r.id === id);
    if (!reserva) return;

    reserva.estado = 'COMPLETADO';
    guardarReservas();

    alert(`Pago de ${reserva.nombre} confirmado. El servicio ha sido COMPLETADO.`);

    const mensajeAgradecimiento = `
        ¡Gracias por elegir **Autolavado Williams**, ${reserva.nombre}! 
        Esperamos que tu ${reserva.modeloVehiculo} luzca increíble.
        
        **Encuesta de Satisfacción (NPS):** ¿Qué tan probable es que nos recomiendes? (Del 0 al 10)
        [Link a Encuesta Simulado: https://encuesta.ejemplo.com/?reserva=${reserva.id}]
    `;

    console.log("--- MENSAJE ENVIADO AL CLIENTE (Simulación en Consola) ---");
    console.log(mensajeAgradecimiento);
    console.log("-----------------------------------------------");
    
    document.getElementById('detalle-gestion').innerHTML = '<p>Selecciona otra reserva para gestionar.</p>';
    actualizarListaReservas();
}


// =================================================================
// INICIALIZACIÓN DE LA APLICACIÓN
// =================================================================

// Event Listener para el envío del formulario de reserva del cliente
document.getElementById('formulario-reserva').addEventListener('submit', manejarEnvioReserva);

// Carga inicial de opciones de lavadores y la lista de reservas
document.addEventListener('DOMContentLoaded', () => {
    cargarLavadores();
    actualizarListaReservas();
});