// All user-facing text. English is complete; other languages override what
// they have translated and fall back to English for the rest.

const en = {
  app: {
    name: "Peripheral Lab",
    tagline: "Hardware test bench",
    sections: { media: "Audio & video", input: "Input devices", network: "Network" },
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
      "Free, instant checks for your microphone, headphones, webcam, keyboard, mouse, controller and internet connection. Nothing to install and no account needed.",
    open: "Open test",
  },
  tests: {
    mic: {
      label: "Microphone",
      does: "Checks that your microphone is detected, picks up sound, and records a clear sample.",
      instructions: "Allow microphone access, choose the input you want to test, speak, then record a short sample and play it back.",
    },
    audio: {
      label: "Audio",
      does: "Checks headphone and speaker output, left/right channel routing, and stereo balance.",
      instructions: "Choose an output, play each channel and confirm it comes from the correct side, then try the stereo sweep or a music track.",
    },
    webcam: {
      label: "Webcam",
      does: "Checks that your camera is detected and can stream a live preview.",
      instructions: "Allow camera access, choose the camera you want to test, and confirm the preview is sharp and correctly framed.",
    },
    gamepad: {
      label: "Gamepad",
      does: "Checks controller detection, every button, both sticks, and vibration.",
      instructions: "Connect a controller and press any button so the browser detects it, then test every button and stick.",
    },
    keyboard: {
      label: "Keyboard",
      does: "Checks that every key registers, including modifiers and key repeat.",
      instructions: "Click the keyboard below, then press keys across your keyboard. Keys you have tested stay highlighted.",
    },
    mouse: {
      label: "Mouse",
      does: "Checks mouse buttons, pointer movement, scrolling, double-click, and drag.",
      instructions: "Move inside the test area, press each button, scroll the wheel, double-click, and drag.",
    },
    speed: {
      label: "Internet speed",
      does: "Measures latency plus average download and upload speed.",
      instructions: "Pause large downloads or streams, start the test, and wait about 15 seconds for all three results.",
    },
  },
  status: {
    waiting: "Waiting",
    requesting: "Requesting access",
    denied: "Access blocked",
    unavailable: "Not available",
    ready: "Ready",
    live: "Live",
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
    blockedBody: "Allow access in your browser's site settings (the icon left of the address bar), then select Try again.",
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
  return (path, vars) => {
    const value = lookup(dictionary, path) ?? lookup(en, path) ?? path;
    if (typeof value !== "string" || !vars) return value;
    return value.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
  };
}
