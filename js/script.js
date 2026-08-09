const API_KEY = "6Aa5k0dlPJ0tn5bT1GAU";

// Crear mapa
const map = new maplibregl.Map({
    container: "map",

    style: `https://api.maptiler.com/maps/streets-v4/style.json?key=${API_KEY}`,

    center: [-71.5, -33.5],

    zoom: 5
});


// Agregar controles de navegación
map.addControl(new maplibregl.NavigationControl(), "top-right");

// Fuente GeoJSON para el área de Intensidad VI
map.on("load", function () {

    // =========================
    // INTENSIDAD VI
    // =========================

    map.addSource("area-vi", {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: []
        }
    });


    map.addLayer({
        id: "area-vi-fill",

        type: "fill",

        source: "area-vi",

        paint: {
            "fill-color": "#ff0000",
            "fill-opacity": 0.25
        }
    });


    map.addLayer({
        id: "area-vi-outline",

        type: "line",

        source: "area-vi",

        paint: {
            "line-color": "#ff0000",
            "line-width": 2
        }
    });


    // =========================
    // INTENSIDAD VIII
    // =========================

    map.addSource("area-viii", {
        type: "geojson",
        data: {
            type: "FeatureCollection",
            features: []
        }
    });


    map.addLayer({
        id: "area-viii-fill",

        type: "fill",

        source: "area-viii",

        paint: {
            "fill-color": "#ff6600",
            "fill-opacity": 0.35
        }
    });


    map.addLayer({
        id: "area-viii-outline",

        type: "line",

        source: "area-viii",

        paint: {
            "line-color": "#ff6600",
            "line-width": 2
        }
    });

});


// Variable que almacenará el epicentro
let epicentro = null;


// Datos del terremoto
const terremoto = {

    magnitud: null,

    epicentro: {
        longitud: null,
        latitud: null
    },

    intensidadVI: {

        tipo: "radio",

        formula: ""

    },

    intensidadVIII: {

        tipo: "radio",

        formula: ""

    }

};


// Elementos de la interfaz

const campoMagnitud =
    document.getElementById("magnitud");

const textoLatitud =
    document.getElementById("latitud");

const textoLongitud =
    document.getElementById("longitud");

const botonSimular =
    document.getElementById("boton-simular");


// Intensidad VI

const tipoVI =
    document.getElementById("tipo-vi");

const formulaVI =
    document.getElementById("formula-vi");


// Intensidad VIII

const tipoVIII =
    document.getElementById("tipo-viii");

const formulaVIII =
    document.getElementById("formula-viii");


// Cambiar magnitud

campoMagnitud.addEventListener("input", function () {

    terremoto.magnitud =
        Number(campoMagnitud.value);

    actualizarInterfaz();

});


// Cambiar tipo de resultado VI

tipoVI.addEventListener("change", function () {

    terremoto.intensidadVI.tipo =
        tipoVI.value;

});


// Cambiar fórmula VI

formulaVI.addEventListener("input", function () {

    terremoto.intensidadVI.formula =
        formulaVI.value;

});


// Cambiar tipo de resultado VIII

tipoVIII.addEventListener("change", function () {

    terremoto.intensidadVIII.tipo =
        tipoVIII.value;

});


// Cambiar fórmula VIII

formulaVIII.addEventListener("input", function () {

    terremoto.intensidadVIII.formula =
        formulaVIII.value;

});


// Al hacer clic sobre el mapa

map.on("click", function (e) {

    const longitud = e.lngLat.lng;

    const latitud = e.lngLat.lat;


    // Guardar coordenadas

    terremoto.epicentro.longitud =
        longitud;

    terremoto.epicentro.latitud =
        latitud;


    // Si ya existe un epicentro, eliminarlo

    if (epicentro !== null) {
        epicentro.remove();
    }


    // Crear nuevo marcador

    epicentro = new maplibregl.Marker({
        color: "#d00000",
        draggable: true
    })

        .setLngLat([
            longitud,
            latitud
        ])

        .addTo(map);


    // Actualizar interfaz

    actualizarInterfaz();


    // Actualizar coordenadas cuando se arrastra

    epicentro.on("dragend", function () {

        const posicion =
            epicentro.getLngLat();


        terremoto.epicentro.longitud =
            posicion.lng;

        terremoto.epicentro.latitud =
            posicion.lat;


        actualizarInterfaz();

    });

});


// Actualizar información mostrada en el panel

function actualizarInterfaz() {


    // Mostrar latitud

    if (
        terremoto.epicentro.latitud !== null
    ) {

        textoLatitud.textContent =
            terremoto.epicentro.latitud.toFixed(6);

    }


    // Mostrar longitud

    if (
        terremoto.epicentro.longitud !== null
    ) {

        textoLongitud.textContent =
            terremoto.epicentro.longitud.toFixed(6);

    }


    // Comprobar si el terremoto está listo

    const terremotoCompleto =

        terremoto.magnitud !== null &&

        terremoto.magnitud > 0 &&

        terremoto.epicentro.latitud !== null &&

        terremoto.epicentro.longitud !== null;


    // Activar o desactivar botón

    botonSimular.disabled =
        !terremotoCompleto;

}

function convertirARadio(resultado, tipo) {

    if (resultado <= 0) {
        throw new Error(
            "El resultado debe ser mayor que cero."
        );
    }


    // Si la fórmula entrega un radio
    if (tipo === "radio") {

        return resultado;

    }


    // Si la fórmula entrega un diámetro
    if (tipo === "diametro") {

        return resultado / 2;

    }


    // Si la fórmula entrega un área
    if (tipo === "area") {

        return Math.sqrt(
            resultado / Math.PI
        );

    }


    throw new Error(
        "Tipo de resultado desconocido."
    );
}

function dibujarAreaVI() {

    const fuente =
        map.getSource("area-vi");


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


    const circulo =
        turf.circle(
            centro,
            radio,
            {
                steps: 64,
                units: "kilometers"
            }
        );


    fuente.setData(circulo);

}

function dibujarAreaVIII() {

    const fuente =
        map.getSource("area-viii");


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


    const circulo =
        turf.circle(
            centro,
            radio,
            {
                steps: 64,
                units: "kilometers"
            }
        );


    fuente.setData(circulo);

}

// Botón Simular

botonSimular.addEventListener(
    "click",
    function () {

        console.log("Simulación iniciada");


        try {

            // ====================================
            // INTENSIDAD VI
            // ====================================

            const resultadoVI =
                math.evaluate(
                    terremoto.intensidadVI.formula,
                    {
                        M: terremoto.magnitud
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


            // ====================================
            // INTENSIDAD VIII
            // ====================================

            const resultadoVIII =
                math.evaluate(
                    terremoto.intensidadVIII.formula,
                    {
                        M: terremoto.magnitud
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


            // ====================================
            // MOSTRAR RESULTADOS
            // ====================================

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