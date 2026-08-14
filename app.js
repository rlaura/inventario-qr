// =====================================================
// MI INVENTARIO
// =====================================================


// =====================================================
// VARIABLES
// =====================================================

let db = null;

let lugarActual = null;

let lectorQR = null;



// =====================================================
// ABRIR BASE DE DATOS
// =====================================================

const requestDB =
    indexedDB.open(
        "InventarioQR",
        1
    );


requestDB.onupgradeneeded =
    function (event) {

        db =
            event.target.result;


        // -------------------------
        // LUGARES
        // -------------------------

        const lugares =
            db.createObjectStore(
                "lugares",
                {
                    keyPath: "id",
                    autoIncrement: true
                }
            );


        lugares.createIndex(
            "codigo",
            "codigo",
            {
                unique: true
            }
        );


        // -------------------------
        // ELEMENTOS
        // -------------------------

        const elementos =
            db.createObjectStore(
                "elementos",
                {
                    keyPath: "id",
                    autoIncrement: true
                }
            );


        elementos.createIndex(
            "lugarId",
            "lugarId",
            {
                unique: false
            }
        );

    };


requestDB.onsuccess =
    function (event) {

        db =
            event.target.result;

        cargarLugares();

    };


requestDB.onerror =
    function (event) {

        console.error(
            "Error al abrir IndexedDB:",
            event
        );

        alert(
            "No se pudo abrir la base de datos."
        );

    };



// =====================================================
// REFERENCIAS A PANTALLAS
// =====================================================

const pantallaInicio =
    document.getElementById(
        "pantallaInicio"
    );


const pantallaNuevoLugar =
    document.getElementById(
        "pantallaNuevoLugar"
    );


const pantallaLugar =
    document.getElementById(
        "pantallaLugar"
    );

const pantallaConfiguracion =
document.getElementById(
    "pantallaConfiguracion"
);



// =====================================================
// CAMBIAR PANTALLA
// =====================================================

function mostrarPantalla(pantalla) {

    pantallaInicio
        .classList
        .add("oculto");

    pantallaNuevoLugar
        .classList
        .add("oculto");

    pantallaLugar
        .classList
        .add("oculto");

    pantallaConfiguracion
        .classList
        .add("oculto");

    pantalla
        .classList
        .remove("oculto");
}

// =====================================================
// NUEVO LUGAR
// =====================================================

document
    .getElementById(
        "btnNuevoLugar"
    )
    .addEventListener(
        "click",
        function () {

            limpiarFormularioLugar();

            mostrarPantalla(
                pantallaNuevoLugar
            );

        }
    );



// =====================================================
// CANCELAR NUEVO LUGAR
// =====================================================

document
    .getElementById(
        "btnCancelarLugar"
    )
    .addEventListener(
        "click",
        function () {

            mostrarPantalla(
                pantallaInicio
            );

        }
    );



// =====================================================
// GUARDAR LUGAR
// =====================================================

document
    .getElementById(
        "btnGuardarLugar"
    )
    .addEventListener(
        "click",
        guardarLugar
    );


function guardarLugar() {

    const codigo =
        document
            .getElementById(
                "codigoLugar"
            )
            .value
            .trim()
            .toUpperCase();


    const nombre =
        document
            .getElementById(
                "nombreLugar"
            )
            .value
            .trim();


    const ubicacion =
        document
            .getElementById(
                "ubicacionLugar"
            )
            .value
            .trim();


    const notas =
        document
            .getElementById(
                "notasLugar"
            )
            .value
            .trim();


    if (!codigo || !nombre) {

        alert(
            "Código y nombre son obligatorios."
        );

        return;

    }


    const transaction =
        db.transaction(
            ["lugares"],
            "readwrite"
        );


    const store =
        transaction.objectStore(
            "lugares"
        );


    const nuevoLugar = {

        codigo: codigo,

        nombre: nombre,

        ubicacion: ubicacion,

        notas: notas

    };


    const request =
        store.add(
            nuevoLugar
        );


    request.onsuccess =
        function () {

            limpiarFormularioLugar();

            cargarLugares();

            mostrarPantalla(
                pantallaInicio
            );

        };


    request.onerror =
        function () {

            alert(
                "Ese código ya existe."
            );

        };

}



// =====================================================
// LIMPIAR FORMULARIO
// =====================================================

function limpiarFormularioLugar() {

    document
        .getElementById(
            "codigoLugar"
        )
        .value = "";


    document
        .getElementById(
            "nombreLugar"
        )
        .value = "";


    document
        .getElementById(
            "ubicacionLugar"
        )
        .value = "";


    document
        .getElementById(
            "notasLugar"
        )
        .value = "";

}



// =====================================================
// CARGAR LUGARES
// =====================================================

function cargarLugares() {

    const lista =
        document.getElementById(
            "listaLugares"
        );


    lista.innerHTML = "";


    const transaction =
        db.transaction(
            ["lugares"],
            "readonly"
        );


    const store =
        transaction.objectStore(
            "lugares"
        );


    const request =
        store.getAll();


    request.onsuccess =
        function () {

            const lugares =
                request.result;


            if (
                lugares.length === 0
            ) {

                lista.innerHTML =
                    `
                    <p class="vacio">
                        Todavía no hay lugares.
                    </p>
                    `;

                return;

            }


            lugares.forEach(
                function (lugar) {

                    const div =
                        document.createElement(
                            "div"
                        );


                    div.className =
                        "lugar";


                    div.innerHTML =
                        `
                        <strong>
                            ${lugar.nombre}
                        </strong>

                        <br>

                        <span class="codigo">
                            ${lugar.codigo}
                        </span>

                        ${
                            lugar.ubicacion
                            ?
                            `
                            <br>
                            📍 ${lugar.ubicacion}
                            `
                            :
                            ""
                        }
                        `;


                    div.addEventListener(
                        "click",
                        function () {

                            abrirLugar(
                                lugar
                            );

                        }
                    );


                    lista.appendChild(
                        div
                    );

                }
            );

        };

}



// =====================================================
// ABRIR LUGAR
// =====================================================

function abrirLugar(lugar) {

    lugarActual =
        lugar;


    document
        .getElementById(
            "tituloLugar"
        )
        .textContent =
            lugar.nombre;


    let datos =
        `
        <strong>
            ${lugar.codigo}
        </strong>
        `;


    if (lugar.ubicacion) {

        datos +=
            `
            <p>
                📍 ${lugar.ubicacion}
            </p>
            `;

    }


    if (lugar.notas) {

        datos +=
            `
            <p>
                ${lugar.notas}
            </p>
            `;

    }


    document
        .getElementById(
            "datosLugar"
        )
        .innerHTML =
            datos;


    document
        .getElementById(
            "qrContainer"
        )
        .innerHTML = "";


    cargarElementos();


    mostrarPantalla(
        pantallaLugar
    );

}



// =====================================================
// VOLVER
// =====================================================

document
    .getElementById(
        "btnVolver"
    )
    .addEventListener(
        "click",
        function () {

            lugarActual =
                null;


            cargarLugares();


            mostrarPantalla(
                pantallaInicio
            );

        }
    );



// =====================================================
// AGREGAR ELEMENTO
// =====================================================

document
    .getElementById(
        "btnAgregarElemento"
    )
    .addEventListener(
        "click",
        agregarElemento
    );


function agregarElemento() {

    if (!lugarActual) {

        return;

    }


    const nombre =
        document
            .getElementById(
                "nombreElemento"
            )
            .value
            .trim();


    const cantidad =
        Number(
            document
                .getElementById(
                    "cantidadElemento"
                )
                .value
        );


    const notas =
        document
            .getElementById(
                "notasElemento"
            )
            .value
            .trim();


    if (!nombre) {

        alert(
            "Ingresá el nombre del elemento."
        );

        return;

    }


    if (
        !cantidad ||
        cantidad < 1
    ) {

        alert(
            "La cantidad debe ser mayor que 0."
        );

        return;

    }


    const transaction =
        db.transaction(
            ["elementos"],
            "readwrite"
        );


    const store =
        transaction.objectStore(
            "elementos"
        );


    store.add({

        lugarId:
            lugarActual.id,

        nombre:
            nombre,

        cantidad:
            cantidad,

        notas:
            notas

    });


    transaction.oncomplete =
        function () {

            document
                .getElementById(
                    "nombreElemento"
                )
                .value = "";


            document
                .getElementById(
                    "cantidadElemento"
                )
                .value = 1;


            document
                .getElementById(
                    "notasElemento"
                )
                .value = "";


            cargarElementos();

        };

}



// =====================================================
// CARGAR ELEMENTOS
// =====================================================

function cargarElementos() {

    const lista =
        document.getElementById(
            "listaElementos"
        );


    lista.innerHTML = "";


    const transaction =
        db.transaction(
            ["elementos"],
            "readonly"
        );


    const store =
        transaction.objectStore(
            "elementos"
        );


    const index =
        store.index(
            "lugarId"
        );


    const request =
        index.getAll(
            lugarActual.id
        );


    request.onsuccess =
        function () {

            const elementos =
                request.result;


            if (
                elementos.length === 0
            ) {

                lista.innerHTML =
                    `
                    <p class="vacio">
                        Este lugar está vacío.
                    </p>
                    `;

                return;

            }


            elementos.forEach(
                function (elemento) {

                    const div =
                        document.createElement(
                            "div"
                        );


                    div.className =
                        "elemento";


                    div.innerHTML =
                        `
                        <div>

                            <strong>
                                ${elemento.nombre}
                            </strong>

                            ${
                                elemento.notas
                                ?
                                `
                                <br>
                                <small>
                                    ${elemento.notas}
                                </small>
                                `
                                :
                                ""
                            }

                        </div>


                        <div class="cantidad">
                            ${elemento.cantidad}
                        </div>
                        `;


                    lista.appendChild(
                        div
                    );

                }
            );

        };

}



// =====================================================
// GENERAR QR
// =====================================================

document
    .getElementById(
        "btnGenerarQR"
    )
    .addEventListener(
        "click",
        generarQR
    );


function generarQR() {

    if (!lugarActual) {

        return;

    }


    const contenedor =
        document.getElementById(
            "qrContainer"
        );


    contenedor.innerHTML = "";


    new QRCode(
        contenedor,
        {
            text:
                lugarActual.codigo,

            width:
                220,

            height:
                220
        }
    );


    const texto =
        document.createElement(
            "p"
        );


    texto.textContent =
        lugarActual.codigo;


    contenedor.appendChild(
        texto
    );

}



// =====================================================
// ESCANEAR QR
// =====================================================

document
    .getElementById(
        "btnEscanearQR"
    )
    .addEventListener(
        "click",
        iniciarLectorQR
    );



document
    .getElementById(
        "btnCerrarLector"
    )
    .addEventListener(
        "click",
        detenerLectorQR
    );



function iniciarLectorQR() {

    document
        .getElementById(
            "lectorQR"
        )
        .classList
        .remove("oculto");


    lectorQR =
        new Html5Qrcode(
            "qr-reader"
        );


    lectorQR
        .start(

            {
                facingMode:
                    "environment"
            },

            {
                fps: 10,

                qrbox: {
                    width: 250,
                    height: 250
                }

            },

            function (codigo) {

                detenerLectorQR();

                buscarLugarPorCodigo(
                    codigo
                );

            },

            function (error) {

                // No hacemos nada.
                // Es normal que el lector
                // genere errores mientras busca.

            }

        )
        .catch(
            function (error) {

                console.error(
                    "Error iniciando cámara:",
                    error
                );


                alert(
                    "No se pudo acceder a la cámara."
                );


                detenerLectorQR();

            }
        );

}



// =====================================================
// DETENER LECTOR
// =====================================================

function detenerLectorQR() {

    const lector =
        lectorQR;


    lectorQR =
        null;


    document
        .getElementById(
            "lectorQR"
        )
        .classList
        .add("oculto");


    if (!lector) {

        return;

    }


    lector
        .stop()
        .then(
            function () {

                lector.clear();

            }
        )
        .catch(
            function (error) {

                console.error(
                    "Error cerrando lector:",
                    error
                );

            }
        );

}



// =====================================================
// BUSCAR LUGAR POR CÓDIGO
// =====================================================

function buscarLugarPorCodigo(
    codigo
) {

    codigo =
        codigo
            .trim()
            .toUpperCase();


    const transaction =
        db.transaction(
            ["lugares"],
            "readonly"
        );


    const store =
        transaction.objectStore(
            "lugares"
        );


    const index =
        store.index(
            "codigo"
        );


    const request =
        index.get(
            codigo
        );


    request.onsuccess =
        function () {

            const lugar =
                request.result;


            if (!lugar) {

                alert(
                    "No encontré ningún lugar con el código: "
                    + codigo
                );

                return;

            }


            abrirLugar(
                lugar
            );

        };


    request.onerror =
        function () {

            alert(
                "Ocurrió un error buscando el lugar."
            );

        };

}


// =====================================================
// CONFIGURACIÓN
// =====================================================

document
    .getElementById("btnConfiguracion")
    .addEventListener(
        "click",
        function () {

            mostrarPantalla(
                pantallaConfiguracion
            );

        }
    );


document
    .getElementById("btnVolverConfiguracion")
    .addEventListener(
        "click",
        function () {

            cargarLugares();

            mostrarPantalla(
                pantallaInicio
            );

        }
    );

    // =====================================================
// EXPORTAR INVENTARIO
// =====================================================

document
    .getElementById("btnExportar")
    .addEventListener(
        "click",
        exportarInventario
    );


async function exportarInventario() {

    const transaction =
        db.transaction(
            ["lugares", "elementos"],
            "readonly"
        );


    const lugaresStore =
        transaction.objectStore(
            "lugares"
        );


    const elementosStore =
        transaction.objectStore(
            "elementos"
        );


    const lugaresRequest =
        lugaresStore.getAll();


    const elementosRequest =
        elementosStore.getAll();


    lugaresRequest.onsuccess =
        function () {

            elementosRequest.onsuccess =
                function () {

                    const backup = {

                        version: 1,

                        fecha:
                            new Date()
                                .toISOString(),

                        lugares:
                            lugaresRequest.result,

                        elementos:
                            elementosRequest.result

                    };


                    const contenido =
                        JSON.stringify(
                            backup,
                            null,
                            2
                        );


                    const blob =
                        new Blob(
                            [contenido],
                            {
                                type:
                                    "application/json"
                            }
                        );


                    const url =
                        URL.createObjectURL(
                            blob
                        );


                    const enlace =
                        document.createElement(
                            "a"
                        );


                    const fecha =
                        new Date()
                            .toISOString()
                            .slice(
                                0,
                                10
                            );


                    enlace.href =
                        url;


                    enlace.download =
                        `inventario-backup-${fecha}.json`;


                    enlace.click();


                    URL.revokeObjectURL(
                        url
                    );


                    alert(
                        "Backup creado correctamente."
                    );

                };

        };

}


// =====================================================
// IMPORTAR INVENTARIO
// =====================================================

document
    .getElementById("inputImportar")
    .addEventListener(
        "change",
        importarInventario
    );


function importarInventario(event) {

    const archivo =
        event.target.files[0];


    if (!archivo) {

        return;

    }


    const lector =
        new FileReader();


    lector.onload =
        function (evento) {

            try {

                const backup =
                    JSON.parse(
                        evento.target.result
                    );


                if (
                    !backup.lugares ||
                    !backup.elementos
                ) {

                    throw new Error(
                        "Archivo inválido."
                    );

                }


                const confirmar =
                    confirm(
                        "⚠️ Importar el backup reemplazará el inventario actual. ¿Continuar?"
                    );


                if (!confirmar) {

                    event.target.value =
                        "";

                    return;

                }


                restaurarBackup(
                    backup
                );


            }
            catch (error) {

                console.error(
                    error
                );


                alert(
                    "El archivo no parece ser un backup válido."
                );

            }


            event.target.value =
                "";

        };


    lector.readAsText(
        archivo
    );

}



// =====================================================
// RESTAURAR BACKUP
// =====================================================

function restaurarBackup(backup) {

    const transaction =
        db.transaction(
            ["lugares", "elementos"],
            "readwrite"
        );


    const lugaresStore =
        transaction.objectStore(
            "lugares"
        );


    const elementosStore =
        transaction.objectStore(
            "elementos"
        );


    // Borrar datos actuales

    lugaresStore.clear();

    elementosStore.clear();


    transaction.oncomplete =
        function () {

            const nuevaTransaction =
                db.transaction(
                    ["lugares", "elementos"],
                    "readwrite"
                );


            const nuevosLugares =
                nuevaTransaction.objectStore(
                    "lugares"
                );


            const nuevosElementos =
                nuevaTransaction.objectStore(
                    "elementos"
                );


            backup.lugares.forEach(
                function (lugar) {

                    nuevosLugares.put(
                        lugar
                    );

                }
            );


            backup.elementos.forEach(
                function (elemento) {

                    nuevosElementos.put(
                        elemento
                    );

                }
            );


            nuevaTransaction.oncomplete =
                function () {

                    alert(
                        "Inventario restaurado correctamente."
                    );


                    cargarLugares();


                    mostrarPantalla(
                        pantallaInicio
                    );

                };

        };

}


