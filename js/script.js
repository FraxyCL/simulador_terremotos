const API_KEY = "6Aa5k0dlPJ0tn5bT1GAU";


// ======================================================
// ESTILOS DEL MAPA
// ======================================================

const estilosMapa = {

    streets:
        `https://api.maptiler.com/maps/streets-v4/style.json?key=${API_KEY}`,

    satellite:
        `https://api.maptiler.com/maps/satellite-v4/style.json?key=${API_KEY}`,

    hybrid:
        `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${API_KEY}`

};


// ======================================================
// CREAR MAPA
// ======================================================

const map = new maplibregl.Map({

    container: "map",

    style: estilosMapa.streets,

    center: [-71.5, -33.5],

    zoom: 5

});


// ======================================================
// CONTROLES DE NAVEGACIÓN
// ======================================================

map.addControl(
    new maplibregl.NavigationControl(),
    "top-right"
);

map.addControl(
    new maplibregl.GlobeControl(),
    "top-right"
);

map.addControl(
    new maplibregl.ScaleControl({
        maxWidth: 100,
        unit: "metric"
    }),
    "bottom-right"
);

// ======================================================
// CONTROL DE INFORMACIÓN DE AUTORES
// ======================================================

class ControlAutores {

    onAdd(map) {

        this._map = map;

        this._container =
            document.createElement("div");

        this._container.className =
            "control-autores maplibregl-ctrl";


        this._boton =
            document.createElement("button");

        this._boton.className =
            "boton-autores";

        this._boton.type =
            "button";

        this._boton.textContent =
            "a";


        this._container.appendChild(
            this._boton
        );


        // Abrir/cerrar información

        this._boton.addEventListener(
            "click",
            function (e) {

                e.stopPropagation();

                const informacion =
                    document.getElementById(
                        "informacion-autores"
                    );

                informacion.classList.toggle(
                    "visible"
                );

            }
        );


        return this._container;

    }


    onRemove() {

        this._container.parentNode.removeChild(
            this._container
        );

        this._map = undefined;

    }

}


// Agregar control

map.addControl(
    new ControlAutores(),
    "bottom-right"
);

// ======================================================
// CERRAR INFORMACIÓN AL HACER CLICK FUERA
// ======================================================

document.addEventListener(
    "click",
    function (e) {

        const informacion =
            document.getElementById(
                "informacion-autores"
            );

        const boton =
            document.querySelector(
                ".boton-autores"
            );


        if (
            informacion &&
            boton &&
            !informacion.contains(e.target) &&
            !boton.contains(e.target)
        ) {

            informacion.classList.remove(
                "visible"
            );

        }

    }
);

// ======================================================
// VARIABLE DEL MARCADOR DEL EPICENTRO
// ======================================================

let epicentro = null;


// ======================================================
// DATOS DEL TERREMOTO
// ======================================================

const terremoto = {

    magnitud: null,

    epicentro: {

        longitud: null,

        latitud: null

    },

    intensidadVI: {

        tipo: "radio",

        formula: "",

        resultado: null,

        radioKm: null

    },

    intensidadVIII: {

        tipo: "radio",

        formula: "",

        resultado: null,

        radioKm: null

    }

};

// ======================================================
// DATOS DE LA MEDICIÓN DE DISTANCIA
// ======================================================

const medicion = {

    activa: false,

    punto1: null,

    punto2: null,

    distanciaKm: null

};

// ======================================================
// PESTAÑA ACTIVA
// ======================================================

let pestañaActiva = "simulador";

// ======================================================
// ELEMENTOS DE LA INTERFAZ
// ======================================================

const campoMagnitud =
    document.getElementById("magnitud");

const selectorMapa =
    document.getElementById("tipo-mapa");

const textoLatitud =
    document.getElementById("latitud");

const textoLongitud =
    document.getElementById("longitud");

const botonSimular =
    document.getElementById("boton-simular");

// ======================================================
// ELEMENTOS DE LA HERRAMIENTA DE MEDICIÓN
// ======================================================

const botonMedir =
    document.getElementById("boton-medir");

const botonCalcularDistancia =
    document.getElementById("boton-calcular-distancia");

const textoPunto1 =
    document.getElementById("punto-1");

const textoPunto2 =
    document.getElementById("punto-2");

const textoResultadoDistancia =
    document.getElementById("resultado-distancia");

    // ======================================================
// ELEMENTOS DE LAS PESTAÑAS
// ======================================================

const pestanaSimulador =
    document.getElementById("pestana-simulador");

const pestanaDistancias =
    document.getElementById("pestana-distancias");

const contenidoSimulador =
    document.getElementById("contenido-simulador");

const contenidoDistancias =
    document.getElementById("contenido-distancias");

// ======================================================
// ELEMENTOS DE INTENSIDAD VI
// ======================================================

const tipoVI =
    document.getElementById("tipo-vi");

const formulaVI =
    document.getElementById("formula-vi");


// ======================================================
// ELEMENTOS DE INTENSIDAD VIII
// ======================================================

const tipoVIII =
    document.getElementById("tipo-viii");

const formulaVIII =
    document.getElementById("formula-viii");


// ======================================================
// CAMBIAR MAGNITUD
// ======================================================

campoMagnitud.addEventListener("input", function () {

    terremoto.magnitud =
        Number(campoMagnitud.value);

    actualizarInterfaz();

});


// ======================================================
// CAMBIAR TIPO DE RESULTADO VI
// ======================================================

tipoVI.addEventListener("change", function () {

    terremoto.intensidadVI.tipo =
        tipoVI.value;

});


// ======================================================
// CAMBIAR FÓRMULA VI
// ======================================================

formulaVI.addEventListener("input", function () {

    terremoto.intensidadVI.formula =
        formulaVI.value;

});


// ======================================================
// CAMBIAR TIPO DE RESULTADO VIII
// ======================================================

tipoVIII.addEventListener("change", function () {

    terremoto.intensidadVIII.tipo =
        tipoVIII.value;

});


// ======================================================
// CAMBIAR FÓRMULA VIII
// ======================================================

formulaVIII.addEventListener("input", function () {

    terremoto.intensidadVIII.formula =
        formulaVIII.value;

});


// ======================================================
// CAMBIAR ESTILO DEL MAPA
// ======================================================

selectorMapa.addEventListener("change", function () {

    const estiloSeleccionado =
        selectorMapa.value;

    map.setStyle(
        estilosMapa[estiloSeleccionado]
    );
map.once("style.load", configurarCieloGlobo);
});


// ======================================================
// PREPARAR CAPAS CUANDO EL MAPA ESTÁ COMPLETAMENTE LISTO
// ======================================================

map.on("idle", function () {

    if (!map.getSource("area-vi")) {

        agregarCapasSimulacion();

    }

});

map.on("style.load", function () {
    
    configurarCieloGlobo();
    
});

// ======================================================
// AL HACER CLIC SOBRE EL MAPA
// ======================================================

// ======================================================
// AL HACER CLIC SOBRE EL MAPA
// ======================================================

// ======================================================
// AL HACER CLIC SOBRE EL MAPA
// ======================================================

map.on("click", function (e) {

    // ==================================================
    // PESTAÑA DISTANCIAS
    // ==================================================

    if (pestañaActiva === "distancias") {

        colocarPuntoMedicion(e);

        return;

    }


    // ==================================================
    // PESTAÑA SIMULADOR
    // ==================================================

    if (pestañaActiva === "simulador") {

        colocarEpicentro(e);

        return;

    }

});

// ======================================================
// COLOCAR EPICENTRO
// ======================================================

function colocarEpicentro(e) {

    const longitud =
        e.lngLat.lng;

    const latitud =
        e.lngLat.lat;


    // ==================================================
    // GUARDAR COORDENADAS
    // ==================================================

    terremoto.epicentro.longitud =
        longitud;

    terremoto.epicentro.latitud =
        latitud;


    // ==================================================
    // ELIMINAR MARCADOR ANTERIOR
    // ==================================================

    if (epicentro !== null) {

        epicentro.remove();

    }


    // ==================================================
    // CREAR MARCADOR
    // ==================================================

    epicentro =
        new maplibregl.Marker({

            color: "#d00000",

            draggable: true

        })

            .setLngLat([

                longitud,

                latitud

            ])

            .addTo(map);


    // ==================================================
    // ACTUALIZAR INTERFAZ
    // ==================================================

    actualizarInterfaz();


    // ==================================================
    // ARRASTRAR EPICENTRO
    // ==================================================

    epicentro.on(
        "dragend",
        function () {

            const posicion =
                epicentro.getLngLat();


            terremoto.epicentro.longitud =
                posicion.lng;

            terremoto.epicentro.latitud =
                posicion.lat;


            actualizarInterfaz();

        }
    );

}

// ======================================================
// COLOCAR PUNTO DE MEDICIÓN
// ======================================================

function colocarPuntoMedicion(e) {

    // Si la herramienta no está activa,
    // no hacer nada

    if (!medicion.activa) {

        return;

    }


    const longitud =
        e.lngLat.lng;

    const latitud =
        e.lngLat.lat;


    // ==================================================
    // PRIMER PUNTO
    // ==================================================

    if (medicion.punto1 === null) {

        medicion.punto1 = [

            longitud,

            latitud

        ];


        actualizarInterfazMedicion();

        actualizarCapaMedicion();

        return;

    }


    // ==================================================
    // SEGUNDO PUNTO
    // ==================================================

    if (medicion.punto2 === null) {

        medicion.punto2 = [

            longitud,

            latitud

        ];


        actualizarInterfazMedicion();

        actualizarCapaMedicion();

        return;

    }

}

function configurarCieloGlobo() {
    map.setSky({
        "sky-color": "rgba(0, 0, 0, 0)",
        "sky-horizon-blend": 0,
        "horizon-color": "rgba(0, 0, 0, 0)",
        "horizon-fog-blend": 0,
        "fog-color": "rgba(0, 0, 0, 0)",
        "fog-ground-blend": 0,
        "atmosphere-blend": 0
    });

}

// ======================================================
// ACTUALIZAR INTERFAZ
// ======================================================

function actualizarInterfaz() {


    // --------------------------
    // Mostrar latitud
    // --------------------------

    if (
        terremoto.epicentro.latitud !== null
    ) {

        textoLatitud.textContent =
            terremoto.epicentro.latitud.toFixed(6);

    }


    // --------------------------
    // Mostrar longitud
    // --------------------------

    if (
        terremoto.epicentro.longitud !== null
    ) {

        textoLongitud.textContent =
            terremoto.epicentro.longitud.toFixed(6);

    }


    // --------------------------
    // Comprobar si el terremoto
    // está listo para simular
    // --------------------------

    const terremotoCompleto =

        terremoto.magnitud !== null &&

        terremoto.magnitud >= 0 &&

        terremoto.epicentro.latitud !== null &&

        terremoto.epicentro.longitud !== null;


    // --------------------------
    // Activar/desactivar botón
    // --------------------------

    botonSimular.disabled =
        !terremotoCompleto;

}



// ======================================================
// CONVERTIR RESULTADO A RADIO
// ======================================================

function convertirARadio(resultado, tipo) {
    if (resultado < 0) {

        throw new Error(
            "El resultado no debe ser negativo."
        );

    }


    // --------------------------
    // Radio
    // --------------------------

    if (tipo === "radio") {

        return resultado;

    }


    // --------------------------
    // Diámetro
    // --------------------------

    if (tipo === "diametro") {

        return resultado / 2;

    }


    // --------------------------
    // Área
    // --------------------------

    if (tipo === "area") {

        return Math.sqrt(
            resultado / Math.PI
        );

    }


    // --------------------------
    // Tipo desconocido
    // --------------------------

    throw new Error(
        "Tipo de resultado desconocido."
    );

}


// ======================================================
// DIBUJAR ÁREA DE INTENSIDAD VI
// ======================================================

function dibujarAreaVI() {

    const fuente =
        map.getSource("area-vi");


    // Comprobar que la fuente existe

    if (!fuente) {

        console.error(
            "La fuente del área VI todavía no está disponible."
        );

        return;

    }


    const longitud =
        terremoto.epicentro.longitud;

    const latitud =
        terremoto.epicentro.latitud;

    const radio =
        terremoto.intensidadVI.radioKm;


    const centro = [

        longitud,

        latitud

    ];


    // Crear círculo geográfico

    const circulo =
        turf.circle(

            centro,

            radio,

            {

                steps: 64,

                units: "kilometers"

            }

        );


    // Actualizar fuente

    fuente.setData(circulo);

}


// ======================================================
// DIBUJAR ÁREA DE INTENSIDAD VIII
// ======================================================

function dibujarAreaVIII() {

    const fuente =
        map.getSource("area-viii");


    // Comprobar que la fuente existe

    if (!fuente) {

        console.error(
            "La fuente del área VIII todavía no está disponible."
        );

        return;

    }


    const longitud =
        terremoto.epicentro.longitud;

    const latitud =
        terremoto.epicentro.latitud;

    const radio =
        terremoto.intensidadVIII.radioKm;


    const centro = [

        longitud,

        latitud

    ];


    // Crear círculo geográfico

    const circulo =
        turf.circle(

            centro,

            radio,

            {

                steps: 64,

                units: "kilometers"

            }

        );


    // Actualizar fuente

    fuente.setData(circulo);

}

// ======================================================
// ACTUALIZAR CAPA DE MEDICIÓN
// ======================================================

function actualizarCapaMedicion() {

    const fuenteLinea =
        map.getSource("medicion-linea");

    const fuentePuntos =
        map.getSource("medicion-puntos");


    // Si las fuentes todavía no existen,
    // esperar a que se creen

    if (
        !fuenteLinea ||
        !fuentePuntos
    ) {

        return;

    }


    // ==================================================
    // CREAR LISTA DE PUNTOS
    // ==================================================

    const puntos = [];


    if (medicion.punto1 !== null) {

        puntos.push(

            turf.point(

                medicion.punto1,

                {
                    nombre: "Punto 1"
                }

            )

        );

    }


    if (medicion.punto2 !== null) {

        puntos.push(

            turf.point(

                medicion.punto2,

                {
                    nombre: "Punto 2"
                }

            )

        );

    }


    fuentePuntos.setData(

        turf.featureCollection(puntos)

    );


    // ==================================================
    // SI TODAVÍA NO TENEMOS DOS PUNTOS
    // ==================================================

    if (
        medicion.punto1 === null ||
        medicion.punto2 === null
    ) {

        fuenteLinea.setData({

            type: "FeatureCollection",

            features: []

        });

        return;

    }


    // ==================================================
    // CREAR GRAN CÍRCULO
    // ==================================================

    const linea =
        turf.greatCircle(

            medicion.punto1,

            medicion.punto2,

            {

                npoints: 100

            }

        );


    fuenteLinea.setData(linea);

}

// ======================================================
// CAMBIAR DE PESTAÑA
// ======================================================

function cambiarPestana(nombre) {

    pestañaActiva = nombre;


    // ==================================================
    // PESTAÑA SIMULADOR
    // ==================================================

    if (nombre === "simulador") {

        pestanaSimulador.classList.add("activa");

        pestanaDistancias.classList.remove("activa");

        contenidoSimulador.classList.add("activo");

        contenidoDistancias.classList.remove("activo");

    }


    // ==================================================
    // PESTAÑA DISTANCIAS
    // ==================================================

    if (nombre === "distancias") {

        pestanaSimulador.classList.remove("activa");

        pestanaDistancias.classList.add("activa");

        contenidoSimulador.classList.remove("activo");

        contenidoDistancias.classList.add("activo");

    }

}

// ======================================================
// BOTÓN PESTAÑA SIMULADOR
// ======================================================

pestanaSimulador.addEventListener(
    "click",
    function () {

        cambiarPestana("simulador");

    }
);


// ======================================================
// BOTÓN PESTAÑA DISTANCIAS
// ======================================================

pestanaDistancias.addEventListener(
    "click",
    function () {

        cambiarPestana("distancias");

    }
);
// ======================================================
// ACTUALIZAR INTERFAZ DE MEDICIÓN
// ======================================================

function actualizarInterfazMedicion() {

    // ----------------------------------------------
    // PUNTO 1
    // ----------------------------------------------

    if (medicion.punto1 !== null) {

        textoPunto1.textContent =

            medicion.punto1[1].toFixed(4)
            + ", "
            + medicion.punto1[0].toFixed(4);

    } else {

        textoPunto1.textContent =
            "—";

    }


    // ----------------------------------------------
    // PUNTO 2
    // ----------------------------------------------

    if (medicion.punto2 !== null) {

        textoPunto2.textContent =

            medicion.punto2[1].toFixed(4)
            + ", "
            + medicion.punto2[0].toFixed(4);

    } else {

        textoPunto2.textContent =
            "—";

    }


    // ----------------------------------------------
    // BOTÓN CALCULAR
    // ----------------------------------------------

    botonCalcularDistancia.disabled =

        medicion.punto1 === null ||

        medicion.punto2 === null;


    // ----------------------------------------------
    // DISTANCIA
    // ----------------------------------------------

    if (
        medicion.distanciaKm !== null
    ) {

        textoResultadoDistancia.textContent =

            "Distancia: "
            +
            medicion.distanciaKm
                .toFixed(1)
                .replace(".", ",")
            +
            " km";

    } else {

        textoResultadoDistancia.textContent =
            "Distancia: —";

    }

}

// ======================================================
// CREAR CAPAS DE LA SIMULACIÓN
// ======================================================

function agregarCapasSimulacion() {

    console.log(
        "Creando capas de simulación..."
    );


    // ==================================================
    // INTENSIDAD VI
    // ==================================================

    if (!map.getSource("area-vi")) {

        map.addSource("area-vi", {

            type: "geojson",

            data: {
                type: "FeatureCollection",
                features: []
            }

        });

    }


    if (!map.getLayer("area-vi-fill")) {

        map.addLayer({

            id: "area-vi-fill",

            type: "fill",

            source: "area-vi",

            paint: {

                "fill-color": "#ff6600",

                "fill-opacity": 0.25

            }

        });

    }


    if (!map.getLayer("area-vi-outline")) {

        map.addLayer({

            id: "area-vi-outline",

            type: "line",

            source: "area-vi",

            paint: {

                "line-color": "#ff6600",

                "line-width": 2

            }

        });

    }


    // ==================================================
    // INTENSIDAD VIII
    // ==================================================

    if (!map.getSource("area-viii")) {

        map.addSource("area-viii", {

            type: "geojson",

            data: {
                type: "FeatureCollection",
                features: []
            }

        });

    }


    if (!map.getLayer("area-viii-fill")) {

        map.addLayer({

            id: "area-viii-fill",

            type: "fill",

            source: "area-viii",

            paint: {

                "fill-color": "#ff0000",

                "fill-opacity": 0.35

            }

        });

    }


    if (!map.getLayer("area-viii-outline")) {

        map.addLayer({

            id: "area-viii-outline",

            type: "line",

            source: "area-viii",

            paint: {

                "line-color": "#ff0000",

                "line-width": 2

            }

        });

    }

    // ==================================================
// MEDICIÓN DE DISTANCIA
// ==================================================

// ----------------------------------------------
// FUENTE DE LA LÍNEA
// ----------------------------------------------

if (!map.getSource("medicion-linea")) {

    map.addSource("medicion-linea", {

        type: "geojson",

        data: {

            type: "FeatureCollection",

            features: []

        }

    });

}


// ----------------------------------------------
// CAPA DE LA LÍNEA
// ----------------------------------------------

if (!map.getLayer("medicion-linea")) {

    map.addLayer({

        id: "medicion-linea",

        type: "line",

        source: "medicion-linea",

        layout: {

            "line-cap": "round",

            "line-join": "round"

        },

        paint: {

            "line-color": "#0066ff",

            "line-width": 4

        }

    });

}


// ----------------------------------------------
// FUENTE DE LOS PUNTOS
// ----------------------------------------------

if (!map.getSource("medicion-puntos")) {

    map.addSource("medicion-puntos", {

        type: "geojson",

        data: {

            type: "FeatureCollection",

            features: []

        }

    });

}


// ----------------------------------------------
// CAPA DE LOS PUNTOS
// ----------------------------------------------

if (!map.getLayer("medicion-puntos")) {

    map.addLayer({

        id: "medicion-puntos",

        type: "circle",

        source: "medicion-puntos",

        paint: {

            "circle-radius": 7,

            "circle-color": "#0066ff",

            "circle-stroke-color": "#ffffff",

            "circle-stroke-width": 2

        }

    });

}

    // ==================================================
    // RESTAURAR ÁREA VI
    // ==================================================

    if (
        terremoto.intensidadVI.radioKm !== null
    ) {

        dibujarAreaVI();

    }


    // ==================================================
    // RESTAURAR ÁREA VIII
    // ==================================================

    if (
        terremoto.intensidadVIII.radioKm !== null
    ) {

        dibujarAreaVIII();

    }


    // ==================================================
    // RESTAURAR EPICENTRO
    // ==================================================

    restaurarEpicentro();

    // ==================================================
// RESTAURAR MEDICIÓN
// ==================================================

actualizarCapaMedicion();


    console.log(
        "Capas de simulación listas."
    );

}




// ======================================================
// RESTAURAR EPICENTRO
// ======================================================

function restaurarEpicentro() {


    // Si todavía no existe epicentro,
    // no hacemos nada

    if (

        terremoto.epicentro.latitud === null ||

        terremoto.epicentro.longitud === null

    ) {

        return;

    }


    // Eliminar marcador anterior

    if (epicentro !== null) {

        epicentro.remove();

    }


    // Crear nuevamente el marcador

    epicentro =
        new maplibregl.Marker({

            color: "#d00000",

            draggable: true

        })

            .setLngLat([

                terremoto.epicentro.longitud,

                terremoto.epicentro.latitud

            ])

            .addTo(map);


    // Permitir nuevamente
    // arrastrar el epicentro

    epicentro.on("dragend", function () {

        const posicion =
            epicentro.getLngLat();


        terremoto.epicentro.longitud =
            posicion.lng;

        terremoto.epicentro.latitud =
            posicion.lat;


        actualizarInterfaz();

    });

}


// ======================================================
// BOTÓN SIMULAR
// ======================================================

botonSimular.addEventListener(

    "click",

    function () {

        console.log(
            "Simulación iniciada"
        );

        try {


            // ==========================================
            // INTENSIDAD VI
            // ==========================================

            const resultadoVI =

                math.evaluate(

                    terremoto.intensidadVI.formula,

                    {

                        M:
                            terremoto.magnitud

                    }

                );


            const radioVI =

                convertirARadio(

                    resultadoVI,

                    terremoto.intensidadVI.tipo

                );


            terremoto.intensidadVI.resultado =
                resultadoVI;

            terremoto.intensidadVI.radioKm =
                radioVI;


            dibujarAreaVI();


            // ==========================================
            // INTENSIDAD VIII
            // ==========================================

            const resultadoVIII =

                math.evaluate(

                    terremoto.intensidadVIII.formula,

                    {

                        M:
                            terremoto.magnitud

                    }

                );


            const radioVIII =

                convertirARadio(

                    resultadoVIII,

                    terremoto.intensidadVIII.tipo

                );


            terremoto.intensidadVIII.resultado =
                resultadoVIII;

            terremoto.intensidadVIII.radioKm =
                radioVIII;


            dibujarAreaVIII();


            // ==========================================
            // MOSTRAR RESULTADOS EN CONSOLA
            // ==========================================

            console.log(
                "Intensidad VI:"
            );


            console.log(
                "Resultado:",
                resultadoVI
            );


            console.log(
                "Radio VI (km):",
                radioVI
            );


            console.log(
                "Intensidad VIII:"
            );


            console.log(
                "Resultado:",
                resultadoVIII
            );


            console.log(
                "Radio VIII (km):",
                radioVIII
            );


            console.log(
                "Terremoto completo:",
                terremoto
            );


        }

        catch (error) {

            console.error(

                "Error en la simulación:",

                error.message

            );

        }

    }

);

// ======================================================
// BOTÓN MEDIR DISTANCIA
// ======================================================

// ======================================================
// BOTÓN MEDIR DISTANCIA
// ======================================================

botonMedir.addEventListener(
    "click",
    function () {

        // ==================================================
        // INICIAR NUEVA MEDICIÓN
        // ==================================================

        medicion.activa = true;

        medicion.punto1 = null;

        medicion.punto2 = null;

        medicion.distanciaKm = null;


        // ==================================================
        // ACTUALIZAR INTERFAZ
        // ==================================================

        actualizarInterfazMedicion();


        // ==================================================
        // LIMPIAR MEDICIÓN ANTERIOR
        // ==================================================

        actualizarCapaMedicion();


        // ==================================================
        // CAMBIAR TEXTO
        // ==================================================

        botonMedir.textContent =
            "SELECCIONANDO PUNTOS...";


        console.log(
            "Nueva medición iniciada."
        );

    }
);

// ======================================================
// BOTÓN CALCULAR DISTANCIA
// ======================================================

// ======================================================
// BOTÓN CALCULAR DISTANCIA
// ======================================================

botonCalcularDistancia.addEventListener(
    "click",
    function () {

        if (
            medicion.punto1 === null ||
            medicion.punto2 === null
        ) {

            return;

        }


        // ==================================================
        // CALCULAR DISTANCIA
        // ==================================================

        const distancia =

            turf.distance(

                medicion.punto1,

                medicion.punto2,

                {
                    units: "kilometers"
                }

            );


        medicion.distanciaKm =
            distancia;


        // ==================================================
        // TERMINAR SELECCIÓN
        // ==================================================

        medicion.activa = false;


        // ==================================================
        // ACTUALIZAR INTERFAZ
        // ==================================================

        actualizarInterfazMedicion();


        botonMedir.textContent =
            "NUEVA MEDICIÓN";


        actualizarCapaMedicion();


        console.log(
            "Distancia medida:",
            distancia,
            "km"
        );

    }
);