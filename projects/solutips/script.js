/**
 * SoluTips - Lógica Interactiva
 * Laboratorio Clínico • Prepara Soluciones
 */


// ===================================================================
// BANCO DE DATOS Y ESTADO DEL MINIJUEGO
// ===================================================================

// Función de barajado universal (Algoritmo Fisher-Yates aleatorio)
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Variables de estado del Minijuego
let soundEnabled = true;
let audioCtx = null;
let activeTriviaQuestions = [];
let triviaIndex = 0;
let triviaScore = 0;
let triviaStreak = 0;
let triviaAnswered = false;
let currentRenderedOptions = [];
let userSequence = [];

// Banco amplio de 25 preguntas didácticas sobre Prepara Soluciones
const triviaQuestionBank = [
  {
    category: "Conceptos Básicos",
    question: "¿Cuál es el componente de una solución que se encuentra en menor proporción y se disuelve en el medio?",
    options: ["Disolvente", "Soluto", "Precipitado", "Alícuota"],
    correct: 1,
    explanation: "El soluto es la sustancia dispersa que se disuelve y se encuentra en menor cantidad. El disolvente (como el agua) es el medio mayoritario."
  },
  {
    category: "Tipos de Soluciones",
    question: "Si una solución contiene la máxima cantidad posible de soluto que el disolvente puede admitir a una temperatura dada, se clasifica como:",
    options: ["Diluida", "Concentrada", "Saturada", "Sobresaturada"],
    correct: 2,
    explanation: "Una solución saturada se encuentra en equilibrio dinámico. Cualquier soluto extra que se agregue no podrá disolverse y formará un precipitado."
  },
  {
    category: "Buenas Prácticas de Laboratorio",
    question: "¿Por qué NUNCA se debe disolver un reactivo sólido directamente dentro de un matraz aforado?",
    options: [
      "Porque el matraz se calienta y puede estallar",
      "Porque el matraz aforado solo sirve para medir volumen exacto; la disolución debe hacerse en un vaso de precipitados",
      "Porque el menisco se vuelve invisible",
      "Porque altera el peso molecular del reactivo"
    ],
    correct: 1,
    explanation: "El matraz aforado es un instrumento de precisión calibrado para aforo final. Si se disuelve adentro, los cristales no se disuelven bien y se cometen errores de volumen."
  },
  {
    category: "Fórmula de Dilución",
    question: "En la ecuación fundamental de dilución C₁ · V₁ = C₂ · V₂, ¿qué representa la variable V₁?",
    options: [
      "El volumen final de la solución diluida",
      "El volumen de agua destilada a agregar",
      "La alícuota que se debe pipetear de la solución madre concentrada",
      "La masa en gramos del soluto"
    ],
    correct: 2,
    explanation: "V₁ es el volumen inicial (alícuota) de la solución concentrada que se debe tomar con pipeta volumétrica."
  },
  {
    category: "Unidades Químicas",
    question: "¿Cómo se define formalmente la Molaridad (M)?",
    options: [
      "Gramos de soluto divididos entre mililitros de solución",
      "Moles de soluto por cada Litro de solución final",
      "Moles de soluto por cada Kilogramo de disolvente",
      "Miligramos de reactivo por cada 100 mL"
    ],
    correct: 1,
    explanation: "La Molaridad (M) expresa la cantidad de sustancia en moles de soluto disueltos en 1 Litro (1,000 mL) de solución."
  },
  {
    category: "Normativa y Seguridad (NOM-026)",
    question: "De acuerdo con la norma NOM-026-STPS-2008, ¿qué indica el color de seguridad AZUL en el laboratorio?",
    options: [
      "Condición de emergencia y lavaojos",
      "Advertencia de reactivos corrosivos o tóxicos",
      "Obligación (por ejemplo, uso obligatorio de bata, lentes y guantes)",
      "Prohibición de pipetear con la boca"
    ],
    correct: 2,
    explanation: "El color azul representa señales de OBLIGACIÓN (cumplimiento obligatorio del Equipo de Protección Personal)."
  },
  {
    category: "Cálculo Rápido",
    question: "¿Cuántos gramos de NaCl se requieren para preparar 250 mL de una solución al 5% (m/v)?",
    options: ["25.0 g", "12.5 g", "5.0 g", "2.5 g"],
    correct: 1,
    explanation: "Fórmula: g = (% m/v × V) ÷ 100 = (5 × 250) ÷ 100 = 1,250 ÷ 100 = 12.5 gramos de NaCl."
  },
  {
    category: "Química de Soluciones",
    question: "¿Cuál es la diferencia principal entre Molalidad (m) y Molaridad (M)?",
    options: [
      "La Molalidad se calcula con kilogramos de disolvente y no cambia con la temperatura",
      "La Molalidad solo aplica para soluciones gaseosas",
      "La Molaridad no toma en cuenta el peso molecular",
      "No existe diferencia, son exactamente iguales"
    ],
    correct: 0,
    explanation: "La Molalidad (m = moles / kg disolvente) utiliza la masa del disolvente, por lo que su valor no se altera ante variaciones térmicas de volumen."
  },
  {
    category: "Materiales de Laboratorio",
    question: "¿Qué tipo de frasco debe utilizarse para almacenar sustancias que son fotosensibles (sensibles a la luz)?",
    options: [
      "Vaso de precipitados transparente",
      "Matraz Erlenmeyer sin tapón",
      "Frascos de vidrio color ámbar",
      "Probeta graduada de plástico"
    ],
    correct: 2,
    explanation: "El vidrio ámbar actúa como filtro frente a la luz ultravioleta y visible, evitando la degradación fotolítica de las sustancias."
  },
  {
    category: "Manejo de Residuos",
    question: "¿Dónde deben desecharse las agujas, lancetas y objetos punzocortantes usados en el laboratorio?",
    options: [
      "En la bolsa negra de basura común",
      "En el vertedero de la tarja con agua",
      "En el contenedor rígido de polipropileno color rojo para punzocortantes (RPBI)",
      "En un frasco ámbar de reactivos"
    ],
    correct: 2,
    explanation: "Los punzocortantes deben ser confinados en contenedores rígidos rojos resistentes a perforaciones conforme a la norma de RPBI."
  },
  {
    category: "Normativa y Seguridad (NOM-026)",
    question: "¿Qué significado tiene el color AMARILLO en la señalización de seguridad en el laboratorio?",
    options: [
      "Parada de emergencia o prohibición",
      "Advertencia de peligro y precaución química",
      "Uso obligatorio de cubrebocas",
      "Ubicación de extintores y salidas"
    ],
    correct: 1,
    explanation: "El amarillo indica precaución, advertencia de riesgos físicos o químicos y presencia de sustancias peligrosas."
  },
  {
    category: "Normativa y Seguridad (NOM-026)",
    question: "¿Qué significado tiene el color VERDE según la NOM-026-STPS-2008?",
    options: [
      "Riesgo de explosión e inflamabilidad",
      "Área de pesaje obligatorio",
      "Condición de seguridad, rutas de evacuación, botiquín y lavaojos",
      "Obligación de usar guantes de nitrilo"
    ],
    correct: 2,
    explanation: "El color verde indica puestos de auxilio, botiquín, ducha de emergencia, lavaojos y rutas de evacuación seguras."
  },
  {
    category: "Técnica de Aforo",
    question: "¿Cómo se debe observar correctamente el menisco cóncavo de una solución transparente al aforar un matraz?",
    options: [
      "Desde arriba para ver el fondo del cuello",
      "Con la línea de aforo exactamente a la altura de los ojos, tangencial al punto inferior del menisco",
      "Desde abajo levantando el matraz sobre la cabeza",
      "Inclinando el matraz a 45 grados"
    ],
    correct: 1,
    explanation: "Para evitar el error de paralaje, la línea de enrase del matraz debe estar exactamente al nivel visual del operador y la parte inferior de la curva debe coincidir con la marca."
  },
  {
    category: "Fórmula de Dilución",
    question: "Si tienes una solución de NaCl al 10% y necesitas preparar 100 mL al 2%, ¿qué volumen de disolvente (agua) debes añadir a la alícuota?",
    options: ["20 mL de agua", "100 mL de agua", "80 mL de agua", "50 mL de agua"],
    correct: 2,
    explanation: "La alícuota calculada es V₁ = (2 × 100) ÷ 10 = 20 mL. Por lo tanto, el agua a agregar para aforar es: V₂ - V₁ = 100 - 20 = 80 mL."
  },
  {
    category: "Materiales de Laboratorio",
    question: "¿Cuál de los siguientes instrumentos es considerado material volumétrico de alta exactitud?",
    options: ["Vaso de precipitados", "Matraz aforado", "Frasco gotero", "Matraz Erlenmeyer"],
    correct: 1,
    explanation: "El matraz aforado y las pipetas volumétricas son materiales de alta exactitud (clase A/B). Los vasos y matraces Erlenmeyer solo proporcionan volúmenes aproximados."
  },
  {
    category: "Cálculo Molar",
    question: "¿Cuántos gramos de NaOH (PM = 40 g/mol) se necesitan para preparar 500 mL de una solución 0.5 M?",
    options: ["40 g", "20 g", "10 g", "5 g"],
    correct: 2,
    explanation: "g = M × PM × V(L) = 0.5 mol/L × 40 g/mol × 0.5 L = 10 gramos de NaOH."
  },
  {
    category: "Solubilidad y Factores",
    question: "¿Qué ocurre generalmente con la solubilidad de un soluto sólido en agua si se incrementa la temperatura?",
    options: [
      "Disminuye drásticamente",
      "Aumenta, permitiendo disolver más masa de soluto",
      "Permanece inalterada en todo momento",
      "El soluto se evapora de inmediato"
    ],
    correct: 1,
    explanation: "Al calentar el solvente, aumenta la energía cinética de las moléculas de agua, facilitando la solvatación de la mayoría de los sólidos cristalinos."
  },
  {
    category: "Regla de Seguridad Crítica",
    question: "Al preparar una solución diluida de un ácido fuerte concentrado (como HCl o H₂SO₄), ¿cuál es la regla de oro?",
    options: [
      "Siempre verter el agua rápidamente sobre el ácido caliente",
      "Siempre verter lentamente el ácido sobre el agua con agitación",
      "Mezclar ambos en partes iguales dentro de un matraz cerrado",
      "Calentar el ácido previamente en baño maría"
    ],
    correct: 1,
    explanation: "¡Regla vital: 'No le des de beber agua al ácido'! Verter agua sobre ácido puede causar ebullición violenta y salpicaduras corrosivas debido a la reacción altamente exotérmica."
  },
  {
    category: "Relación % y Molaridad",
    question: "¿Qué Molaridad tiene una solución al 4% (m/v) de NaOH (PM = 40 g/mol) utilizando la fórmula rápida M = (% × 10) / PM?",
    options: ["0.1 M", "1.0 M", "4.0 M", "2.5 M"],
    correct: 1,
    explanation: "Fórmula: M = (% m/v × 10) ÷ PM = (4 × 10) ÷ 40 = 40 ÷ 40 = 1.0 M."
  },
  {
    category: "Unidades en Partes por Millón",
    question: "¿A qué equivalencia práctica corresponde 1 ppm (parte por millón) en soluciones acuosas muy diluidas?",
    options: [
      "1 gramo de soluto por cada 1 mL de agua",
      "1 miligramo (mg) de soluto por cada 1 Litro (L) de solución",
      "1 kilogramo de soluto por cada 100 mL",
      "10 gramos de soluto por cada Litro"
    ],
    correct: 1,
    explanation: "Debido a que 1 L de agua pesa aproximadamente 1,000,000 mg (1 kg), 1 mg en 1 L representa exactamente 1 parte por millón (1 ppm)."
  },
  {
    category: "Equipo de Protección Personal",
    question: "¿De qué material debe ser preferentemente la bata de laboratorio clínico y por qué?",
    options: [
      "100% poliéster para repeler el agua",
      "100% algodón, abotonada y manga larga para retardar el fuego y no derretirse con el calor",
      "Nylon impermeable transparente",
      "Cualquier material sin mangas"
    ],
    correct: 1,
    explanation: "Las batas de algodón no se funden ni se adhieren a la piel ante salpicaduras o flamas, brindando protección térmica y química óptima."
  },
  {
    category: "Material de Laboratorio",
    question: "¿Qué instrumento de pesaje se debe usar cuando se requiere una precisión de cuatro decimales (0.0001 g)?",
    options: ["Balanza granataria", "Balanza analítica", "Dinamómetro", "Báscula de cocina"],
    correct: 1,
    explanation: "La balanza analítica ofrece lecturas de alta sensibilidad (hasta 0.1 mg o 0.0001 g) con cabina de vidrio para evitar corrientes de aire."
  },
  {
    category: "Técnica de Pipeteo",
    question: "¿Por qué está terminantemente prohibido pipetear reactivos líquidos aspirando con la boca?",
    options: [
      "Porque se puede dañar la punta de la pipeta con la saliva",
      "Por el grave riesgo de intoxicación, quemadura química o aspiración de vapores tóxicos",
      "Porque se altera el volumen de aforo",
      "Porque las pipetas son de uso exclusivo mecánico"
    ],
    correct: 1,
    explanation: "El pipeteo con la boca es una práctica de altísimo riesgo que ha causado accidentes graves. Siempre deben emplearse propipetas, perillas o micropipetas."
  },
  {
    category: "Etiquetado de Reactivos",
    question: "¿Cuáles son los 4 datos mínimos reglamentarios que debe tener la etiqueta de una solución recién preparada?",
    options: [
      "Precio, marca del frasco, país de origen y peso",
      "Nombre del reactivo/solución, concentración exacta, fecha de preparación y nombre del responsable",
      "Únicamente el nombre de la sustancia",
      "Color de la solución, temperatura del día y firma del director"
    ],
    correct: 1,
    explanation: "Una solución sin rotular es un peligro químico latente. Nombre, concentración, fecha y laboratorista son obligatorios por normas de calidad."
  },
  {
    category: "Tipos de Soluciones",
    question: "¿Cómo se define una solución 'sobresaturada'?",
    options: [
      "Una solución que contiene muy poco soluto y color tenue",
      "Una solución inestable que contiene más soluto disuelto del que normalmente admitiría en equilibrio a esa temperatura",
      "Una solución que no tiene disolvente",
      "Cualquier mezcla de sal con azúcar"
    ],
    correct: 1,
    explanation: "Una solución sobresaturada se obtiene forzando la disolución (por ejemplo, calentando y enfriando con extremo cuidado); es muy inestable y cristaliza al mínimo estímulo."
  }
];

const sequenceStepsData = [
  { stepId: 1, text: "Calcular y planificar", desc: "Determinar masa o volumen exacto según la concentración deseada", icon: "📐" },
  { stepId: 2, text: "Medir o pesar el soluto", desc: "Pesar con exactitud en balanza analítica tarada usando vidrio de reloj", icon: "⚖️" },
  { stepId: 3, text: "Disolver previamente", desc: "Disolver el soluto con una porción de agua en vaso de precipitados", icon: "🧪" },
  { stepId: 4, text: "Trasvasar cuantitativamente", desc: "Verter con embudo al matraz aforado y enjuagar paredes del vaso", icon: "⚗️" },
  { stepId: 5, text: "Aforar hasta el menisco", desc: "Completar gota a gota con pipeta hasta que la base del menisco toque la marca", icon: "💧" },
  { stepId: 6, text: "Homogeneizar y etiquetar", desc: "Invertir suavemente varias veces y colocar etiqueta reglamentaria", icon: "🏷️" }
];

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Menú Móvil
  // ==========================================
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  // ==========================================
  // 2. Visualizador Interactivo de Saturación
  // ==========================================
  const satTabs = document.querySelectorAll('.sat-tab');
  const beakerLiquid = document.getElementById('beakerLiquid');
  const beakerParticles = document.getElementById('beakerParticles');
  const beakerPrecipitate = document.getElementById('beakerPrecipitate');
  const satTitle = document.getElementById('satTitle');
  const satDesc = document.getElementById('satDesc');
  const satBadge = document.getElementById('satBadge');

  const saturationData = {
    diluida: {
      title: 'Solución Diluida',
      desc: 'Contiene una muy pequeña proporción de soluto con respecto a la cantidad de disolvente. El color es tenue y todo el soluto está completamente disuelto.',
      badge: 'Soluto muy bajo • Sin precipitado',
      liquidColor: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%)',
      particleCount: 4,
      precipitateHeight: '0px'
    },
    concentrada: {
      title: 'Solución Concentrada',
      desc: 'Contiene una cantidad considerable de soluto disuelto en el solvente, pero sin llegar a su límite máximo de solubilidad a esa temperatura.',
      badge: 'Soluto alto • Sin precipitado',
      liquidColor: 'linear-gradient(180deg, #7dd3fc 0%, #38bdf8 100%)',
      particleCount: 16,
      precipitateHeight: '0px'
    },
    saturada: {
      title: 'Solución Saturada',
      desc: 'Ha alcanzado el límite máximo de soluto que el disolvente puede admitir a una temperatura dada. Si se agrega más soluto, no se disolverá.',
      badge: 'Capacidad máxima al 100% • Equilibrio perfecto',
      liquidColor: 'linear-gradient(180deg, #38bdf8 0%, #0284c7 100%)',
      particleCount: 28,
      precipitateHeight: '4px'
    },
    sobresaturada: {
      title: 'Solución Sobresaturada',
      desc: 'Contiene más soluto del que normalmente el disolvente puede disolver en equilibrio (por lo general logrado calentando y luego enfriando). Es inestable y el exceso precipita al fondo.',
      badge: 'Inestable • Precipitado visible al fondo',
      liquidColor: 'linear-gradient(180deg, #0284c7 0%, #0369a1 100%)',
      particleCount: 38,
      precipitateHeight: '24px'
    }
  };

  function updateSaturation(type) {
    const data = saturationData[type];
    if (!data) return;

    satTitle.textContent = data.title;
    satDesc.textContent = data.desc;
    satBadge.textContent = data.badge;

    beakerLiquid.style.background = data.liquidColor;
    beakerPrecipitate.style.height = data.precipitateHeight;

    // Generar partículas visuales
    beakerParticles.innerHTML = '';
    for (let i = 0; i < data.particleCount; i++) {
      const dot = document.createElement('div');
      dot.style.position = 'absolute';
      dot.style.width = '5px';
      dot.style.height = '5px';
      dot.style.borderRadius = '50%';
      dot.style.background = 'rgba(255, 255, 255, 0.7)';
      dot.style.top = Math.random() * 80 + 10 + '%';
      dot.style.left = Math.random() * 80 + 10 + '%';
      dot.style.boxShadow = '0 0 2px rgba(0,0,0,0.2)';
      beakerParticles.appendChild(dot);
    }
  }

  satTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      satTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const type = tab.getAttribute('data-type');
      updateSaturation(type);
    });
  });

  // Inicializar estado diluida
  updateSaturation('diluida');


  // ==========================================
  // 3. Simulador de Etiqueta de Reactivo
  // ==========================================
  const lblSubstance = document.getElementById('lblSubstance');
  const lblConc = document.getElementById('lblConc');
  const lblVol = document.getElementById('lblVol');
  const lblDate = document.getElementById('lblDate');
  const lblUser = document.getElementById('lblUser');

  const previewSubstance = document.getElementById('previewSubstance');
  const previewConc = document.getElementById('previewConc');
  const previewVol = document.getElementById('previewVol');
  const previewDate = document.getElementById('previewDate');
  const previewUser = document.getElementById('previewUser');

  // Asignar fecha actual como default
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  if (lblDate) {
    lblDate.value = `${yyyy}-${mm}-${dd}`;
    if (previewDate) previewDate.textContent = `${dd}/${mm}/${yyyy}`;
  }

  function syncLabel() {
    if (previewSubstance) previewSubstance.textContent = lblSubstance.value.trim() || 'Nombre de reactivo';
    if (previewConc) previewConc.textContent = lblConc.value.trim() || '--';
    if (previewVol) previewVol.textContent = lblVol.value.trim() || '--';
    if (previewUser) previewUser.textContent = lblUser.value.trim() || '--';

    if (lblDate && lblDate.value) {
      const parts = lblDate.value.split('-');
      if (parts.length === 3) {
        previewDate.textContent = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    }
  }

  [lblSubstance, lblConc, lblVol, lblDate, lblUser].forEach(input => {
    if (input) {
      input.addEventListener('input', syncLabel);
    }
  });


  // ==========================================
  // 4. Pestañas de Calculadoras
  // ==========================================
  const cTabs = document.querySelectorAll('.c-tab');
  const calcPanels = document.querySelectorAll('.calc-panel');

  cTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      cTabs.forEach(t => t.classList.remove('active'));
      calcPanels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const calcId = `calc-${tab.getAttribute('data-calc')}`;
      const targetPanel = document.getElementById(calcId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });


  // ==========================================
  // 5. Acordeón de Ejercicios
  // ==========================================
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach((header, index) => {
    const item = header.parentElement;
    if (index === 0) {
      item.classList.add('open');
    }
    header.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });


  // ==========================================
  // 6. Escuchar Inputs para Cálculo en Tiempo Real
  // ==========================================
  // Calculadora 1
  ['inputPct', 'inputVolPct'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcularPorcentual);
  });

  // Calculadora 2
  const molModeSelect = document.getElementById('molMode');
  if (molModeSelect) {
    molModeSelect.addEventListener('change', toggleMolMode);
  }

  ['inputM', 'inputGrams', 'inputVolMol', 'unitVolMol', 'inputPM'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', calcularMolaridad);
      el.addEventListener('change', calcularMolaridad);
    }
  });

  // Calculadora 3
  ['inputC1', 'inputC2', 'inputV2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcularDilucion);
  });

  // Calculadora 4
  ['inputPPM', 'inputVolPPM'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calcularPPM);
  });

  // Ejecutar cálculos iniciales para que el panel se cargue completo y estilizado
  calcularPorcentual();
  calcularMolaridad();
  calcularDilucion();
  calcularPPM();

  // Inicializar Minijuegos
  initGameModes();
  initTrivia();
  initSecuencia();

});


// ==========================================
// 7. Funciones de Cálculo Detalladas
// ==========================================

/**
 * Calculadora 1: % m/v
 * Fórmula: g = (% m/v * V) / 100
 */
function calcularPorcentual() {
  const pct = parseFloat(document.getElementById('inputPct').value);
  const vol = parseFloat(document.getElementById('inputVolPct').value);
  const container = document.getElementById('resPorcentual');

  if (!container) return;

  if (isNaN(pct) || isNaN(vol) || vol <= 0 || pct <= 0) {
    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">⚠️</span>
          <div>
            <h4>Datos Incompletos</h4>
            <small>Ingresa valores válidos mayores a 0</small>
          </div>
        </div>
      </div>
      <p style="color:#b91c1c; font-size:0.9rem; margin-top:0.5rem;">Por favor especifica tanto el porcentaje deseado como el volumen final en mililitros (mL).</p>
    `;
    return;
  }

  const gramos = (pct * vol) / 100;
  const numerador = (pct * vol).toLocaleString('es-MX', { maximumFractionDigits: 2 });
  const aguaAprox = (vol * 0.5).toFixed(0);

  container.innerHTML = `
    <div class="calc-res-header">
      <div class="calc-res-title">
        <span class="calc-res-icon">🧪</span>
        <div>
          <h4>Procedimiento y Resultado</h4>
          <small>Desglose paso a paso para el laboratorio</small>
        </div>
      </div>
      <span class="status-pill ready">Listo para preparar</span>
    </div>

    <div class="calc-steps-list">
      <!-- Paso 1 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 1</span>
          <span class="step-title">Fórmula Química Aplicada</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">g de soluto</span>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num">% m/v × Volumen (mL)</div>
            <div class="math-den">100</div>
          </div>
        </div>
      </div>

      <!-- Paso 2 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 2</span>
          <span class="step-title">Sustitución de Valores y Operación</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">g de soluto</span>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num"><span class="val-pill">${pct} %</span> × <span class="val-pill">${vol} mL</span></div>
            <div class="math-den">100</div>
          </div>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num">${numerador}</div>
            <div class="math-den">100</div>
          </div>
          <span class="math-equals">=</span>
          <span class="val-pill alt">${gramos.toFixed(2)} g</span>
        </div>
      </div>
    </div>

    <!-- Resultado Final y Acción en Laboratorio -->
    <div class="lab-action-box">
      <div class="lab-action-tag">
        <span>⚖️ ACCIÓN EN EL LABORATORIO</span>
      </div>
      <div class="lab-main-result">
        <span class="result-number">${gramos.toFixed(2)} g</span>
        <span class="result-unit">de soluto sólido</span>
      </div>
      <div class="lab-instructions">
        <p><strong>1. Pesar:</strong> Pesar exactamente <strong>${gramos.toFixed(2)} g</strong> de reactivo en balanza analítica usando un vidrio de reloj limpio y seco.</p>
        <p><strong>2. Disolver:</strong> Transferir a un vaso de precipitados y disolver con ~${aguaAprox} mL de agua destilada agitando con varilla de vidrio.</p>
        <p><strong>3. Aforar:</strong> Trasvasar con embudo a un matraz volumétrico de <strong>${vol} mL</strong> y completar con agua destilada hasta la línea de aforo.</p>
      </div>
      <div class="lab-tip-footer">
        💡 <em>Etiqueta reglamentaria recomendada: Solución al ${pct}% m/v • Vol: ${vol} mL</em>
      </div>
    </div>
  `;
}

/**
 * Alternar modo en Molaridad
 */
function toggleMolMode() {
  const mode = document.getElementById('molMode').value;
  const groupTarget = document.getElementById('groupMolTarget');
  const groupGrams = document.getElementById('groupGrams');

  if (mode === 'masa') {
    groupTarget.style.display = 'flex';
    groupGrams.style.display = 'none';
  } else {
    groupTarget.style.display = 'none';
    groupGrams.style.display = 'flex';
  }
  calcularMolaridad();
}

/**
 * Calculadora 2: Molaridad
 */
function calcularMolaridad() {
  const mode = document.getElementById('molMode').value;
  const volRaw = parseFloat(document.getElementById('inputVolMol').value);
  const unitVol = document.getElementById('unitVolMol').value;
  const pm = parseFloat(document.getElementById('inputPM').value);
  const container = document.getElementById('resMolaridad');

  if (!container) return;

  if (isNaN(volRaw) || volRaw <= 0 || isNaN(pm) || pm <= 0) {
    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">⚠️</span>
          <div>
            <h4>Datos Incompletos</h4>
            <small>Ingresa volumen y peso molecular válidos</small>
          </div>
        </div>
      </div>
      <p style="color:#b91c1c; font-size:0.9rem; margin-top:0.5rem;">Asegúrate de ingresar valores positivos para el volumen y el peso molecular (PM).</p>
    `;
    return;
  }

  // Convertir volumen a Litros
  const volLitros = unitVol === 'mL' ? volRaw / 1000 : volRaw;
  const volmL = unitVol === 'mL' ? volRaw : volRaw * 1000;

  if (mode === 'masa') {
    const M = parseFloat(document.getElementById('inputM').value);
    if (isNaN(M) || M <= 0) {
      container.innerHTML = `<p style="color:#b91c1c;">Ingresa una molaridad válida mayor a 0.</p>`;
      return;
    }

    const gramos = M * pm * volLitros;

    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">⚗️</span>
          <div>
            <h4>Procedimiento y Resultado</h4>
            <small>Molaridad requerida: ${M} M</small>
          </div>
        </div>
        <span class="status-pill ready">Listo para preparar</span>
      </div>

      <div class="calc-steps-list">
        <!-- Paso 1 -->
        <div class="calc-step-card">
          <div class="calc-step-header">
            <span class="step-badge">Paso 1</span>
            <span class="step-title">Conversión de Volumen y Fórmula</span>
          </div>
          <div class="calc-math-display">
            <span>Volumen en Litros:</span>
            <span class="val-pill">${volmL} mL ÷ 1000 = ${volLitros} L</span>
          </div>
          <div class="calc-math-display" style="margin-top:0.3rem;">
            <span class="math-target">g a pesar</span>
            <span class="math-equals">=</span>
            <span>Molaridad (M) × PM × Volumen (L)</span>
          </div>
        </div>

        <!-- Paso 2 -->
        <div class="calc-step-card">
          <div class="calc-step-header">
            <span class="step-badge">Paso 2</span>
            <span class="step-title">Sustitución Numérica</span>
          </div>
          <div class="calc-math-display">
            <span class="math-target">g</span>
            <span class="math-equals">=</span>
            <span><span class="val-pill">${M} mol/L</span> × <span class="val-pill">${pm} g/mol</span> × <span class="val-pill">${volLitros} L</span></span>
            <span class="math-equals">=</span>
            <span class="val-pill alt">${gramos.toFixed(3)} g</span>
          </div>
        </div>
      </div>

      <!-- Resultado Final -->
      <div class="lab-action-box">
        <div class="lab-action-tag">
          <span>⚖️ ACCIÓN EN EL LABORATORIO</span>
        </div>
        <div class="lab-main-result">
          <span class="result-number">${gramos.toFixed(2)} g</span>
          <span class="result-unit">de reactivo puro (PM: ${pm} g/mol)</span>
        </div>
        <div class="lab-instructions">
          <p><strong>1. Pesar:</strong> Pesar exactamente <strong>${gramos.toFixed(2)} g</strong> (${gramos.toFixed(3)} g analíticos) en balanza analítica.</p>
          <p><strong>2. Disolver:</strong> Disolver previamente en vaso de precipitados con disolvente limpio.</p>
          <p><strong>3. Aforar:</strong> Verter en matraz aforado de <strong>${volmL} mL</strong> y aforar cuidadosamente a 20 °C.</p>
        </div>
        <div class="lab-tip-footer">
          💡 <em>Etiqueta: Solución ${M} M • PM: ${pm} g/mol • Vol: ${volmL} mL</em>
        </div>
      </div>
    `;
  } else {
    // Modo determinar molaridad
    const gramos = parseFloat(document.getElementById('inputGrams').value);
    if (isNaN(gramos) || gramos <= 0) {
      container.innerHTML = `<p style="color:#b91c1c;">Ingresa los gramos disueltos.</p>`;
      return;
    }

    const moles = gramos / pm;
    const M = moles / volLitros;

    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">📊</span>
          <div>
            <h4>Procedimiento y Resultado</h4>
            <small>Cálculo de Molaridad obtenida</small>
          </div>
        </div>
        <span class="status-pill ready">Calculado</span>
      </div>

      <div class="calc-steps-list">
        <!-- Paso 1 -->
        <div class="calc-step-card">
          <div class="calc-step-header">
            <span class="step-badge">Paso 1</span>
            <span class="step-title">Calcular moles de soluto</span>
          </div>
          <div class="calc-math-display">
            <span class="math-target">moles</span>
            <span class="math-equals">=</span>
            <div class="math-fraction">
              <div class="math-num">gramos de soluto</div>
              <div class="math-den">Peso Molecular (PM)</div>
            </div>
            <span class="math-equals">=</span>
            <div class="math-fraction">
              <div class="math-num">${gramos} g</div>
              <div class="math-den">${pm} g/mol</div>
            </div>
            <span class="math-equals">=</span>
            <span class="val-pill">${moles.toFixed(4)} mol</span>
          </div>
        </div>

        <!-- Paso 2 -->
        <div class="calc-step-card">
          <div class="calc-step-header">
            <span class="step-badge">Paso 2</span>
            <span class="step-title">Fórmula de Molaridad</span>
          </div>
          <div class="calc-math-display">
            <span class="math-target">Molaridad (M)</span>
            <span class="math-equals">=</span>
            <div class="math-fraction">
              <div class="math-num">${moles.toFixed(4)} mol</div>
              <div class="math-den">${volLitros} L</div>
            </div>
            <span class="math-equals">=</span>
            <span class="val-pill alt">${M.toFixed(3)} M</span>
          </div>
        </div>
      </div>

      <div class="lab-action-box">
        <div class="lab-action-tag">
          <span>🎯 CONCENTRACIÓN OBTENIDA</span>
        </div>
        <div class="lab-main-result">
          <span class="result-number">${M.toFixed(3)} M</span>
          <span class="result-unit">moles por Litro de solución</span>
        </div>
        <div class="lab-instructions">
          <p>La solución contiene exactamente <strong>${moles.toFixed(4)} moles</strong> disueltos en un volumen total de <strong>${volLitros} L (${volmL} mL)</strong>.</p>
        </div>
      </div>
    `;
  }
}

/**
 * Calculadora 3: Dilución (C1 * V1 = C2 * V2)
 */
function calcularDilucion() {
  const c1 = parseFloat(document.getElementById('inputC1').value);
  const c2 = parseFloat(document.getElementById('inputC2').value);
  const v2 = parseFloat(document.getElementById('inputV2').value);
  const container = document.getElementById('resDilucion');

  if (!container) return;

  if (isNaN(c1) || isNaN(c2) || isNaN(v2) || c1 <= 0 || c2 <= 0 || v2 <= 0) {
    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">⚠️</span>
          <div>
            <h4>Datos Incompletos</h4>
            <small>Ingresa concentraciones y volumen válidos</small>
          </div>
        </div>
      </div>
      <p style="color:#b91c1c; font-size:0.9rem; margin-top:0.5rem;">Por favor completa todos los campos con valores numéricos mayores a cero.</p>
    `;
    return;
  }

  if (c2 >= c1) {
    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">❌</span>
          <div>
            <h4>Error Conceptual en Dilución</h4>
            <small>C₂ debe ser menor que C₁</small>
          </div>
        </div>
      </div>
      <p style="color:#b91c1c; font-size:0.9rem; margin-top:0.5rem;">
        En una dilución, la concentración final deseada (<strong>C₂ = ${c2}</strong>) 
        debe ser <strong>MENOR</strong> que la concentración madre inicial (<strong>C₁ = ${c1}</strong>).
      </p>
    `;
    return;
  }

  const v1 = (c2 * v2) / c1;
  const solvente = v2 - v1;
  const numerador = (c2 * v2).toLocaleString('es-MX', { maximumFractionDigits: 2 });

  container.innerHTML = `
    <div class="calc-res-header">
      <div class="calc-res-title">
        <span class="calc-res-icon">💧</span>
        <div>
          <h4>Procedimiento y Resultado</h4>
          <small>Fórmula: C₁ · V₁ = C₂ · V₂</small>
        </div>
      </div>
      <span class="status-pill ready">Listo para pipetear</span>
    </div>

    <div class="calc-steps-list">
      <!-- Paso 1 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 1</span>
          <span class="step-title">Despeje de la Alícuota Inicial (V₁)</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">V₁</span>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num">C₂ × V₂</div>
            <div class="math-den">C₁</div>
          </div>
        </div>
      </div>

      <!-- Paso 2 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 2</span>
          <span class="step-title">Sustitución y Cálculo de Disolvente</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">V₁</span>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num"><span class="val-pill">${c2}</span> × <span class="val-pill">${v2} mL</span></div>
            <div class="math-den">${c1}</div>
          </div>
          <span class="math-equals">=</span>
          <div class="math-fraction">
            <div class="math-num">${numerador}</div>
            <div class="math-den">${c1}</div>
          </div>
          <span class="math-equals">=</span>
          <span class="val-pill alt">${v1.toFixed(2)} mL</span>
        </div>
        <div class="calc-math-display" style="margin-top:0.4rem; font-size:0.88rem; color:#475569;">
          <span>Disolvente a agregar: <strong>${v2} mL - ${v1.toFixed(2)} mL = ${solvente.toFixed(2)} mL</strong></span>
        </div>
      </div>
    </div>

    <!-- Resultado Final -->
    <div class="lab-action-box">
      <div class="lab-action-tag">
        <span>🧪 PROCEDIMIENTO DE DILUCIÓN</span>
      </div>
      <div class="lab-main-result">
        <span class="result-number">${v1.toFixed(2)} mL</span>
        <span class="result-unit">Alícuota a medir de la solución C₁ (${c1}%)</span>
      </div>
      <div class="lab-instructions">
        <p><strong>1. Pipetear:</strong> Con una pipeta volumétrica y perilla, medir con exactitud <strong>${v1.toFixed(2)} mL</strong> de la solución madre.</p>
        <p><strong>2. Trasvasar:</strong> Vaciar la alícuota en un matraz aforado de <strong>${v2} mL</strong>.</p>
        <p><strong>3. Completar con agua:</strong> Agregar aproximadamente <strong>${solvente.toFixed(2)} mL</strong> de agua destilada hasta alcanzar la marca de aforo.</p>
        <p><strong>4. Homogeneizar:</strong> Invertir el matraz suavemente varias veces para mezclar.</p>
      </div>
    </div>
  `;
}

/**
 * Calculadora 4: PPM (Partes por Millón)
 */
function calcularPPM() {
  const ppm = parseFloat(document.getElementById('inputPPM').value);
  const volL = parseFloat(document.getElementById('inputVolPPM').value);
  const container = document.getElementById('resPPM');

  if (!container) return;

  if (isNaN(ppm) || isNaN(volL) || ppm <= 0 || volL <= 0) {
    container.innerHTML = `
      <div class="calc-res-header">
        <div class="calc-res-title">
          <span class="calc-res-icon">⚠️</span>
          <div>
            <h4>Datos Incompletos</h4>
            <small>Ingresa valores válidos mayores a 0</small>
          </div>
        </div>
      </div>
      <p style="color:#b91c1c; font-size:0.9rem; margin-top:0.5rem;">Ingresa una concentración en ppm y un volumen en Litros mayores a cero.</p>
    `;
    return;
  }

  const mg = ppm * volL;
  const gramos = mg / 1000;

  container.innerHTML = `
    <div class="calc-res-header">
      <div class="calc-res-title">
        <span class="calc-res-icon">🔬</span>
        <div>
          <h4>Procedimiento y Resultado</h4>
          <small>Relación: 1 ppm = 1 mg/L</small>
        </div>
      </div>
      <span class="status-pill ready">Listo para preparar</span>
    </div>

    <div class="calc-steps-list">
      <!-- Paso 1 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 1</span>
          <span class="step-title">Fórmula para Soluciones Acuosas Diluidas</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">mg de soluto</span>
          <span class="math-equals">=</span>
          <span>ppm (mg/L) × Volumen (L)</span>
        </div>
      </div>

      <!-- Paso 2 -->
      <div class="calc-step-card">
        <div class="calc-step-header">
          <span class="step-badge">Paso 2</span>
          <span class="step-title">Sustitución y Conversión a Gramos</span>
        </div>
        <div class="calc-math-display">
          <span class="math-target">mg</span>
          <span class="math-equals">=</span>
          <span><span class="val-pill">${ppm} mg/L</span> × <span class="val-pill">${volL} L</span></span>
          <span class="math-equals">=</span>
          <span class="val-pill alt">${mg.toFixed(2)} mg</span>
        </div>
        <div class="calc-math-display" style="margin-top:0.4rem; font-size:0.88rem; color:#475569;">
          <span>Equivalente en gramos: ${mg.toFixed(2)} mg ÷ 1000 = <strong>${gramos.toFixed(4)} g</strong></span>
        </div>
      </div>
    </div>

    <!-- Resultado Final -->
    <div class="lab-action-box">
      <div class="lab-action-tag">
        <span>⚖️ ACCIÓN EN EL LABORATORIO</span>
      </div>
      <div class="lab-main-result">
        <span class="result-number">${mg.toFixed(2)} mg</span>
        <span class="result-unit">(${gramos.toFixed(4)} g) de analito</span>
      </div>
      <div class="lab-instructions">
        <p><strong>1. Medir o Pesar:</strong> Pesar con precisión en balanza analítica <strong>${gramos.toFixed(4)} g</strong> (${mg.toFixed(2)} mg) del analito.</p>
        <p><strong>2. Disolver y Aforar:</strong> Disolver previamente y aforar en matraz volumétrico con agua desionizada hasta completar <strong>${volL} Litro(s)</strong>.</p>
      </div>
      <div class="lab-tip-footer">
        💡 <em>Solución estándar: ${ppm} ppm (${mg.toFixed(2)} mg/L)</em>
      </div>
    </div>
  `;
}


// ===================================================================
// 8. MINIJUEGO DE APRENDIZAJE: "DESAFÍO SOLUTIPS"
// ===================================================================


function getAudioContext() {
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', delay = 0) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.12, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  } catch (e) {
    // Audio context no soportado o bloqueado
  }
}

function playCorrectSound() {
  playTone(523.25, 0.12, 'sine', 0);     // C5
  playTone(659.25, 0.25, 'sine', 0.1);   // E5
}

function playIncorrectSound() {
  playTone(260, 0.15, 'triangle', 0);
  playTone(200, 0.25, 'triangle', 0.12);
}

function playVictorySound() {
  playTone(523.25, 0.1, 'sine', 0);      // C5
  playTone(659.25, 0.1, 'sine', 0.1);    // E5
  playTone(783.99, 0.15, 'sine', 0.2);   // G5
  playTone(1046.50, 0.35, 'sine', 0.3);  // C6
}

// Selector de Modos de Juego
function initGameModes() {
  const tabTrivia = document.getElementById('tabTrivia');
  const tabSecuencia = document.getElementById('tabSecuencia');
  const gameTrivia = document.getElementById('gameTrivia');
  const gameSecuencia = document.getElementById('gameSecuencia');
  const btnGoToSecuencia = document.getElementById('btnGoToSecuencia');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');

  function switchMode(mode) {
    if (mode === 'trivia') {
      tabTrivia.classList.add('active');
      tabSecuencia.classList.remove('active');
      gameTrivia.style.display = 'block';
      gameSecuencia.style.display = 'none';
    } else {
      tabSecuencia.classList.add('active');
      tabTrivia.classList.remove('active');
      gameSecuencia.style.display = 'block';
      gameTrivia.style.display = 'none';
    }
  }

  if (tabTrivia) tabTrivia.addEventListener('click', () => switchMode('trivia'));
  if (tabSecuencia) tabSecuencia.addEventListener('click', () => switchMode('secuencia'));
  if (btnGoToSecuencia) btnGoToSecuencia.addEventListener('click', () => switchMode('secuencia'));

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    });
  }
}

// -------------------------------------------------------------------
// MODO 1: TRIVIA DE LABORATORIO (BANCO DE PREGUNTAS DINÁMICO)
// -------------------------------------------------------------------


function initTrivia() {
  const btnNext = document.getElementById('btnNextQuestion');
  const btnRestart = document.getElementById('btnRestartTrivia');

  if (btnNext) btnNext.addEventListener('click', nextQuestion);
  if (btnRestart) btnRestart.addEventListener('click', restartTrivia);

  restartTrivia();
}

function restartTrivia() {
  triviaIndex = 0;
  triviaScore = 0;
  triviaStreak = 0;

  // Seleccionar 10 preguntas aleatorias del banco de 25
  activeTriviaQuestions = shuffleArray(triviaQuestionBank).slice(0, 10);

  const questionArea = document.getElementById('triviaQuestionArea');
  const endScreen = document.getElementById('triviaEndScreen');

  if (questionArea) questionArea.style.display = 'block';
  if (endScreen) endScreen.style.display = 'none';

  renderQuestion();
}

function renderQuestion() {
  triviaAnswered = false;
  const q = activeTriviaQuestions[triviaIndex];

  const categoryEl = document.getElementById('triviaCategory');
  const questionEl = document.getElementById('triviaQuestionText');
  const optionsGrid = document.getElementById('triviaOptionsGrid');
  const feedbackBox = document.getElementById('triviaFeedbackBox');
  const progressEl = document.getElementById('triviaProgress');
  const scoreEl = document.getElementById('triviaScore');
  const streakEl = document.getElementById('triviaStreak');
  const progressBar = document.getElementById('triviaProgressBar');

  if (categoryEl) categoryEl.textContent = `Categoría: ${q.category}`;
  if (questionEl) questionEl.textContent = q.question;
  if (progressEl) progressEl.textContent = `${triviaIndex + 1} / ${activeTriviaQuestions.length}`;
  if (scoreEl) scoreEl.textContent = `${triviaScore} pts`;
  if (streakEl) streakEl.textContent = `🔥 x${triviaStreak}`;
  if (progressBar) {
    const pct = ((triviaIndex + 1) / activeTriviaQuestions.length) * 100;
    progressBar.style.width = `${pct}%`;
  }

  if (feedbackBox) feedbackBox.style.display = 'none';

  const btnNext = document.getElementById('btnNextQuestion');
  if (btnNext) {
    btnNext.innerHTML = (triviaIndex === activeTriviaQuestions.length - 1) 
      ? 'Ver Resultados Finales 🏆' 
      : 'Siguiente Pregunta ➔';
  }

  if (optionsGrid) {
    optionsGrid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    // Mapear cada opción con su estado de corrección
    const mapped = q.options.map((optText, idx) => ({
      text: optText,
      isCorrect: idx === q.correct
    }));

    // BARAJAR las respuestas aleatoriamente para que NUNCA aparezcan en la misma posición (A, B, C, D)
    currentRenderedOptions = shuffleArray(mapped);

    currentRenderedOptions.forEach((optObj, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span> <span>${optObj.text}</span>`;
      btn.addEventListener('click', () => handleOptionClick(optObj, btn));
      optionsGrid.appendChild(btn);
    });
  }
}

function handleOptionClick(selectedOptObj, clickedBtn) {
  if (triviaAnswered) return;
  triviaAnswered = true;

  const q = activeTriviaQuestions[triviaIndex];
  const allBtns = document.querySelectorAll('#triviaOptionsGrid .option-btn');
  const feedbackBox = document.getElementById('triviaFeedbackBox');
  const feedbackIcon = document.getElementById('feedbackIcon');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const scoreEl = document.getElementById('triviaScore');
  const streakEl = document.getElementById('triviaStreak');

  allBtns.forEach(btn => btn.disabled = true);

  if (selectedOptObj.isCorrect) {
    // Acierto
    clickedBtn.classList.add('correct');
    triviaStreak++;
    const bonus = triviaStreak > 1 ? (triviaStreak - 1) * 20 : 0;
    const earned = 100 + bonus;
    triviaScore += earned;

    playCorrectSound();

    if (feedbackIcon) feedbackIcon.textContent = '🎉';
    if (feedbackTitle) feedbackTitle.innerHTML = `<span style="color:#059669;">¡Correcto! (+${earned} pts)</span>`;
  } else {
    // Error
    clickedBtn.classList.add('incorrect');
    triviaStreak = 0;

    // Buscar y resaltar la opción que era la correcta entre las barajadas
    currentRenderedOptions.forEach((opt, idx) => {
      if (opt.isCorrect && allBtns[idx]) {
        allBtns[idx].classList.add('correct');
      }
    });

    playIncorrectSound();

    if (feedbackIcon) feedbackIcon.textContent = '💡';
    if (feedbackTitle) feedbackTitle.innerHTML = `<span style="color:#dc2626;">Respuesta incorrecta</span>`;
  }

  if (scoreEl) scoreEl.textContent = `${triviaScore} pts`;
  if (streakEl) streakEl.textContent = `🔥 x${triviaStreak}`;

  if (feedbackText) feedbackText.textContent = q.explanation;
  if (feedbackBox) feedbackBox.style.display = 'block';
}

function nextQuestion() {
  if (!triviaAnswered && triviaIndex < activeTriviaQuestions.length) return;
  triviaIndex++;
  if (triviaIndex < activeTriviaQuestions.length) {
    renderQuestion();
  } else {
    showEndScreen();
  }
}

function showEndScreen() {
  const questionArea = document.getElementById('triviaQuestionArea');
  const endScreen = document.getElementById('triviaEndScreen');
  const finalScoreVal = document.getElementById('finalScoreVal');
  const medalIcon = document.getElementById('medalIcon');
  const medalTitle = document.getElementById('medalTitle');
  const medalDesc = document.getElementById('medalDesc');

  if (questionArea) questionArea.style.display = 'none';
  if (endScreen) endScreen.style.display = 'block';

  if (finalScoreVal) finalScoreVal.textContent = triviaScore;

  playVictorySound();

  if (triviaScore >= 900) {
    if (medalIcon) medalIcon.textContent = '🥇';
    if (medalTitle) medalTitle.textContent = 'Químico Clínico Experto';
    if (medalDesc) medalDesc.textContent = '¡Impresionante! Dominas a la perfección todos los conceptos, fórmulas y normas.';
  } else if (triviaScore >= 650) {
    if (medalIcon) medalIcon.textContent = '🥈';
    if (medalTitle) medalTitle.textContent = 'Laboratorista Destacado';
    if (medalDesc) medalDesc.textContent = '¡Muy buen trabajo! Tienes bases muy sólidas en la preparación de soluciones.';
  } else {
    if (medalIcon) medalIcon.textContent = '🥉';
    if (medalTitle) medalTitle.textContent = 'Técnico en Formación';
    if (medalDesc) medalDesc.textContent = '¡Buen esfuerzo! Repasa las fórmulas y normas de seguridad para alcanzar la excelencia.';
  }
}


// -------------------------------------------------------------------
// MODO 2: SECUENCIA DE PASOS ("EL RETO DEL AFORO")
// -------------------------------------------------------------------

function initSecuencia() {
  const btnReset = document.getElementById('btnResetSecuencia');
  if (btnReset) btnReset.addEventListener('click', resetSecuencia);

  renderSecuencia();
}

function renderSecuencia() {
  userSequence = [];
  const poolContainer = document.getElementById('stepsPool');
  const targetContainer = document.getElementById('targetSlots');
  const feedbackContainer = document.getElementById('secuenciaFeedback');

  if (feedbackContainer) feedbackContainer.style.display = 'none';

  // Barajar tarjetas disponibles de manera aleatoria y uniforme (Fisher-Yates)
  const shuffled = shuffleArray(sequenceStepsData);

  if (poolContainer) {
    poolContainer.innerHTML = '';
    shuffled.forEach(item => {
      const card = document.createElement('div');
      card.className = 'step-card-item';
      card.id = `pool-card-${item.stepId}`;
      card.innerHTML = `
        <span class="card-step-icon">${item.icon}</span>
        <div>
          <div>${item.text}</div>
          <small style="color:#64748b; font-size:0.75rem;">${item.desc}</small>
        </div>
      `;
      card.addEventListener('click', () => handleStepSelect(item, card));
      poolContainer.appendChild(card);
    });
  }

  if (targetContainer) {
    targetContainer.innerHTML = '';
    for (let i = 1; i <= 6; i++) {
      const slot = document.createElement('div');
      slot.className = 'target-slot';
      slot.id = `slot-${i}`;
      slot.innerHTML = `<span class="slot-num">${i}</span> <span>Ranura vacía para el Paso ${i}</span>`;
      targetContainer.appendChild(slot);
    }
  }
}

function handleStepSelect(item, cardElement) {
  if (userSequence.length >= 6) return;
  const expectedStep = userSequence.length + 1;
  const currentSlot = document.getElementById(`slot-${expectedStep}`);
  const feedbackBox = document.getElementById('secuenciaFeedback');
  const alertBox = document.getElementById('secuenciaAlert');

  if (item.stepId === expectedStep) {
    // Paso correcto
    userSequence.push(item);
    cardElement.style.display = 'none';

    if (currentSlot) {
      currentSlot.className = 'target-slot filled';
      currentSlot.innerHTML = `<span class="slot-num">✓</span> <span><strong>Paso ${item.stepId}: ${item.text}</strong> — ${item.desc}</span>`;
    }

    playCorrectSound();

    if (feedbackBox) feedbackBox.style.display = 'none';

    // ¿Completó los 6 pasos?
    if (userSequence.length === 6) {
      playVictorySound();
      if (feedbackBox && alertBox) {
        feedbackBox.style.display = 'block';
        alertBox.className = 'feedback-alert success';
        alertBox.innerHTML = `
          🎉 <strong>¡Excelente técnica de laboratorio!</strong><br>
          Has ordenado el procedimiento con precisión quirúrgica: Cálculo ➔ Pesaje ➔ Disolución previa ➔ Trasvase cuantitativo ➔ Aforo ➔ Homogeneización y Etiquetado.
        `;
      }
    }
  } else {
    // Paso incorrecto
    playIncorrectSound();

    if (currentSlot) {
      currentSlot.classList.add('error-shake');
      setTimeout(() => currentSlot.classList.remove('error-shake'), 500);
    }

    if (feedbackBox && alertBox) {
      feedbackBox.style.display = 'block';
      alertBox.className = 'feedback-alert error';
      alertBox.innerHTML = `
        ⚠️ <strong>¡Secuencia Incorrecta!</strong><br>
        El paso "${item.text}" no corresponde al Paso ${expectedStep}. Recuerda el orden lógico: primero planificas y pesas, luego disuelves antes de trasvasar y jamás aforas sin haber disuelto.
      `;
    }
  }
}

function resetSecuencia() {
  renderSecuencia();
}

