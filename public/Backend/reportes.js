// File: Backend/reportes.js

document.addEventListener("DOMContentLoaded", () => {
    cargarCitasCompletadas();
    
    // Asignar evento al buscador
    document.getElementById("searchReportes")?.addEventListener("keyup", function(e) {
        filtrarCitas(e.target.value);
    });

    // Asignar evento al select
    document.getElementById("selectCita")?.addEventListener("change", function(e) {
        mostrarTicket(e.target.value);
    });
});

let citasCompletadas = [];

function cargarCitasCompletadas() {
    try {
        const reportes = db.getReportes(); // These have paciente_nombre, fecha_cita, etc.
        const pacientes = db.getPacientes();
        const terapeutas = db.getTerapeutas();
        const citas = db.getCitas();
        
        citasCompletadas = reportes.map(r => {
            const cita = citas.find(c => c.id_cita == r.cita_id);
            const pac = cita ? pacientes.find(p => p.id_paciente == cita.paciente_id) : null;
            const ter = cita ? terapeutas.find(t => t.id_terapeuta == cita.terapeuta_id) : null;
            return {
                ...r,
                pac: pac,
                ter: ter,
                cita: cita
            };
        }).filter(r => r.pac != null); // Ensure valid data
        
        renderizarSelect(citasCompletadas);
    } catch (e) {
        console.error("Error", e);
    }
}

function renderizarSelect(lista) {
    const select = document.getElementById("selectCita");
    if (!select) return;
    
    select.innerHTML = '<option value="">Seleccione un reporte...</option>' + 
        lista.map(r => `
            <option value="${r.id_reporte}">
                ${new Date(r.fecha_cita).toLocaleDateString()} - ${r.paciente_nombre}
            </option>
        `).join("");
}

function filtrarCitas(texto) {
    const filtrados = citasCompletadas.filter(r => 
        r.paciente_nombre.toLowerCase().includes(texto.toLowerCase())
    );
    renderizarSelect(filtrados);
}

let reporteActual = null;

function mostrarTicket(idReporte) {
    const ticket = document.getElementById("ticketReporte");
    if (!idReporte) {
        ticket.style.display = "none";
        return;
    }
    
    const r = citasCompletadas.find(rep => rep.id_reporte == idReporte);
    if (!r) return;
    
    reporteActual = r;
    
    document.getElementById("pacienteNombre").textContent = r.paciente_nombre;
    document.getElementById("pacienteEdad").textContent = r.pac.edad;
    document.getElementById("pacienteCedula").textContent = r.pac.cedula;
    document.getElementById("pacienteDireccion").textContent = r.pac.direccion;
    document.getElementById("pacienteEPS").textContent = r.pac.eps;
    document.getElementById("estadoPaciente").textContent = r.pac.estado_paciente.toUpperCase();
    
    document.getElementById("terapeutaNombre").textContent = `${r.ter?.nombre || ''} ${r.ter?.apellido || ''}`;
    document.getElementById("fechaConsulta").textContent = new Date(r.fecha_cita).toLocaleString();
    document.getElementById("tipoAtencion").textContent = r.pac.tipo_atencion;
    
    document.getElementById("fechaGeneracion").textContent = new Date().toLocaleString();
    
    ticket.style.display = "block";
}

window.generarPDF = function() {
    if (!reporteActual) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("Reporte de Sesión Psicológica", 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 20, 35);
    doc.text(`Paciente: ${reporteActual.paciente_nombre}`, 20, 45);
    doc.text(`Terapeuta: ${reporteActual.ter?.nombre || ''} ${reporteActual.ter?.apellido || ''}`, 20, 55);
    
    doc.text("Detalles de la sesión:", 20, 70);
    const splitText = doc.splitTextToSize(reporteActual.contenido, 170);
    doc.text(splitText, 20, 80);

    doc.save(`Reporte_${reporteActual.paciente_nombre.replace(/\s+/g, '_')}.pdf`);
}
