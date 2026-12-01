
// ==========================================
// 1. CONFIGURACIÓN DEL MODELO
// ==========================================

// Reemplaza esta URL por la URL de tu modelo
const URL = "https://teachablemachine.withgoogle.com/models/5-Sl_JNtr/";

let model;
let webcam;
let maxPredictions;

// ==========================================
// 2. INICIAR EL SISTEMA
// ==========================================

async function init() {

    const button = document.getElementById("startButton");

    button.disabled = true;
    button.innerText = "Cargando modelo...";

    try {

        // Cargar el modelo de Teachable Machine
        model = await tmImage.load(
            URL + "model.json",
            URL + "metadata.json"
        );

        maxPredictions = model.getTotalClasses();

        // Configurar la cámara
        webcam = new tmImage.Webcam(300, 300, true);

        await webcam.setup();
        await webcam.play();

        // Mostrar cámara en la página
        document.getElementById("webcam-container")
            .appendChild(webcam.canvas);

        button.innerText = "Cámara activa";

        // Iniciar clasificación automática
        window.requestAnimationFrame(loop);

    } catch (error) {

        console.error("Error al iniciar:", error);

        button.disabled = false;
        button.innerText = "Reintentar";

        document.getElementById("result").innerText =
            "No se pudo iniciar el sistema. Verifica la URL y los permisos de cámara.";

    }
}

// ==========================================
// 3. BUCLE DE CLASIFICACIÓN
// ==========================================

async function loop() {

    webcam.update();

    await predict();

    window.requestAnimationFrame(loop);
}

// ==========================================
// 4. IDENTIFICACIÓN DE RESIDUOS
// ==========================================

async function predict() {

    const predictions = await model.predict(webcam.canvas);

    let bestPrediction = predictions[0];

    const labelContainer =
        document.getElementById("label-container");

    labelContainer.innerHTML = "";

    // Mostrar probabilidades de cada categoría
    for (let i = 0; i < maxPredictions; i++) {

        const probability =
            (predictions[i].probability * 100).toFixed(1);

        const row = document.createElement("p");

        row.innerText =
            predictions[i].className + ": " +
            probability + "%";

        labelContainer.appendChild(row);

        // Encontrar la predicción más alta
        if (predictions[i].probability >
            bestPrediction.probability) {

            bestPrediction = predictions[i];
        }
    }

    // Mostrar resultado principal
    const result = document.getElementById("result");

    result.innerText =
        bestPrediction.className + " - " +
        (bestPrediction.probability * 100).toFixed(1) +
        "% de confianza";

    // Mostrar recomendación correspondiente
    showRecommendation(bestPrediction.className);
}

// ==========================================
// 5. RECOMENDACIONES DE RECICLAJE
// ==========================================

function showRecommendation(category) {

    const recommendations = {

        "Residuos orgánicos":
            "Este residuo pertenece a la categoría de residuos orgánicos. Separa los restos de alimentos y otros materiales biodegradables.",

        "Residuos Inorgánicos":
            "Este residuo pertenece a la categoría de residuos inorgánicos. Identifica si puede reutilizarse o reciclarse.",

        "Residuos Compostables":
            "Este residuo puede aprovecharse para elaborar compost y producir abono natural.",

        "Reciclaje":
            "Este material puede recuperarse y transformarse mediante un proceso de reciclaje."

    };

    const message =
        recommendations[category] ||
        "No se encontró una recomendación para esta categoría.";

    document.getElementById("recommendation").innerText =
        message;
}
