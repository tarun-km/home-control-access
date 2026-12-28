// ALL text people see or hear, in one place. To add a language: add its code to LANGUAGES, then a column to each row.
// {n}, {name}, {total} are filled in by the app. A missing translation falls back to English.
//
// DRAFT: Hindi and Tamil were machine-drafted. They must be checked by native speakers, ideally people who use
// switches or gaze themselves, before anyone relies on them.

export const LANGUAGES = {
  en: { speech: 'en-IN', draft: false },
  hi: { speech: 'hi-IN', draft: true },
  ta: { speech: 'ta-IN', draft: true },
};
const ORDER = ['en', 'hi', 'ta'];

const TABLE = {
  // Name and main screens
  appName: ['Home Control', 'होम कंट्रोल', 'வீட்டுக் கட்டுப்பாடு'],
  home: ['My home', 'मेरा घर', 'என் வீடு'],
  lights: ['Lights', 'लाइट', 'விளக்குகள்'],
  cooling: ['Fan and cooling', 'पंखा और एसी', 'விசிறி, ஏசி'],
  tv: ['TV', 'टीवी', 'டிவி'],
  door: ['Door', 'दरवाज़ा', 'கதவு'],
  routines: ['Routines', 'एक साथ कई काम', 'ஒன்றாகப் பல வேலை'],
  menu: ['Menu', 'मेन्यू', 'மெனு'],
  back: ['Back', 'वापस', 'பின்செல்'],
  more: ['More', 'और देखें', 'மேலும்'],
  pageOf: ['Page {n} of {total}', 'पेज {n}, कुल {total}', 'பக்கம் {n} / {total}'],
  practice: ['Practice home', 'अभ्यास वाला घर', 'பயிற்சி வீடு'],
  connected: ['Connected', 'जुड़ा है', 'இணைந்துள்ளது'],
  notConnected: ['Home not answering', 'घर से जवाब नहीं', 'வீடு பதிலளிக்கவில்லை'],
  notSetUp: ['Not set up', 'अभी जोड़ा नहीं', 'அமைக்கப்படவில்லை'],
  groupEmpty: ['Nothing is set up here yet.', 'यहाँ अभी कुछ नहीं जोड़ा गया है।', 'இங்கே இன்னும் எதுவும் அமைக்கப்படவில்லை.'],

  // States
  on: ['On', 'चालू', 'இயங்குகிறது'],
  off: ['Off', 'बंद', 'அணைந்துள்ளது'],
  allOff: ['All off', 'सब बंद', 'எல்லாம் அணைந்துள்ளன'],
  countOn: ['{n} on', '{n} चालू', '{n} இயங்குகிறது'],
  onPercent: ['On, {n}%', 'चालू, {n}%', 'இயங்குகிறது, {n}%'],
  onDegrees: ['On, {n}°C', 'चालू, {n}°C', 'இயங்குகிறது, {n}°C'],
  locked: ['Locked', 'ताला बंद', 'பூட்டியுள்ளது'],
  unlocked: ['Unlocked', 'ताला खुला', 'பூட்டு திறந்துள்ளது'],
  open: ['Open', 'खुला', 'திறந்துள்ளது'],
  closed: ['Closed', 'बंद', 'மூடியுள்ளது'],
  allLocked: ['All closed', 'सब बंद', 'எல்லாம் மூடியுள்ளன'],
  someOpen: ['Open or unlocked', 'कोई खुला है', 'ஏதோ திறந்துள்ளது'],
  stateMoving: ['Moving', 'चल रहा है', 'நகர்கிறது'],
  stateUnknown: ['Not known', 'पता नहीं', 'தெரியவில்லை'],
  chosen: ['Chosen', 'चुना हुआ', 'தேர்ந்தது'],

  // Actions
  turnOn: ['Turn on', 'चालू करें', 'இயக்கு'],
  turnOff: ['Turn off', 'बंद करें', 'அணை'],
  allLightsOff: ['All lights off', 'सब लाइट बंद', 'எல்லா விளக்கும் அணை'],
  do_faster: ['Faster', 'तेज़', 'வேகமாக'],
  do_slower: ['Slower', 'धीमा', 'மெதுவாக'],
  do_cooler: ['Cooler', 'और ठंडा', 'குளிராக'],
  do_warmer: ['Warmer', 'कम ठंडा', 'வெப்பமாக'],
  do_power: ['TV on or off', 'टीवी चालू या बंद', 'டிவி இயக்கு / அணை'],
  do_volume_up: ['Louder', 'आवाज़ बढ़ाएँ', 'ஒலி கூட்டு'],
  do_volume_down: ['Quieter', 'आवाज़ घटाएँ', 'ஒலி குறை'],
  do_mute: ['Mute', 'आवाज़ बंद', 'ஒலி நிறுத்து'],
  do_channel_up: ['Next channel', 'अगला चैनल', 'அடுத்த சேனல்'],
  do_channel_down: ['Channel before', 'पिछला चैनल', 'முந்தைய சேனல்'],
  do_source: ['TV input', 'टीवी इनपुट', 'டிவி உள்ளீடு'],
  do_ok: ['OK', 'ओके', 'சரி'],
  do_up: ['Up', 'ऊपर', 'மேலே'],
  do_down: ['Down', 'नीचे', 'கீழே'],
  do_left: ['Left', 'बाएँ', 'இடது'],
  do_right: ['Right', 'दाएँ', 'வலது'],
  do_lock: ['Lock', 'ताला लगाएँ', 'பூட்டு'],
  do_unlock: ['Unlock', 'ताला खोलें', 'பூட்டைத் திற'],
  do_open: ['Open', 'खोलें', 'திற'],
  do_close: ['Close', 'बंद करें', 'மூடு'],
  do_run: ['Start', 'शुरू करें', 'தொடங்கு'],

  // Questions
  yes: ['Yes', 'हाँ', 'ஆம்'],
  no: ['No', 'नहीं', 'இல்லை'],
  confirmUnlock: ['Unlock {name}?', '{name} का ताला खोलें?', '{name} பூட்டைத் திறக்கவா?'],
  confirmOpen: ['Open {name}?', '{name} खोलें?', '{name} திறக்கவா?'],
  confirmClose: ['Close {name}? Check that nobody is in the way.', '{name} बंद करें? देख लें कि बीच में कोई न हो।', '{name} மூடவா? வழியில் யாரும் இல்லை எனப் பாருங்கள்.'],
  confirmRoutine: ['Start {name}?', '{name} शुरू करें?', '{name} தொடங்கவா?'],
  confirmForget: ['Forget the phrase for {name}?', '{name} वाला वाक्य हटाएँ?', '{name} சொல்லை நீக்கவா?'],

  // Results
  working: ['{name}: working…', '{name}: हो रहा है…', '{name}: நடக்கிறது…'],
  resultDone: ['{name}: {state}', '{name}: {state}', '{name}: {state}'],
  resultSent: ['Sent: {name}, {action}', 'भेजा: {name}, {action}', 'அனுப்பியது: {name}, {action}'],
  resultUnsure: ['{name} has not changed yet. Please check it.', '{name} अभी नहीं बदला। कृपया देख लें।', '{name} இன்னும் மாறவில்லை. சரிபாருங்கள்.'],
  resultNetwork: ['The home did not answer. {name} may not have changed.', 'घर से जवाब नहीं आया। शायद {name} नहीं बदला।', 'வீடு பதிலளிக்கவில்லை. {name} மாறாமல் இருக்கலாம்.'],
  resultRefused: ['The home could not do that: {name}.', 'घर यह नहीं कर सका: {name}।', 'வீட்டால் அதைச் செய்ய முடியவில்லை: {name}.'],
  resultAuth: ['The access key was refused. Ask your helper to check Connect my home.', 'एक्सेस की नहीं मानी गई। सहायक से "मेरा घर जोड़ें" देखने को कहें।', 'அணுகல் சாவி ஏற்கப்படவில்லை. "என் வீட்டை இணை" பார்க்க உதவியாளரிடம் சொல்லுங்கள்.'],

  // Settings
  settings: ['Settings', 'सेटिंग', 'அமைப்புகள்'],
  howIPress: ['How I press', 'मैं कैसे दबाता/दबाती हूँ', 'நான் அழுத்தும் விதம்'],
  modeTouch: ['Touch or keyboard', 'छूकर या कीबोर्ड से', 'தொடுதல் அல்லது விசைப்பலகை'],
  modeOne: ['One switch', 'एक स्विच', 'ஒரு சுவிட்ச்'],
  modeTwo: ['Two switches', 'दो स्विच', 'இரண்டு சுவிட்ச்'],
  modeDwell: ['Look and stay', 'देखें और रुकें', 'பார்த்து நிறுத்து'],
  hintTouch: ['Touch a button.', 'बटन छुएँ।', 'பொத்தானைத் தொடுங்கள்.'],
  hintOne: ['Press your switch, or touch anywhere, when the right button is marked.', 'सही बटन पर निशान आने पर स्विच दबाएँ या कहीं भी छुएँ।', 'சரியான பொத்தான் குறிக்கப்படும்போது சுவிட்சை அழுத்துங்கள் அல்லது எங்கும் தொடுங்கள்.'],
  hintTwo: ['Tab or arrow moves. Space or Enter presses.', 'टैब या तीर से आगे बढ़ें। स्पेस या एंटर से दबाएँ।', 'டேப் அல்லது அம்பு நகர்த்தும். ஸ்பேஸ் அல்லது என்டர் அழுத்தும்.'],
  hintDwell: ['Rest your pointer on a button to press it.', 'बटन दबाने के लिए पॉइंटर उस पर रोकें।', 'பொத்தானை அழுத்த, சுட்டியை அதன் மேல் நிறுத்துங்கள்.'],
  hintRest: ['Resting. Press your switch to start.', 'रुका हुआ है। शुरू करने के लिए स्विच दबाएँ।', 'ஓய்வில் உள்ளது. தொடங்க சுவிட்சை அழுத்துங்கள்.'],
  stopScan: ['Helper: hold for 3 seconds to use touch', 'सहायक: छूकर चलाने के लिए 3 सेकंड दबाए रखें', 'உதவியாளர்: தொடுதலுக்கு 3 நொடி அழுத்திப் பிடியுங்கள்'],
  timing: ['Timing', 'समय', 'நேரம்'],
  slowerPace: ['More time', 'ज़्यादा समय', 'கூடுதல் நேரம்'],
  fasterPace: ['Less time', 'कम समय', 'குறைந்த நேரம்'],
  ignoreRepeats: ['Ignore repeated presses', 'बार-बार दबने को अनदेखा करें', 'மீண்டும் மீண்டும் அழுத்துவதைத் தவிர்'],
  seconds: ['{n} seconds', '{n} सेकंड', '{n} நொடி'],
  look: ['Look', 'दिखावट', 'தோற்றம்'],
  themeLight: ['Light', 'हल्का', 'வெளிர்'],
  themeDark: ['Dark', 'गहरा', 'இருள்'],
  themeContrast: ['High contrast', 'तेज़ कंट्रास्ट', 'அதிக வேறுபாடு'],
  textSize: ['Text size', 'अक्षर का आकार', 'எழுத்து அளவு'],
  percent: ['{n}%', '{n}%', '{n}%'],
  sound: ['Sound', 'आवाज़', 'ஒலி'],
  speakResults: ['Say what happened', 'क्या हुआ, बोलकर बताएँ', 'நடந்ததைச் சொல்'],
  speakScan: ['Say each button while scanning', 'हर बटन का नाम बोलें', 'ஒவ்வொரு பொத்தானையும் சொல்'],
  language: ['Language', 'भाषा', 'மொழி'],
  draftNote: ['Hindi and Tamil are drafts and may have mistakes.', 'हिंदी और तमिल अनुवाद अभी ड्राफ़्ट हैं। ग़लतियाँ हो सकती हैं।', 'இந்தி, தமிழ் மொழிபெயர்ப்புகள் வரைவு. பிழைகள் இருக்கலாம்.'],

  // Personal voice
  speakToHome: ['Speak to my home', 'घर से बोलें', 'வீட்டிடம் பேசு'],
  myPhrases: ['My phrases', 'मेरे वाक्य', 'என் சொற்கள்'],
  phrasesNote: ['Any sound you can repeat works, in any language.', 'कोई भी आवाज़ जो आप दोहरा सकें, चलेगी। भाषा कोई भी हो।', 'நீங்கள் திரும்பச் சொல்லக்கூடிய எந்த ஒலியும் போதும். எந்த மொழியும் சரி.'],
  phrasesEmpty: ['Teach your home a word or sound first. It learns your voice.', 'पहले घर को एक शब्द या आवाज़ सिखाएँ। यह आपकी आवाज़ सीखता है।', 'முதலில் ஒரு சொல் அல்லது ஒலியைக் கற்பியுங்கள். இது உங்கள் குரலைக் கற்கும்.'],
  teachPhrase: ['Teach a new phrase', 'नया वाक्य सिखाएँ', 'புதிய சொல் கற்பி'],
  choosePhraseTarget: ['What should your phrase do?', 'आपका वाक्य क्या करे?', 'உங்கள் சொல் என்ன செய்ய வேண்டும்?'],
  recordTitle: ['Recording {n} of 3', 'रिकॉर्डिंग {n}, कुल 3', 'பதிவு {n} / 3'],
  recordNote: ['Say it the way you normally would. Take your time. It stops when you go quiet.', 'जैसे आम तौर पर बोलते हैं वैसे बोलें। आराम से। चुप होने पर रुक जाएगा।', 'வழக்கம்போல் சொல்லுங்கள். அவசரம் இல்லை. அமைதியானதும் நிற்கும்.'],
  record: ['Record', 'रिकॉर्ड करें', 'பதிவு செய்'],
  recordAgain: ['Add a recording', 'एक और रिकॉर्डिंग', 'இன்னொரு பதிவு'],
  sayItNow: ['Say it now', 'अब बोलें', 'இப்போது சொல்லுங்கள்'],
  stop: ['Stop', 'रोकें', 'நிறுத்து'],
  heardNothing: ['I did not hear anything. Please try again.', 'कुछ सुनाई नहीं दिया। फिर कोशिश करें।', 'எதுவும் கேட்கவில்லை. மீண்டும் முயலுங்கள்.'],
  recorded: ['Recorded.', 'रिकॉर्ड हो गया।', 'பதிவானது.'],
  phraseReady: ['Your phrase for {name} is ready.', '{name} के लिए आपका वाक्य तैयार है।', '{name} சொல் தயார்.'],
  phraseForgotten: ['Phrase forgotten.', 'वाक्य हटा दिया।', 'சொல் நீக்கப்பட்டது.'],
  forgetPhrase: ['Forget this phrase', 'यह वाक्य हटाएँ', 'இந்தச் சொல்லை நீக்கு'],
  startSpeaking: ['Start speaking', 'बोलना शुरू करें', 'பேசத் தொடங்கு'],
  listening: ['Listening…', 'सुन रहा है…', 'கேட்கிறது…'],
  listenNote: ['Press the button, then say one of your phrases.', 'बटन दबाएँ, फिर अपना वाक्य बोलें।', 'பொத்தானை அழுத்தி, உங்கள் சொல்லைச் சொல்லுங்கள்.'],
  didYouMean: ['Did you mean…?', 'क्या आपका मतलब था…?', 'இதையா சொன்னீர்கள்…?'],
  sayAgain: ['Say it again', 'फिर बोलें', 'மீண்டும் சொல்'],
  noMic: ['The microphone is not available here. It needs a secure (https) address and your permission.', 'यहाँ माइक नहीं चल रहा। इसके लिए सुरक्षित (https) पता और आपकी अनुमति चाहिए।', 'மைக் இங்கே கிடைக்கவில்லை. பாதுகாப்பான (https) முகவரியும் உங்கள் அனுமதியும் தேவை.'],
  notSaved: ['Could not save on this device. Storage may be full.', 'इस डिवाइस पर सेव नहीं हुआ। शायद जगह नहीं है।', 'இந்தச் சாதனத்தில் சேமிக்க முடியவில்லை. இடம் இல்லாமல் இருக்கலாம்.'],

  // Setup, for a helper
  connectHome: ['Connect my home', 'मेरा घर जोड़ें', 'என் வீட்டை இணை'],
  setupIntro: ['For a family member or helper. You need Home Assistant running at home.', 'परिवार या सहायक के लिए। घर में Home Assistant चलना चाहिए।', 'குடும்பத்தினர் அல்லது உதவியாளருக்கு. வீட்டில் Home Assistant இயங்க வேண்டும்.'],
  setupStep1: ['1. Find the home', '1. घर ढूँढें', '1. வீட்டைக் கண்டறிதல்'],
  setupAddress: ['Home Assistant address', 'Home Assistant का पता', 'Home Assistant முகவரி'],
  setupToken: ['Access key (long-lived access token)', 'एक्सेस की (long-lived access token)', 'அணுகல் சாவி (long-lived access token)'],
  setupTokenNote: ['The key is kept on this device only. Anyone who can open this browser can use it. Make a separate Home Assistant user without administrator rights for this app.', 'यह की सिर्फ़ इसी डिवाइस पर रहती है। जो भी यह ब्राउज़र खोल सके, इसे इस्तेमाल कर सकता है। इस ऐप के लिए बिना एडमिन अधिकार वाला अलग Home Assistant यूज़र बनाएँ।', 'சாவி இந்தச் சாதனத்தில் மட்டும் இருக்கும். இந்த உலாவியைத் திறக்கும் எவரும் பயன்படுத்தலாம். இதற்கென நிர்வாக உரிமை இல்லாத தனி Home Assistant பயனரை உருவாக்குங்கள்.'],
  setupFind: ['Find devices', 'डिवाइस ढूँढें', 'சாதனங்களைத் தேடு'],
  setupFinding: ['Looking for devices…', 'डिवाइस ढूँढ रहे हैं…', 'சாதனங்களைத் தேடுகிறது…'],
  setupFound: ['Found {n} devices.', '{n} डिवाइस मिले।', '{n} சாதனங்கள் கிடைத்தன.'],
  setupStep2: ['2. Choose what to show', '2. क्या दिखाना है चुनें', '2. காட்ட வேண்டியவற்றைத் தேர்வுசெய்'],
  setupChooseNote: ['Put anything that opens a door under Door, so that it always asks first.', 'जो भी दरवाज़ा खोलता है उसे "दरवाज़ा" में रखें, ताकि वह हमेशा पहले पूछे।', 'கதவைத் திறக்கும் எதையும் "கதவு" பிரிவில் வையுங்கள். அப்போது எப்போதும் முதலில் கேட்கும்.'],
  setupHide: ['Do not show', 'न दिखाएँ', 'காட்ட வேண்டாம்'],
  setupSave: ['Save and use this home', 'सेव करें और यही घर चलाएँ', 'சேமித்து இந்த வீட்டைப் பயன்படுத்து'],
  setupSaved: ['Your home is connected.', 'आपका घर जुड़ गया।', 'உங்கள் வீடு இணைந்தது.'],
  setupPickOne: ['Choose at least one device to show.', 'कम से कम एक डिवाइस चुनें।', 'ஒரு சாதனமாவது தேர்வுசெய்யுங்கள்.'],
  setupStep3: ['3. Teach the TV remote', '3. टीवी रिमोट सिखाएँ', '3. டிவி ரிமோட்டைக் கற்பி'],
  setupTeachNote: ['Press Learn here, then point the real remote at the infrared blaster and press the same button.', 'यहाँ "सीखें" दबाएँ, फिर असली रिमोट को आईआर ब्लास्टर की ओर करके वही बटन दबाएँ।', 'இங்கே "கற்றுக்கொள்" அழுத்தி, உண்மையான ரிமோட்டை அகச்சிவப்புக் கருவியை நோக்கி வைத்து அதே பொத்தானை அழுத்துங்கள்.'],
  setupLearn: ['Learn: {name}', 'सीखें: {name}', 'கற்றுக்கொள்: {name}'],
  setupLearning: ['Press "{name}" on the real remote now.', 'अब असली रिमोट पर "{name}" दबाएँ।', 'இப்போது உண்மையான ரிமோட்டில் "{name}" அழுத்துங்கள்.'],
  setupLearned: ['{name}: finished. Test it on the TV screen.', '{name}: पूरा हुआ। टीवी स्क्रीन से जाँचें।', '{name}: முடிந்தது. டிவி திரையில் சோதியுங்கள்.'],
  setupPractice: ['Use the practice home', 'अभ्यास वाला घर चलाएँ', 'பயிற்சி வீட்டைப் பயன்படுத்து'],
  setupPracticeNote: ['This disconnects the real home and removes its access key from this device.', 'इससे असली घर हट जाएगा और उसकी एक्सेस की इस डिवाइस से मिट जाएगी।', 'இது உண்மையான வீட்டைத் துண்டித்து, அதன் சாவியை இந்தச் சாதனத்திலிருந்து நீக்கும்.'],
  errAddress: ['That address does not look right. Example: http://192.168.1.10:8123', 'यह पता सही नहीं लगता। उदाहरण: http://192.168.1.10:8123', 'முகவரி சரியாகத் தெரியவில்லை. உதாரணம்: http://192.168.1.10:8123'],
  errNetwork: ['Home Assistant did not answer. Check the address and Wi-Fi. If they are right, allow this page under "CORS allowed origins" in Home Assistant.', 'Home Assistant से जवाब नहीं आया। पता और वाई-फ़ाई जाँचें। वे सही हों तो Home Assistant में "CORS allowed origins" में इस पेज को अनुमति दें।', 'Home Assistant பதிலளிக்கவில்லை. முகவரி, வைஃபை பாருங்கள். சரியாக இருந்தால் Home Assistant-இல் "CORS allowed origins" பகுதியில் இந்தப் பக்கத்தை அனுமதியுங்கள்.'],
  errRefused: ['Home Assistant could not do that. Check that the device is ready.', 'Home Assistant यह नहीं कर सका। देखें कि डिवाइस तैयार है।', 'Home Assistant-ஆல் அதைச் செய்ய முடியவில்லை. சாதனம் தயாரா எனப் பாருங்கள்.'],

  // Practice home devices
  demoLiving: ['Living room', 'बैठक', 'வரவேற்பறை'],
  demoBedroom: ['Bedroom', 'बेडरूम', 'படுக்கையறை'],
  demoLamp: ['Table lamp', 'टेबल लैंप', 'மேசை விளக்கு'],
  demoFan: ['Bedroom fan', 'बेडरूम का पंखा', 'படுக்கையறை விசிறி'],
  demoAc: ['Air conditioner', 'एसी', 'ஏசி'],
  demoTv: ['TV', 'टीवी', 'டிவி'],
  demoDoor: ['Front door', 'सामने का दरवाज़ा', 'முன் கதவு'],
  demoNight: ['Good night', 'शुभ रात्रि', 'இனிய இரவு'],
  demoNightNote: ['Turns off all lights and locks the front door. The fan stays on.', 'सब लाइट बंद और सामने का दरवाज़ा लॉक। पंखा चलता रहेगा।', 'எல்லா விளக்குகளும் அணையும், முன் கதவு பூட்டப்படும். விசிறி ஓடும்.'],
  demoMorning: ['Good morning', 'सुप्रभात', 'காலை வணக்கம்'],
  demoMorningNote: ['Turns on the bedroom and living room lights.', 'बेडरूम और बैठक की लाइट चालू।', 'படுக்கையறை, வரவேற்பறை விளக்குகள் எரியும்.'],
};

export const KEYS = Object.keys(TABLE);
export const hasText = (key, lang) => !!TABLE[key]?.[ORDER.indexOf(lang)];

/** Text for a key in a language, with {placeholders} filled in. */
export function text(lang, key, vars = {}) {
  const row = TABLE[key];
  if (!row) return key;
  return (row[ORDER.indexOf(lang)] || row[0]).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
