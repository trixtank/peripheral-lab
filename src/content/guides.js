/**
 * Explanations shown under each test (English). This is page content rather than code, so it
 * stays in one file; it is longer than a code module by nature.
 *
 * Shape: { title, intro?, sections: [{ title, text?, items?, steps?, terms? }], faq?, note? }
 * `terms` entries are { term, body, tone? } where tone colors the dot (info, success, warning, error).
 */
export const GUIDES = {
  mic: {
    title: "Microphone test guide",
    intro: "Use this free mic test to check that your microphone is detected, picks up your voice clearly and isn't too quiet or clipping. It works as a quick mic check before calls, streams and recordings.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Allow microphone access when your browser asks.",
          "Pick the microphone you want to test from the list.",
          "Speak normally and watch the input level move with your voice.",
          "Record a 7-second sample and play it back to hear how you sound.",
        ],
      },
      {
        title: "Reading the level",
        terms: [
          { term: "No movement", body: "The wrong input is selected, the mic is muted, or another app has it.", tone: "error" },
          { term: "Green, moving with your voice", body: "A healthy level.", tone: "success" },
          { term: "Hitting red", body: "Too loud. Your voice will distort; lower the input gain or move back.", tone: "warning" },
        ],
      },
      {
        title: "Troubleshooting",
        items: [
          "Check the mute switch on your headset or mic cable.",
          "On Windows, open Sound settings and make sure the mic isn't disabled and its level isn't at 0.",
          "Close apps that might hold the mic, such as Teams, Zoom or Discord.",
          "Try another USB port, or unplug and reconnect the mic.",
        ],
      },
    ],
    faq: [
      { q: "Is my recording uploaded?", a: "No. The recording stays in your browser and is discarded when you leave the page." },
      { q: "Why can't I see my mic's name?", a: "Browsers only show device names after you allow microphone access." },
    ],
  },

  "decibel-meter": {
    title: "Decibel meter guide",
    intro: "Decibels (dB) measure how loud a sound is. Every 10 dB increase sounds about twice as loud to your ears.",
    sections: [
      {
        title: "SPL vs dBFS",
        terms: [
          { term: "dB SPL", body: "Sound pressure level, the everyday loudness scale. Here it's estimated from your mic's signal." },
          { term: "dBFS", body: "Decibels relative to full scale: the raw digital level, where 0 dBFS is the loudest the mic can record." },
        ],
      },
      {
        title: "How loud is too loud?",
        terms: [
          { term: "Below 50 dB", body: "Quiet room or library.", tone: "info" },
          { term: "50–70 dB", body: "Conversation and normal office noise.", tone: "success" },
          { term: "70–85 dB", body: "Busy street or vacuum cleaner. Fine for short periods.", tone: "warning" },
          { term: "Above 85 dB", body: "Long exposure can damage hearing; above 100 dB, limit it to minutes.", tone: "error" },
        ],
      },
      {
        title: "Getting better readings",
        items: [
          "Keep the device still and the mic pointed at the sound.",
          "Don't cover the microphone opening with your hand or a case.",
          "Use the calibration slider with a known reference, such as a real sound level meter.",
          "Phone and laptop mics limit very loud sounds, so readings above 100 dB may be low.",
        ],
      },
    ],
    faq: [
      { q: "Is this as accurate as a real sound meter?", a: "No. Browser microphones aren't calibrated, so treat results as estimates. Calibrating against a real meter helps a lot." },
      { q: "Why are noise suppression and auto gain turned off?", a: "They change the level to make voices clearer, which would make the meter wrong. The meter needs the raw sound." },
    ],
  },

  audio: {
    title: "Audio test guide",
    intro: "Make sure your speakers or headphones play sound from the correct side and that stereo sounds balanced.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Choose your output device, if your browser lists it.",
          "Play the left channel, then the right. Each tone should come from one side only.",
          "Play the stereo sweep. The tone should glide smoothly between both sides.",
          "Try a music track to judge overall balance.",
        ],
      },
      {
        title: "Common problems",
        items: [
          "Both tones from both sides: your output may be set to mono in system settings.",
          "Left and right swapped: your headphones are on backwards, or the cables are swapped.",
          "One side quieter: check the balance slider in your system's sound settings.",
          "Crackling: try a different cable, port or volume level.",
        ],
      },
      {
        title: "Why it matters",
        text: "Games use stereo to tell you where sounds come from, and music is mixed with instruments placed left and right. Swapped or mono output loses that detail.",
      },
    ],
  },

  webcam: {
    title: "Webcam test guide",
    intro: "Check that your camera is detected, shows a sharp image and delivers the resolution and frame rate you expect.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Allow camera access when your browser asks.",
          "Pick the camera you want to test.",
          "Check the preview for focus, color and framing.",
          "Compare the reported resolution and frame rate with your camera's specs.",
        ],
      },
      {
        title: "Improving the picture",
        items: [
          "Face a window or lamp. Light from behind makes your face dark.",
          "Wipe the lens; smudges make the image soft and hazy.",
          "Low light lowers the frame rate as the camera exposes longer.",
          "USB hubs can limit resolution; plug the camera directly into your computer.",
        ],
      },
      {
        title: "No picture?",
        items: [
          "Check for a privacy shutter or a camera key on your keyboard.",
          "Close apps that may be using the camera, such as Teams or Zoom.",
          "On Windows, check Settings → Privacy & security → Camera.",
        ],
      },
    ],
    faq: [{ q: "Is my video recorded or uploaded?", a: "No. The preview only shows on your screen and nothing is sent anywhere." }],
  },

  "refresh-rate-test": {
    title: "Refresh rate guide",
    intro: "Refresh rate is how many times per second your monitor shows a new image, measured in hertz (Hz). Higher rates make motion look smoother.",
    sections: [
      {
        title: "Browser vs system setting",
        text: "Browsers draw at the refresh rate your operating system uses. If a 144 Hz monitor reads 60 Hz here, check Windows display settings (Advanced display) or macOS Displays and pick the higher rate.",
      },
      {
        title: "Power saving",
        text: "Laptops on battery often limit the browser to 60 Hz or lower to save power. Plug in, and turn off battery saver, for an accurate reading.",
      },
      {
        title: "How it's measured",
        text: "The test times the gap between frames your browser draws (requestAnimationFrame). Frame time is that gap in milliseconds; jitter shows how much it varies. Low jitter and high confidence mean a steady, reliable reading.",
      },
      {
        title: "Still reading low?",
        items: [
          "Use a DisplayPort or HDMI 2.0+ cable; older cables cap the refresh rate.",
          "Connect the monitor to your graphics card, not the motherboard.",
          "Move this window to the high refresh monitor if you have more than one.",
          "Close other heavy tabs and apps that may slow the browser.",
        ],
      },
    ],
    faq: [
      { q: "Why is the number slightly off, like 143 instead of 144?", a: "Monitors often run at a fraction below the round number (143.9 Hz, for example), and timing has small noise. It's normal." },
      { q: "Does variable refresh rate (G-Sync/FreeSync) affect this?", a: "With VRR the rate can follow the content. The browser usually runs at the maximum rate, so you should still see it here." },
    ],
  },

  "monitor-ghosting-test": {
    title: "Understanding motion blur and ghosting",
    intro: "Ghosting is a faint trail behind moving objects. It happens when pixels can't change color fast enough, leaving traces of earlier frames.",
    sections: [
      {
        title: "Pixel response time",
        text: "Response time is how quickly a pixel changes color, usually quoted in milliseconds as gray-to-gray (GtG). Lower is better, but advertised numbers are measured under ideal conditions.",
      },
      {
        title: "Overdrive settings",
        text: "Most gaming monitors have an Overdrive or Response Time setting in their on-screen menu. It pushes pixels to change faster.",
        terms: [
          { term: "Off or low", body: "More ghosting, no overshoot.", tone: "success" },
          { term: "Medium", body: "Usually the best balance.", tone: "warning" },
          { term: "High or extreme", body: "Less ghosting, but bright or dark halos (overshoot).", tone: "error" },
        ],
      },
      {
        title: "Test modes",
        terms: [
          { term: "Chase", body: "A block with three slits moves across the screen. Every slit edge shows trails and halos clearly." },
          { term: "Compare", body: "Three markers at different speeds show where your monitor starts to struggle." },
          { term: "Mouse", body: "The marker follows your mouse, like aiming in a game." },
          { term: "Text", body: "Scrolling text shows whether moving detail stays readable." },
          { term: "Color", body: "Squares change color without moving, isolating color transition speed." },
        ],
      },
      {
        title: "What to look for",
        terms: [
          { term: "Trailing (ghosting)", body: "A shadow behind moving objects, worse at higher speeds.", tone: "warning" },
          { term: "Inverse ghosting (overshoot)", body: "A bright or dark halo around objects, caused by strong overdrive.", tone: "error" },
          { term: "Clean motion", body: "Sharp objects with only slight blur. This is the goal.", tone: "success" },
        ],
      },
      {
        title: "Testing tips",
        items: [
          "Use full screen so nothing else is drawn while you watch.",
          "Try each overdrive setting while the test runs and keep the cleanest one.",
          "Dark backgrounds show ghosting more clearly than light ones.",
          "High refresh monitors (144 Hz+) need fast pixels to look smooth.",
        ],
      },
    ],
    faq: [
      { q: "Why does my 1 ms monitor still show ghosting?", a: "1 ms figures are measured in ideal conditions for the fastest transitions. Real color changes are often slower." },
      { q: "Is some ghosting normal?", a: "Yes. All LCD monitors have some. OLED screens respond almost instantly but have other trade-offs." },
      { q: "Can I fix ghosting?", a: "Adjust the overdrive setting. If ghosting stays at every setting, it's a hardware limit." },
    ],
    note: {
      title: "About this test",
      text: "Animation is synced to your display with requestAnimationFrame. Results can vary with browser, graphics drivers and system load; full screen with other apps closed is most accurate.",
    },
  },

  keyboard: {
    title: "Keyboard test guide",
    intro: "Press each key and watch it light up to find keys that don't register, stick or type the wrong character.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Click the keyboard on screen so it receives your key presses.",
          "Press every key, including Function keys, arrows and the numpad.",
          "Tested keys stay highlighted, so you can see which are left.",
          "Hold a key to check that key repeat works.",
        ],
      },
      {
        title: "Keys that may not show",
        items: [
          "Fn and some media keys are handled by the keyboard itself and never reach the browser.",
          "The Windows key and Print Screen may be captured by your operating system.",
          "Some laptop keys send different codes than a desktop keyboard.",
        ],
      },
      {
        title: "If a key doesn't work",
        items: [
          "Clean under the key with compressed air.",
          "Try another USB port or, for wireless keyboards, fresh batteries.",
          "Check the keyboard layout in your system settings.",
        ],
      },
    ],
  },

  "keyboard-chatter-test": {
    title: "Key chatter guide",
    intro: "Chatter is when one key press registers as two or more. It's common on worn mechanical switches.",
    sections: [
      {
        title: "How it's detected",
        text: "A finger can't press the same key twice within a few dozen milliseconds. Repeats that come back faster than the threshold are flagged as chatter.",
      },
      {
        title: "Choosing a threshold",
        terms: [
          { term: "30–50 ms", body: "Strict. Catches only clear double-presses." },
          { term: "50–80 ms", body: "A good default for most keyboards." },
          { term: "80 ms or more", body: "Sensitive. May flag very fast deliberate typing." },
        ],
      },
      {
        title: "Fixing chatter",
        items: [
          "Blow out dust under the key with compressed air.",
          "Raise the debounce time in your keyboard's software, if it has one.",
          "On hot-swap keyboards, replace the faulty switch.",
          "Contact the maker; chatter is often covered by warranty.",
        ],
      },
    ],
  },

  "keyboard-ghosting-test": {
    title: "Ghosting and rollover guide",
    intro: "Rollover is how many keys a keyboard can register at the same time. Ghosting is when held keys block or invent other key presses.",
    sections: [
      {
        title: "Terms",
        terms: [
          { term: "2KRO / 6KRO", body: "Registers 2 or 6 keys at once. Common on office keyboards." },
          { term: "NKRO", body: "N-key rollover: every key can register at once. Common on gaming keyboards." },
          { term: "Ghosting", body: "A key you didn't press appears, or one you did is missed." },
        ],
      },
      {
        title: "How to test",
        steps: [
          "Click the test area.",
          "Hold several keys together, such as W, A, S, D, Shift and Space.",
          "Count how many stay lit. Keys that don't light up are blocked.",
          "Try the combinations you use most in games.",
        ],
      },
      {
        title: "Good to know",
        items: [
          "Some keyboards only offer NKRO over USB, not Bluetooth, or need it turned on in settings.",
          "Laptop keyboards often block certain combinations even when they look simple.",
        ],
      },
    ],
  },

  mouse: {
    title: "Mouse test guide",
    intro: "Check every mouse button, the scroll wheel and movement in one place.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Move your pointer into the test area.",
          "Press each button: left, right, middle (wheel), back and forward.",
          "Scroll up and down and watch the wheel counter.",
          "Double-click and drag to check those actions too.",
        ],
      },
      {
        title: "Buttons that don't show",
        items: [
          "Extra buttons beyond back and forward are often mapped by the mouse's own software.",
          "Some mouse software remaps back and forward to other actions.",
          "Touchpads may not report a middle click.",
        ],
      },
      {
        title: "More mouse checks",
        text: "For specific problems, use the double-click, scroll wheel, sensor drift, DPI and polling rate tests in the menu.",
      },
    ],
  },

  "mouse-double-click-test": {
    title: "Double-click fault guide",
    intro: "A worn switch can bounce, so one click registers as two. This test flags clicks that arrive impossibly fast.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Click each button at a normal pace for about 15 seconds.",
          "Watch the fault count for each button.",
          "Faults during single clicks point to a failing switch.",
        ],
      },
      {
        title: "Fixing a double-clicking mouse",
        items: [
          "Raise the debounce time in the mouse's software, if it has the option.",
          "Clean around the button with compressed air.",
          "Replace the switch, or claim the warranty; it's a common failure.",
        ],
      },
    ],
    faq: [{ q: "What's a normal double-click speed?", a: "Deliberate double-clicks take about 100–200 ms. Faults usually arrive in under 50 ms." }],
  },

  "mouse-scroll-test": {
    title: "Scroll wheel guide",
    intro: "A worn or dirty scroll wheel encoder can jump in the wrong direction while you scroll.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Scroll steadily in one direction inside the test area.",
          "Then scroll the other way.",
          "Steps that jump the opposite way are flagged as skips.",
        ],
      },
      {
        title: "Fixing a skipping wheel",
        items: [
          "Blow compressed air around the wheel while turning it.",
          "Check the scroll settings in your mouse software.",
          "If skips continue, the wheel encoder is worn and needs replacing.",
        ],
      },
    ],
  },

  "mouse-drift-test": {
    title: "Sensor drift guide",
    intro: "Drift is when the cursor moves even though the mouse is still. It's usually caused by the surface or dirt on the sensor.",
    sections: [
      {
        title: "Common causes",
        items: [
          "Glass, glossy or patterned surfaces confuse optical sensors.",
          "Hair or dust on the sensor lens.",
          "A damaged or worn mouse pad.",
          "Interference for wireless mice; move the receiver closer.",
        ],
      },
      {
        title: "Fixes",
        steps: [
          "Clean the sensor with a dry cotton swab.",
          "Try a plain cloth mouse pad.",
          "Lower the lift-off distance in the mouse's software, if available.",
        ],
      },
    ],
  },

  "mouse-dpi-test": {
    title: "DPI guide",
    intro: "DPI (or CPI) is how many counts a mouse reports per inch of movement. Higher DPI moves the cursor further for the same hand movement.",
    sections: [
      {
        title: "Getting an accurate reading",
        items: [
          "Use a ruler and move exactly the distance you selected.",
          "Move in a straight line, at a steady speed.",
          "Repeat a few times and use the average.",
          "Turn off pointer acceleration (Enhance pointer precision on Windows).",
        ],
      },
      {
        title: "Why it might not match",
        text: "Real DPI is often a few percent off the advertised figure. A large difference may mean acceleration is on or the mouse software is set to another DPI stage.",
      },
      {
        title: "Common DPI choices",
        terms: [
          { term: "400–800", body: "Popular with competitive FPS players for precise aim." },
          { term: "1600–3200", body: "Good for everyday use and high resolution screens." },
        ],
      },
    ],
  },

  "mouse-polling-rate-test": {
    title: "Polling rate guide",
    intro: "Polling rate is how often the mouse reports its position to the computer, in hertz. 1000 Hz means every millisecond.",
    sections: [
      {
        title: "Common rates",
        terms: [
          { term: "125 Hz", body: "Office mice. Every 8 ms." },
          { term: "500–1000 Hz", body: "Most gaming mice. Every 1–2 ms." },
          { term: "2000–8000 Hz", body: "High-end gaming mice. Needs a fast PC." },
        ],
      },
      {
        title: "Getting the peak reading",
        items: [
          "Move the mouse quickly in circles; slow movement sends fewer reports.",
          "Use a wired connection or the 2.4 GHz receiver, not Bluetooth.",
          "Browsers can cap very high rates, so 4000–8000 Hz may read lower here.",
        ],
      },
    ],
  },

  gamepad: {
    title: "Gamepad test guide",
    intro: "Check that your controller is detected and that every button, trigger and stick responds correctly.",
    sections: [
      {
        title: "How to use",
        steps: [
          "Connect your controller by USB or Bluetooth.",
          "Press any button. Browsers only show a gamepad after it sends input.",
          "Press each button and move both sticks fully.",
          "Try vibration, if your controller and browser support it.",
        ],
      },
      {
        title: "Controller not showing?",
        items: [
          "Press a button; plugging in alone isn't enough.",
          "Try Chrome or Edge, which support the most controllers.",
          "Close Steam or other apps that may take over the controller.",
          "Reconnect, or try another cable or port.",
        ],
      },
      {
        title: "Supported controllers",
        text: "Xbox, PlayStation, Switch Pro and most generic USB controllers work. PlayStation controllers are drawn with their own buttons and symbols; every other controller is shown in the Xbox-style layout, and you can switch between the two.",
      },
    ],
  },

  "stick-drift-test": {
    title: "Stick drift guide",
    intro: "Stick drift is when an analog stick reports movement while you aren't touching it, making characters or cameras move by themselves.",
    sections: [
      {
        title: "Reading the result",
        terms: [
          { term: "Inside the dead zone", body: "Normal. Games ignore small movement.", tone: "success" },
          { term: "Near the edge", body: "Early drift. A larger dead zone in game settings can hide it.", tone: "warning" },
          { term: "Outside the dead zone", body: "Drift that games will notice.", tone: "error" },
        ],
      },
      {
        title: "Fixes",
        items: [
          "Rotate the stick fully several times to loosen dust.",
          "Blow compressed air around the base of the stick.",
          "Raise the dead zone in your game's settings.",
          "Contact the maker; drift is a common warranty repair.",
        ],
      },
    ],
  },

  speed: {
    title: "Internet speed guide",
    intro: "Speed tests measure how fast data downloads and uploads, and how long a round trip takes (latency).",
    sections: [
      {
        title: "What the results mean",
        terms: [
          { term: "Download", body: "How fast you receive data: streaming, browsing, downloads." },
          { term: "Upload", body: "How fast you send data: video calls, cloud backups, streaming yourself." },
          { term: "Latency", body: "Delay in milliseconds. Under 50 ms feels responsive for games and calls." },
        ],
      },
      {
        title: "How much do you need?",
        text: "Comfortable speeds for each person or device doing it at the same time. Add them up for your household.",
        terms: [
          { term: "Browsing and email", body: "10 Mbps or more." },
          { term: "HD streaming", body: "10–25 Mbps per stream." },
          { term: "4K streaming", body: "25–50 Mbps per stream." },
          { term: "Video calls", body: "10–20 Mbps download and 5–10 Mbps upload for HD group calls." },
          { term: "Online gaming", body: "25 Mbps or more. Latency under 50 ms matters more than raw speed." },
          { term: "Working from home", body: "100 Mbps download and 20 Mbps upload or more." },
          { term: "A busy household", body: "200–500 Mbps for 3–5 people streaming, gaming and calling at once." },
          { term: "Big downloads", body: "A 100 GB game takes about 2 hours at 100 Mbps and about 15 minutes at 1 Gbps." },
        ],
      },
      {
        title: "For an accurate result",
        items: [
          "Pause downloads, updates and streams first.",
          "Use a cable, or sit close to your Wi-Fi router.",
          "Run the test a few times at different times of day.",
        ],
      },
    ],
    faq: [{ q: "Why is it slower than my plan?", a: "Wi-Fi, other devices on your network and busy times can all lower speeds. A wired test shows what your line can really do." }],
  },
};
