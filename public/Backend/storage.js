/**
 * storage.js - Capa de persistencia local para el Portafolio.
 * Simula una base de datos utilizando localStorage.
 */

const STORAGE_KEY = 'consultorio_db';

const initialData = {
    terapeutas: [
        { id_terapeuta: 1, nombre: 'Ana', apellido: 'García', correo: 'ana.garcia@demo.com', especialidad: 'Psicología Clínica', estado: 'activo' },
        { id_terapeuta: 2, nombre: 'Carlos', apellido: 'Ruiz', correo: 'carlos.ruiz@demo.com', especialidad: 'Terapia de Pareja', estado: 'activo' },
        { id_terapeuta: 3, nombre: 'Elena', apellido: 'Marín', correo: 'elena.marin@demo.com', especialidad: 'Psicología Infantil', estado: 'activo' }
    ],
    pacientes: [
        { id_paciente: 1, nombre: 'Juan', apellido: 'Pérez', cedula: '123456', correo: 'juan.perez@email.com', tipo_atencion: 'Individual', edad: 25, eps: 'Sura', direccion: 'Calle 10', estado_paciente: 'activo', terapeuta_id: 1 },
        { id_paciente: 2, nombre: 'María', apellido: 'López', cedula: '789012', correo: 'maria.lopez@email.com', tipo_atencion: 'Individual', edad: 30, eps: 'Sanitas', direccion: 'Carrera 5', estado_paciente: 'activo', terapeuta_id: 1 }
    ],
    citas: [],
    lista_espera: [
        { id_lista: 1, paciente_id: 1, terapeuta_id: 1, fecha_solicitud: new Date().toISOString(), estado: 'pendiente', estado_paciente: 'activo' },
        { id_lista: 2, paciente_id: 2, terapeuta_id: 1, fecha_solicitud: new Date().toISOString(), estado: 'pendiente', estado_paciente: 'activo' }
    ],
    reportes: [],
    usuarios: [
        { id_usuario: 1, nombre: 'Admin Demo', email: 'admin@demo.com', rol: 'admin' }
    ]
};

// Inicializar DB si no existe
if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
}

const getDB = () => JSON.parse(localStorage.getItem(STORAGE_KEY));
const saveDB = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

const db = {
    // Terapeutas
    getTerapeutas: () => getDB().terapeutas,
    getTerapeutaById: (id) => getDB().terapeutas.find(t => t.id_terapeuta == id),
    saveTerapeuta: (t) => {
        const data = getDB();
        t.id_terapeuta = Date.now();
        data.terapeutas.push(t);
        saveDB(data);
        return t;
    },
    updateTerapeuta: (id, tUpdate) => {
        const data = getDB();
        const idx = data.terapeutas.findIndex(t => t.id_terapeuta == id);
        if (idx !== -1) {
            data.terapeutas[idx] = { ...data.terapeutas[idx], ...tUpdate };
            saveDB(data);
            return data.terapeutas[idx];
        }
        return null;
    },

    // Pacientes
    getPacientes: () => getDB().pacientes,
    getPacienteById: (id) => getDB().pacientes.find(p => p.id_paciente == id),
    savePaciente: (p) => {
        const data = getDB();
        p.id_paciente = Date.now();
        data.pacientes.push(p);
        // También agregar a lista de espera
        data.lista_espera.push({
            id_lista: Date.now() + 1,
            paciente_id: p.id_paciente,
            terapeuta_id: p.terapeuta_id,
            fecha_solicitud: new Date().toISOString(),
            estado: 'pendiente',
            estado_paciente: p.estado_paciente
        });
        saveDB(data);
        return p;
    },
    updatePaciente: (id, pUpdate) => {
        const data = getDB();
        const idx = data.pacientes.findIndex(p => p.id_paciente == id);
        if (idx !== -1) {
            data.pacientes[idx] = { ...data.pacientes[idx], ...pUpdate };
            // Sincronizar estado en lista de espera
            const lIdx = data.lista_espera.findIndex(l => l.paciente_id == id);
            if (lIdx !== -1) data.lista_espera[lIdx].estado_paciente = data.pacientes[idx].estado_paciente;
            saveDB(data);
            return data.pacientes[idx];
        }
        return null;
    },

    // Citas
    getCitas: () => getDB().citas,
    getCitasByListaId: (listaId) => {
        const data = getDB();
        const entry = data.lista_espera.find(l => l.id_lista == listaId);
        if (!entry) return [];
        return data.citas.filter(c => c.paciente_id == entry.paciente_id);
    },
    saveCita: (cita) => {
        const data = getDB();
        cita.id_cita = Date.now();
        cita.estado = cita.estado || 'pendiente';
        data.citas.push(cita);
        // Al agendar cita, el estado en lista de espera pasa a 'en progreso'
        const lIdx = data.lista_espera.findIndex(l => l.paciente_id == cita.paciente_id);
        if (lIdx !== -1) data.lista_espera[lIdx].estado = 'en progreso';
        saveDB(data);
        return cita;
    },
    completarCita: (id) => {
        const data = getDB();
        const idx = data.citas.findIndex(c => c.id_cita == id);
        if (idx !== -1) {
            data.citas[idx].estado = 'completada';
            // Crear reporte automático
            data.reportes.push({
                id_reporte: Date.now(),
                cita_id: id,
                contenido: 'Cita completada exitosamente. Reporte generado automáticamente.',
                creado_en: new Date().toISOString()
            });
            saveDB(data);
            return true;
        }
        return false;
    },
    deleteCita: (id) => {
        const data = getDB();
        data.citas = data.citas.filter(c => c.id_cita != id);
        saveDB(data);
    },

    // Lista de Espera
    getListaEspera: () => {
        const data = getDB();
        return data.lista_espera.map(l => {
            const pac = data.pacientes.find(p => p.id_paciente == l.paciente_id);
            const ter = data.terapeutas.find(t => t.id_terapeuta == l.terapeuta_id);
            return {
                ...l,
                paciente_nombre: pac?.nombre,
                paciente_apellido: pac?.apellido,
                terapeuta_nombre: ter?.nombre,
                terapeuta_apellido: ter?.apellido,
                cedula: pac?.cedula,
                correo: pac?.correo,
                tipo_atencion: pac?.tipo_atencion
            };
        });
    },
    getListaEntryById: (id) => {
        const data = getDB();
        return data.lista_espera.find(l => l.id_lista == id);
    },
    deleteFromLista: (id) => {
        const data = getDB();
        data.lista_espera = data.lista_espera.filter(l => l.id_lista != id);
        saveDB(data);
    },

    // Reportes
    getReportes: () => {
        const data = getDB();
        return data.reportes.map(r => {
            const cita = data.citas.find(c => c.id_cita == r.cita_id);
            const pac = data.pacientes.find(p => p.id_paciente == cita.paciente_id);
            return {
                ...r,
                paciente_nombre: `${pac?.nombre} ${pac?.apellido}`,
                fecha_cita: cita?.fecha_hora
            };
        });
    }
};

window.db = db;
