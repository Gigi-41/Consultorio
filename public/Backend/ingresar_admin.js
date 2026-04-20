// File: Backend/ingresar_admin.js

document.addEventListener("DOMContentLoaded", function () {
    const registroForm = document.getElementById("registronuevoadministrador");
    const tableBody = document.querySelector("#admins-table tbody");
    const messageContainer = document.getElementById("message-container");

    function showMessage(msg, type = "success") {
        if (messageContainer) {
            messageContainer.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${msg}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>`;
        }
    }

    function cargarAdmins() {
        const data = JSON.parse(localStorage.getItem('consultorio_db'));
        const admins = data.usuarios || [];
        if (tableBody) {
            tableBody.innerHTML = "";
            admins.forEach(a => {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${a.nombre}</td>
                    <td>${a.email}</td>
                    <td><span class="badge bg-secondary">${a.rol}</span></td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="eliminarAdmin(${a.id_usuario})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }
    }

    window.eliminarAdmin = function (id) {
        if (confirm("¿Seguro que desea eliminar a este administrador?")) {
            const data = JSON.parse(localStorage.getItem('consultorio_db'));
            data.usuarios = (data.usuarios || []).filter(a => a.id_usuario != id);
            localStorage.setItem('consultorio_db', JSON.stringify(data));
            cargarAdmins();
        }
    };

    cargarAdmins();

    if (registroForm) {
        registroForm.addEventListener("submit", function (e) {
            e.preventDefault();

            if (!registroForm.checkValidity()) {
                e.stopPropagation();
                registroForm.classList.add("was-validated");
                return;
            }

            const formData = new FormData(registroForm);
            const adminData = Object.fromEntries(formData.entries());
            adminData.id_usuario = Date.now();

            try {
                const data = JSON.parse(localStorage.getItem('consultorio_db'));
                data.usuarios = data.usuarios || [];
                data.usuarios.push(adminData);
                localStorage.setItem('consultorio_db', JSON.stringify(data));
                
                showMessage("Administrador registrado exitosamente.");
                registroForm.reset();
                registroForm.classList.remove("was-validated");
                cargarAdmins();
            } catch (error) {
                showMessage("Error al registrar administrador.", "danger");
            }
        });
    }
});
