// All user-facing text. English is complete; other languages override what
// they have translated and fall back to English for the rest.

const en = {
  app: {
    name: "Peripheral Lab",
    tagline: "Hardware test bench",
    sections: {
      media: "Audio & video",
      display: "Display",
      keyboard: "Keyboard",
      mouse: "Mouse",
      gamepad: "Gamepad",
      network: "Network",
    },
    feedback: "Send feedback",
    theme: "Theme",
    language: "Language",
    light: "Light",
    dark: "Dark",
    system: "System",
    howTo: "How to test",
  },
  home: {
    title: "Test your hardware in the browser",
    intro:
      "Free, instant checks for your microphone, headphones, webcam, monitor, keyboard, mouse, controller and internet connection. Find dead pixels, double-clicking mice, chattering keys and stick drift. Nothing to install and no account needed.",
    open: "Open test",
    popular: "Popular tests",
    more: "{count} more tests, including double-click, key chatter, DPI, polling rate and stick drift, are in the menu.",
  },
  tests: {
    mic: {
      label: "Microphone",
      heading: "Microphone test",
      does: "Checks that your microphone is detected, picks up sound, and records a clear sample.",
      instructions: "Allow microphone access, choose the input you want to test, speak, then record a short sample and play it back.",
    },
    "decibel-meter": {
      label: "Decibel meter",
      heading: "Decibel meter",
      does: "Measures sound levels around you in real time using your microphone.",
      instructions: "Allow microphone access and hold your device still. Readings are estimates; use the calibration slider to match a known sound level meter.",
    },
    audio: {
      label: "Audio",
      heading: "Audio test",
      does: "Checks headphone and speaker output, left/right channel routing, and stereo balance.",
      instructions: "Choose an output, play each channel and confirm it comes from the correct side, then try the stereo sweep or a music track.",
    },
    "bass-test": {
      label: "Bass test",
      heading: "Bass & subwoofer test",
      does: "Plays low tones from 20 to 200 Hz to check your subwoofer, speakers or headphones.",
      instructions: "Start with the volume low. Pick a preset or drag the frequency slider, or run a sweep and listen for where the bass fades, rattles or drops out.",
    },
    webcam: {
      label: "Webcam",
      heading: "Webcam test",
      does: "Checks that your camera is detected and can stream a live preview.",
      instructions: "Allow camera access, choose the camera you want to test, and confirm the preview is sharp and correctly framed.",
    },
    gamepad: {
      label: "Gamepad",
      heading: "Gamepad tester",
      does: "Checks controller detection, every button, both sticks, and vibration.",
      instructions: "Connect a controller and press any button so the browser detects it, then test every button and stick.",
    },
    keyboard: {
      label: "Keyboard",
      heading: "Keyboard tester",
      does: "Checks that every key registers, including modifiers and key repeat.",
      instructions: "Click the keyboard below, then press keys across your keyboard. Keys you have tested stay highlighted.",
    },
    mouse: {
      label: "Mouse",
      heading: "Mouse tester",
      does: "Checks mouse buttons, pointer movement, scrolling, double-click, and drag.",
      instructions: "Move inside the test area, press each button, scroll the wheel, double-click, and drag.",
    },
    speed: {
      label: "Internet speed",
      heading: "Internet speed test",
      does: "Measures latency plus average download and upload speed.",
      instructions: "Pause large downloads or streams, start the test, and wait about 15 seconds for all three results.",
    },
    "dead-pixel-test": {
      label: "Dead pixels",
      heading: "Dead pixel test",
      does: "Fills your screen with solid colors so dead, stuck or hot pixels stand out.",
      instructions: "Wipe your screen, start the test, and look closely at each color. Click or press the arrow keys to change color, and Esc to exit.",
    },
    "refresh-rate-test": {
      label: "Refresh rate",
      heading: "Refresh rate test",
      does: "Measures your display's real refresh rate in Hz.",
      instructions: "Keep this tab in front and wait a few seconds for the reading to settle. On a laptop, plug in power so battery saver does not limit the screen.",
    },
    "monitor-ghosting-test": {
      label: "Ghosting",
      heading: "Monitor ghosting test",
      does: "Moves shapes across the screen so you can spot ghosting, trails and motion blur.",
      instructions: "Watch the moving shapes and look for faint trails, smearing or bright halos behind them. Try each speed and background.",
    },
    "keyboard-chatter-test": {
      label: "Key chatter",
      heading: "Keyboard chatter test",
      does: "Finds keys that type twice from a single press.",
      instructions: "Click the test area, then press each key once at a normal pace. Presses that come back faster than a finger can move are flagged.",
    },
    "keyboard-ghosting-test": {
      label: "Ghosting & rollover",
      heading: "Keyboard ghosting & rollover test",
      does: "Shows how many keys your keyboard can register at the same time.",
      instructions: "Click the test area, then press and hold several keys together, such as W, A, S, D, Shift and Space. Keys that do not light up are being blocked.",
    },
    "mouse-double-click-test": {
      label: "Double-click",
      heading: "Mouse double-click test",
      does: "Finds mouse buttons that register one press as two clicks.",
      instructions: "Click each button inside the test area at a normal pace for about 30 seconds. A press that arrives within the threshold of the previous one is flagged.",
    },
    "mouse-scroll-test": {
      label: "Scroll wheel",
      heading: "Mouse scroll wheel test",
      does: "Finds scroll wheels that skip or jump in the wrong direction.",
      instructions: "Scroll steadily in one direction inside the test area, then the other. Steps that briefly jump the opposite way are flagged as skips.",
    },
    "mouse-drift-test": {
      label: "Sensor drift",
      heading: "Mouse sensor drift test",
      does: "Checks whether your mouse reports movement while it sits still.",
      instructions: "Start the check, take your hand off the mouse, and leave it untouched on its usual surface until the timer ends.",
    },
    "mouse-dpi-test": {
      label: "DPI",
      heading: "Mouse DPI test",
      does: "Measures your mouse's real DPI by moving it a known distance.",
      instructions: "Pick a distance and lay a ruler beside your mouse. Select Start, move the mouse exactly that distance in a straight line to the right, then click to stop.",
    },
    "mouse-polling-rate-test": {
      label: "Polling rate",
      heading: "Mouse polling rate test",
      does: "Measures how many times per second your mouse reports its position.",
      instructions: "Move the mouse quickly in circles inside the test area for a few seconds. The peak reading is closest to your mouse's real polling rate.",
    },
    "stick-drift-test": {
      label: "Stick drift",
      heading: "Controller stick drift test",
      does: "Checks whether your controller's analog sticks report movement while untouched.",
      instructions: "Connect a controller and press any button. Let go of both sticks, start the check, and keep your hands off the sticks until it ends.",
    },
  },
  status: {
    waiting: "Waiting",
    requesting: "Requesting access",
    denied: "Access blocked",
    unavailable: "Not available",
    ready: "Ready",
    live: "Live",
    paused: "Paused",
    playing: "Playing",
    running: "Running",
    complete: "Complete",
    failed: "Failed",
    detected: "Detected",
    notDetected: "Not detected",
  },
  common: {
    retry: "Try again",
    blockedTitle: "Access is blocked",
    blockedBody:
      "Your browser remembers a block and won't ask again. Click the icon left of the address bar, set Microphone or Camera to Allow, and the test starts on its own. If it doesn't, reload the page.",
    unavailableTitle: "Device not available",
    unavailableBody: "No usable device was found, or another app is using it. Close other apps that might be using it and try again.",
    noDevices: "Allow access to see devices",
    reset: "Reset",
  },
  mic: {
    inputDevice: "Input device",
    inputLevel: "Input level",
    levelHint: "Speak normally. The bar should move with your voice and stay out of the red.",
    record: "Record 7-second sample",
    stopRecording: "Stop recording",
    recording: "Recording… {seconds}s",
    playback: "Playback",
    playbackHint: "Record a sample, then play it back to hear how you sound to others.",
  },
  bass: {
    frequency: "Frequency",
    presets: "Frequency presets",
    play: "Play",
    sweep: "Frequency sweep",
    stopSweep: "Stop sweep",
    sweepSpeed: "Sweep speed",
    sweeping: "Sweeping",
    volume: "Volume",
    bands: {
      subBass: "Sub-bass",
      bass: "Bass",
      lowMid: "Low-mid",
    },
    tips: {
      lowVolume: "Start at a low volume and turn it up slowly.",
      vibration: "Sub-bass can make nearby objects buzz or vibrate.",
      sweep: "Use the sweep to find weak or missing frequencies.",
      laptop: "Laptop and phone speakers can't play sub-bass.",
    },
    subTitle: "Sub-bass needs the right gear",
    subBody: "To hear 20–60 Hz you need headphones or a subwoofer. Laptop speakers can't reproduce these frequencies.",
    guide: {
      title: "Bass & subwoofer test guide",
      whatTitle: "What is a bass test?",
      what: "A bass test plays low-frequency tones (20–200 Hz) to check whether your speakers or headphones can reproduce deep bass. It helps you confirm a subwoofer works, find frequencies that drop out, and spot rattles or room resonance.",
      rangesTitle: "Frequency ranges",
      ranges: {
        subBass: "The deepest notes, felt more than heard. Needs a subwoofer or good headphones.",
        bass: "Punchy bass from kick drums and bass guitars. Most speakers can play it.",
        lowMid: "The warmth and body of sound. Every speaker should play this clearly.",
      },
      howTitle: "How to use",
      steps: {
        volume: "Set the volume to 50% or lower to protect your speakers and ears.",
        presets: "Click a preset to play a specific frequency.",
        slider: "Drag the frequency slider for fine control.",
        sweep: "Run a frequency sweep to scan the whole bass range.",
      },
      troubleTitle: "Troubleshooting",
      trouble: {
        noSound: "No sound below 80 Hz? Your speakers probably can't play that low.",
        cutsOut: "Sound cuts out at certain frequencies? Check cables and connections.",
        rattle: "Rattling or buzzing? A nearby object may be vibrating.",
        uneven: "Some tones much louder than others? Room acoustics may be the cause.",
      },
      safetyTitle: "Protect your hearing and speakers",
      safety: "Loud bass can damage speakers and hearing. Start quiet, turn it up gradually, and take breaks during long sessions.",
    },
  },
  decibel: {
    unit: "Unit",
    pause: "Pause",
    resume: "Resume",
    fullscreen: "Full screen",
    estimated: "(est.)",
    level: "Sound level",
    history: "Sound level over the last 15 seconds",
    peak: "Peak",
    average: "Average",
    minimum: "Minimum",
    reference: "Sound level reference",
    refs: {
      pain: "Pain threshold",
      concert: "Rock concert",
      traffic: "Heavy traffic",
      conversation: "Normal conversation",
      quietRoom: "Quiet room",
      whisper: "Whisper",
    },
    levels: {
      veryQuiet: "Very quiet",
      quiet: "Quiet",
      moderate: "Moderate",
      loud: "Loud",
      veryLoud: "Very loud",
      dangerous: "Harmful over time",
    },
    tips: "Tips",
    tipList: {
      position: "Keep the microphone in the same place between readings so they compare fairly.",
      closeApps: "Close other apps and calls that are using the microphone.",
      relative: "Browser microphones are not calibrated, so treat SPL values as estimates.",
    },
    calibration: "Calibration",
    calibrationHint: "Offset: {value} dB. Adjust until a known sound reads correctly.",
  },
  audio: {
    outputDevice: "Output device",
    outputHint: "Some browsers only list outputs after camera or microphone access is allowed.",
    emptyOutput: "Default output",
    mode: "Test type",
    leftRight: "L / R",
    stereo: "Stereo",
    music: "Music",
    playLeft: "Play left",
    playRight: "Play right",
    stop: "Stop",
    playBoth: "Left, then right",
    headphones: "Headphones with left and right ear cups",
    speakers: "Left and right speakers",
    channelHint: "Each tone should come only from the side that lights up.",
    stereoHint: "The tone should move smoothly back and forth between left and right.",
    playStereo: "Play stereo sweep",
    track: "Test track",
    unavailableTrack: "Audio file not added yet",
    playMusic: "Play",
    pauseMusic: "Pause",
    position: "Playback position",
    tracks: {},
  },
  webcam: {
    camera: "Camera",
    restart: "Restart preview",
    resolution: "Resolution",
    frameRate: "Frame rate",
    noPreview: "No camera preview",
    noPreviewBody: "Allow camera access to see a live preview here.",
  },
  gamepad: {
    emptyTitle: "No controller detected",
    emptyBody: "Connect a controller, then press any button. Browsers only reveal a gamepad after it sends input.",
    buttons: "Buttons",
    axes: "Axes",
    vibration: "Vibration",
    supported: "Supported",
    notSupported: "Not supported",
    leftStick: "Left stick",
    rightStick: "Right stick",
    rumbleOnce: "Vibrate 1 second",
    rumbleOn: "Vibrate continuously",
    rumbleOff: "Stop vibration",
    rawButtons: "Button values",
    diagram: "Controller diagram",
  },
  keyboard: {
    focusPrompt: "Click here, then start typing",
    lastKey: "Last key",
    code: "Key code",
    modifiers: "Modifiers",
    tested: "Keys tested",
    history: "Recent keys",
    noHistory: "No keys pressed yet",
    repeat: "repeating",
  },
  mouse: {
    pad: "Mouse test area",
    buttons: "Buttons pressed",
    tested: "Buttons tested",
    wheel: "Wheel",
    position: "Position",
    doubleClicks: "Double-clicks",
    noScroll: "No scroll yet",
    wheelUp: "Scrolled up",
    wheelDown: "Scrolled down",
    names: ["Left", "Middle", "Right", "Back", "Forward"],
    diagram: "Mouse diagram",
  },
  speed: {
    download: "Download",
    upload: "Upload",
    latency: "Latency",
    start: "Start test",
    again: "Run again",
    progress: "Test progress",
    preparing: "Measuring latency",
    downloading: "Measuring download",
    uploading: "Measuring upload",
    done: "Done · {samples} samples",
    failedTitle: "The speed test could not finish",
    failedBody: "The test servers could not be reached. Check your connection and try again.",
    note: "Results are averaged over several samples and vary with Wi-Fi, browser, and other traffic.",
  },
  checks: {
    threshold: "Threshold",
    start: "Start",
    stop: "Stop",
    clickHere: "Click here",
    pressHere: "Click here, then press keys",
    measuring: "Measuring…",
    pass: "Passed",
    issues: "Issues found",
    notSupported: "Your browser does not support this test. Try the latest Chrome or Edge.",
  },
  doubleClick: {
    clicks: "{button} clicks",
    faults: "Faults",
    faultTitle: "Double-click faults found: {count}",
    faultBody: "A button registered two clicks within {ms} ms. If this keeps happening at a normal clicking pace, the switch is wearing out.",
    passTitle: "No double-click faults after {count} clicks",
    passBody: "Keep clicking for a while longer to be sure; faults on a worn switch can be intermittent.",
    recent: "Time between clicks",
    perButton: "Clicks: {clicks} · Faults: {faults}",
  },
  scroll: {
    pad: "Scroll here",
    up: "Up steps",
    down: "Down steps",
    skips: "Skips",
    skipTitle: "Scroll skips found: {count}",
    skipBody: "The wheel jumped the opposite way while you scrolled. Cleaning the wheel can help; frequent skips usually mean a worn encoder.",
    passTitle: "No skips after {count} wheel steps",
  },
  drift: {
    movement: "Movement reported",
    events: "Sensor reports",
    counts: "{count} counts",
    passTitle: "No drift detected",
    passBody: "The sensor reported no movement while the mouse was still.",
    minorTitle: "Tiny movement detected",
    minorBody: "A few counts usually come from a bump to the desk. Run the check again without touching anything.",
    failTitle: "Drift detected",
    failBody: "The sensor reported movement while the mouse was still. Clean the sensor window, try a plain mouse pad, and move away from glass or glossy surfaces.",
    cancelled: "The check stopped because the pointer was released. Start it again and keep your hands off the mouse.",
  },
  dpi: {
    distance: "Distance",
    counts: "Counts moved",
    result: "Measured DPI",
    average: "Average of last {count}",
    rawInput: "Raw input",
    rawOn: "On (exact sensor counts)",
    rawOff: "Off: turn off pointer acceleration in your OS for an accurate result",
    clickToStop: "Move the mouse now, then click to stop",
  },
  polling: {
    pad: "Move the mouse quickly here",
    current: "Current",
    peak: "Peak",
    likely: "Likely setting",
    limitNote: "Browsers can cap very high rates; if the peak is far below your setting, try Chrome or Edge with no other tabs busy.",
  },
  chatter: {
    presses: "Presses",
    chatters: "Chatter",
    keys: "Keys with chatter",
    none: "No chatter yet",
    faultTitle: "Key chatter found: {count}",
    faultBody: "A key registered a second press within {ms} ms of being released. If it happens on a normal press, the switch may need cleaning or replacing.",
    passTitle: "No chatter after {count} key presses",
  },
  rollover: {
    now: "Keys held now",
    max: "Most at once",
    held: "Held keys",
    none: "Press and hold several keys",
    tip: "Some keyboards block certain combinations, and your operating system may intercept a few keys (like Windows or Fn).",
  },
  stickDrift: {
    deadzone: "Dead zone",
    measure: "Measure drift",
    leftStick: "Left stick",
    rightStick: "Right stick",
    resting: "Resting offset",
    peak: "Peak offset",
    noDrift: "No drift",
    withinDeadzone: "Within dead zone",
    drift: "Drift beyond dead zone",
  },
  deadPixel: {
    start: "Start full-screen test",
    colors: "Colors in the test",
    hint: "Click or press → for the next color · Esc to exit",
    tips: "Dead pixels stay black on every color. Stuck pixels stay one bright color. Hot pixels stay white on black.",
    names: { black: "Black", white: "White", red: "Red", green: "Green", blue: "Blue", gray: "Gray" },
  },
  refresh: {
    rate: "Refresh rate",
    frameTime: "Frame time",
    likely: "Likely display",
    hidden: "This tab is in the background, so the browser is slowing it down. Bring it to the front.",
    note: "Browsers draw once per display refresh, so the frame rate here matches your screen's refresh rate unless the system is limiting it.",
  },
  ghosting: {
    speed: "Speed",
    background: "Background",
    gray: "Gray",
    dark: "Dark",
    light: "Light",
    pause: "Pause",
    play: "Play",
  },
  feedbackDialog: {
    title: "Send feedback",
    subtitle: "Tell us what is not working or what should feel better.",
    label: "Your feedback",
    cancel: "Cancel",
    send: "Send",
    empty: "Write something before sending.",
    sent: "Thanks, your feedback was saved.",
    failed: "Could not save feedback. Make sure the local server is running and try again.",
  },
};

const es = {
  app: { feedback: "Enviar comentarios", light: "Claro", dark: "Oscuro", system: "Sistema" },
  tests: {
    mic: {
      label: "Micrófono",
      does: "Comprueba si el micrófono se detecta, captura sonido y graba una muestra de reproducción.",
      instructions: "Permite el acceso al micrófono, elige la entrada, habla y usa Grabar para confirmar la calidad.",
    },
    audio: {
      label: "Audio",
      does: "Comprueba la salida de audio, canales izquierdo/derecho, estéreo y balance musical.",
      instructions: "Elige la salida, ejecuta la prueba izquierda-derecha y confirma que ambos canales suenan claros.",
    },
    webcam: {
      label: "Cámara",
      does: "Comprueba si la cámara se detecta y puede mostrar una vista previa en vivo.",
      instructions: "Permite el acceso a la cámara, elige el dispositivo y confirma que la imagen se ve bien.",
    },
    gamepad: {
      label: "Mando",
      does: "Comprueba detección del mando, botones y movimiento de ejes analógicos.",
      instructions: "Conecta un mando, pulsa cualquier botón para detectarlo y prueba cada botón y palanca.",
    },
    keyboard: {
      label: "Teclado",
      does: "Comprueba teclas, modificadores, repetición y entrada de texto.",
      instructions: "Haz clic en el probador, pulsa teclas y confirma que cada tecla se ilumina.",
    },
    mouse: {
      label: "Ratón",
      does: "Comprueba botones, movimiento del puntero, rueda, doble clic y arrastre.",
      instructions: "Mueve el mouse dentro del área, haz clic en cada botón, desplaza la rueda y arrastra.",
    },
    speed: {
      label: "Velocidad",
      does: "Mide latencia y velocidad media de descarga y subida.",
      instructions: "Cierra descargas o transmisiones pesadas, inicia la prueba y espera el promedio final.",
    },
  },
  mic: {
    inputDevice: "Dispositivo de entrada",
    inputLevel: "Nivel de entrada",
    levelHint: "Habla en el micrófono seleccionado. El medidor debería moverse con tu voz.",
    stopRecording: "Detener grabación",
    playback: "Reproducción de grabación",
  },
  audio: {
    outputDevice: "Dispositivo de salida",
    outputHint: "Algunos navegadores solo muestran la selección de altavoces después de conceder permiso de cámara o micrófono.",
    leftRight: "Izquierda-derecha",
    stop: "Detener",
    pauseMusic: "Pausar música",
    unavailableTrack: "Sube un archivo para activar",
    tracks: {
      balance: {
        title: "Balance",
        description: "Sirve para juzgar el equilibrio general con una mezcla de sonidos amplia.",
        detail: "El bajo, las voces, las cuerdas y otros instrumentos ayudan a confirmar que nada domina demasiado.",
      },
      "bass-balance": {
        title: "Equilibrio de bajos",
        description: "Comprueba si el subgrave se mantiene profundo sin tapar el resto de la mezcla.",
        detail: "Úsalo para detectar bajos débiles, resonancias o una respuesta grave poco uniforme.",
      },
      "vocal-clarity": {
        title: "Claridad vocal",
        description: "Usa rangos vocales para revisar presencia, calidez e inteligibilidad.",
        detail: "Las voces deberían sonar claras, sin quedar apagadas, nasales o demasiado brillantes.",
      },
      "instrument-separation": {
        title: "Separación instrumental",
        description: "Prueba si las capas de instrumentos se mantienen separadas y fáciles de distinguir.",
        detail: "El objetivo es escuchar cada capa sin que la mezcla se vuelva confusa.",
      },
      soundstage: {
        title: "Escenario sonoro",
        description: "Prueba la anchura, profundidad y sensación de espacio alrededor de los sonidos.",
        detail: "El audio binaural debería sentirse abierto y ubicado alrededor de ti, no pegado al centro.",
      },
    },
  },
  feedbackDialog: {
    title: "Enviar comentarios",
    subtitle: "Cuéntanos qué no funciona o qué debería mejorar.",
    cancel: "Cancelar",
    send: "Enviar",
    sent: "Guardado. Gracias.",
  },
};

const fr = {
  app: { feedback: "Envoyer un avis", light: "Clair", dark: "Sombre", system: "Système" },
  tests: {
    mic: {
      label: "Micro",
      does: "Vérifie si votre micro est détecté, capte le son et enregistre un court échantillon.",
      instructions: "Autorisez le micro, choisissez l'entrée, parlez, puis utilisez Enregistrer pour confirmer la qualité.",
    },
    audio: {
      label: "Audio",
      does: "Vérifie la sortie audio, les canaux gauche/droite, la stéréo et l'équilibre musical.",
      instructions: "Choisissez la sortie, lancez le test gauche-droite, puis confirmez que les deux canaux sont clairs.",
    },
    webcam: {
      label: "Webcam",
      does: "Vérifie si votre caméra est détectée et peut afficher un aperçu en direct.",
      instructions: "Autorisez la caméra, choisissez l'appareil et confirmez que l'image est nette.",
    },
    gamepad: {
      label: "Manette",
      does: "Vérifie la détection de la manette, les boutons et les axes analogiques.",
      instructions: "Branchez une manette, appuyez sur un bouton pour la détecter, puis testez chaque commande.",
    },
    keyboard: {
      label: "Clavier",
      does: "Vérifie les touches, les modificateurs, la répétition et la saisie de texte.",
      instructions: "Cliquez dans le testeur, appuyez sur les touches et vérifiez qu'elles s'allument.",
    },
    mouse: {
      label: "Souris",
      does: "Vérifie les boutons, le mouvement du pointeur, la molette, le double-clic et le glisser.",
      instructions: "Déplacez la souris dans la zone, cliquez chaque bouton, faites défiler la molette et glissez.",
    },
    speed: {
      label: "Débit",
      does: "Mesure la latence et les vitesses moyennes de téléchargement et d'envoi.",
      instructions: "Fermez les téléchargements ou flux lourds, lancez le test et attendez la moyenne finale.",
    },
  },
  feedbackDialog: {
    title: "Envoyer un avis",
    subtitle: "Dites-nous ce qui ne marche pas ou ce qui doit être amélioré.",
    cancel: "Annuler",
    send: "Envoyer",
    sent: "Enregistré. Merci.",
  },
};

const de = {
  app: { feedback: "Feedback senden", light: "Hell", dark: "Dunkel", system: "System" },
  tests: {
    mic: {
      label: "Mikrofon",
      does: "Prüft, ob dein Mikrofon erkannt wird, Ton aufnimmt und eine kurze Probe erstellt.",
      instructions: "Erlaube den Mikrofonzugriff, wähle den Eingang, sprich hinein und prüfe die Aufnahme.",
    },
    audio: {
      label: "Audio",
      does: "Prüft Audioausgabe, Links-Rechts-Kanäle, Stereo und Musikbalance.",
      instructions: "Wähle die Ausgabe, starte den Links-Rechts-Test und prüfe beide Kanäle.",
    },
    webcam: {
      label: "Webcam",
      does: "Prüft, ob deine Kamera erkannt wird und eine Live-Vorschau anzeigen kann.",
      instructions: "Erlaube den Kamerazugriff, wähle die Kamera und prüfe das Bild.",
    },
    gamepad: {
      label: "Gamepad",
      does: "Prüft Controller-Erkennung, Tasten und analoge Achsen.",
      instructions: "Schließe einen Controller an, drücke eine Taste und teste jede Steuerung.",
    },
    keyboard: {
      label: "Tastatur",
      does: "Prüft Tasten, Modifikatoren, Wiederholung und Texteingabe.",
      instructions: "Klicke in den Tester, drücke Tasten und prüfe, ob sie aufleuchten.",
    },
    mouse: {
      label: "Maus",
      does: "Prüft Maustasten, Zeigerbewegung, Rad, Doppelklick und Ziehen.",
      instructions: "Bewege die Maus im Feld, klicke jede Taste, scrolle und ziehe.",
    },
    speed: {
      label: "Tempo",
      does: "Misst Latenz sowie durchschnittliche Download- und Upload-Geschwindigkeit.",
      instructions: "Schließe starke Downloads oder Streams, starte den Test und warte auf den Durchschnitt.",
    },
  },
  feedbackDialog: {
    title: "Feedback senden",
    subtitle: "Sag uns, was nicht funktioniert oder besser sein sollte.",
    cancel: "Abbrechen",
    send: "Senden",
    sent: "Gespeichert. Danke.",
  },
};

const zh = {
  app: { feedback: "发送反馈", light: "浅色", dark: "深色", system: "系统" },
  tests: {
    mic: { label: "麦克风" },
    audio: { label: "音频" },
    webcam: { label: "摄像头" },
    gamepad: { label: "手柄" },
    keyboard: { label: "键盘" },
    mouse: { label: "鼠标" },
    speed: { label: "网速" },
  },
  feedbackDialog: {
    title: "发送反馈",
    subtitle: "告诉我们哪里不好用，或哪里需要改进。",
    cancel: "取消",
    send: "发送反馈",
    sent: "已保存，谢谢。",
  },
};

const ja = {
  app: { feedback: "フィードバック送信", light: "ライト", dark: "ダーク", system: "システム" },
  tests: {
    mic: { label: "マイク" },
    audio: { label: "音声" },
    webcam: { label: "ウェブカメラ" },
    gamepad: { label: "ゲームパッド" },
    keyboard: { label: "キーボード" },
    mouse: { label: "マウス" },
    speed: { label: "速度" },
  },
  feedbackDialog: {
    title: "フィードバック送信",
    subtitle: "不具合や改善点を入力してください。",
    cancel: "キャンセル",
    send: "送信",
    sent: "保存しました。ありがとうございます。",
  },
};

const ru = {
  app: { feedback: "Отправить отзыв", light: "Светлая", dark: "Тёмная", system: "Система" },
  tests: {
    mic: { label: "Микрофон" },
    audio: { label: "Аудио" },
    webcam: { label: "Камера" },
    gamepad: { label: "Геймпад" },
    keyboard: { label: "Клавиатура" },
    mouse: { label: "Мышь" },
    speed: { label: "Скорость" },
  },
  feedbackDialog: {
    title: "Отправить отзыв",
    subtitle: "Расскажите, что не работает или что улучшить.",
    cancel: "Отмена",
    send: "Отправить",
    sent: "Сохранено. Спасибо.",
  },
};

const it = {
  app: { feedback: "Invia feedback", light: "Chiaro", dark: "Scuro", system: "Sistema" },
  tests: {
    mic: { label: "Microfono" },
    audio: { label: "Audio" },
    webcam: { label: "Webcam" },
    gamepad: { label: "Gamepad" },
    keyboard: { label: "Tastiera" },
    mouse: { label: "Mouse" },
    speed: { label: "Velocità" },
  },
  feedbackDialog: {
    title: "Invia feedback",
    subtitle: "Dicci cosa non funziona o cosa migliorare.",
    cancel: "Annulla",
    send: "Invia",
    sent: "Salvato. Grazie.",
  },
};

const DICTIONARIES = { en, es, fr, de, zh, ja, ru, it };

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "fr", label: "Français" },
  { id: "de", label: "Deutsch" },
  { id: "it", label: "Italiano" },
  { id: "ru", label: "Русский" },
  { id: "zh", label: "中文" },
  { id: "ja", label: "日本語" },
];

function lookup(dictionary, path) {
  return path.split(".").reduce((node, key) => (node == null ? undefined : node[key]), dictionary);
}

/**
 * Returns a translator for a language. `t("mic.recording", { seconds: 3 })`
 * reads the language's string, falls back to English, and fills `{name}` slots.
 * @param {string} language
 * @returns {(path: string, vars?: Record<string, string | number>) => any}
 */
export function createTranslator(language) {
  const dictionary = DICTIONARIES[language] || en;
  const translate = (path, vars) => {
    const value = lookup(dictionary, path) ?? lookup(en, path) ?? path;
    if (typeof value !== "string" || !vars) return value;
    return value.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
  };
  /** True when this language itself defines the string (no English fallback). */
  translate.has = (path) => lookup(dictionary, path) !== undefined;
  return translate;
}

/** Page heading for a test: the descriptive heading where translated, otherwise the short label. */
export function testHeading(t, id) {
  return t.has?.(`tests.${id}.heading`) ? t(`tests.${id}.heading`) : t(`tests.${id}.label`);
}
