import AsyncStorage from '@react-native-async-storage/async-storage';

const TRANSLATION_CACHE_KEY = 'translation_cache';
const MAX_CACHE_SIZE = 500;

const HINGLISH_DICTIONARY: Record<string, string> = {
    "kya": "what",
    "acha": "good",
    "accha": "good",
    "bhai": "bro",
    "bhaiya": "brother",
    "yaar": "friend",
    "kaise": "how",
    "hai": "is",
    "hain": "are",
    "kar": "do",
    "raha": "doing",
    "rahi": "doing",
    "toh": "then",
    "to": "then",
    "bas": "just",
    "theek": "okay",
    "thik": "okay",
    "kal": "tomorrow",
    "aaj": "today",
    "nhi": "no",
    "nahi": "no",
    "na": "no",
    "aur": "and",
    "main": "I",
    "me": "I",
    "hum": "we",
    "aap": "you",
    "tu": "you",
    "tum": "you",
    "ho": "are",
    "tha": "was",
    "thi": "was",
    "the": "were",
    "vibe": "vibe",
    "mast": "awesome",
    "kadak": "intense",
    "gazab": "amazing",
    "gajab": "amazing",
    "op": "overpowered",
    "shandar": "magnificent",
    "dhanyawad": "thank you",
    "shukriya": "thank you",
    "sahi": "right",
    "galat": "wrong",
    "kamal": "wonderful",
    "dhamaal": "blast",
    "bawal": "crazy",
    "mummy": "mom",
    "papa": "dad",
    "beta": "son",
    "beti": "daughter",
    "dost": "friend",
    "pyaar": "love",
    "pyar": "love",
    "ishq": "love",
    "mohabbat": "love",
    "dil": "heart",
    "zindagi": "life",
    "khushi": "happiness",
    "gam": "sadness",
    "dukh": "pain",
    "maza": "fun",
    "mazza": "fun",
    "bol": "say",
    "dekh": "see",
    "sun": "listen",
    "jaa": "go",
    "aa": "come",
    "khao": "eat",
    "piyo": "drink",
    "so": "sleep",
    "uth": "wake",
    "likh": "write",
    "padh": "read",
    "samajh": "understand",
    "lekin": "but",
    "par": "but",
    "kyun": "why",
    "kyu": "why",
    "kab": "when",
    "kahan": "where",
    "kaha": "where",
    "kaun": "who",
    "kon": "who",
    "kuch": "something",
    "sab": "all",
    "thoda": "little",
    "bohot": "very",
    "bahut": "very",
    "zyada": "more",
    "jada": "more",
    "kam": "less",
    "video": "video",
    "photo": "photo",
    "post": "post",
    "reels": "reels",
    "like": "like",
    "comment": "comment",
    "share": "share",
    "follow": "follow",
    "edit": "edit",
    "song": "song",
    "gaana": "song",
    "music": "music",
    "sangeet": "music",
    "dance": "dance",
    "naach": "dance",
};

const TAMIL_DICTIONARY: Record<string, string> = {
    "நன்றி": "thank you",
    "வணக்கம்": "hello",
    "நல்ல": "good",
    "நல்லா": "well",
    "இருக்கு": "is there",
    "இருக்கேன்": "I am",
    "என்ன": "what",
    "எப்படி": "how",
    "ஏன்": "why",
    "எங்கே": "where",
    "யாரு": "who",
    "அருமை": "wonderful",
    "சூப்பர்": "super",
    "மிகவும்": "very",
    "நேசிக்கிறேன்": "I love",
    "காதல்": "love",
    "நண்பன்": "friend",
    "நண்பி": "friend",
    "அக்கா": "sister",
    "அண்ணா": "brother",
    "அம்மா": "mom",
    "அப்பா": "dad",
    "தம்பி": "younger brother",
    "தங்கை": "younger sister",
    "ஆமா": "yes",
    "இல்ல": "no",
    "இல்லை": "no",
    "வா": "come",
    "போ": "go",
    "பாரு": "see",
    "கேளு": "listen",
    "சாப்பிடு": "eat",
    "குடி": "drink",
    "தூங்கு": "sleep",
    "எழு": "wake up",
    "சிரி": "laugh",
    "அழு": "cry",
    "ஓடு": "run",
    "நடை": "walk",
    "பேசு": "talk",
    "படி": "read",
    "எழுது": "write",
    "புரியுது": "understand",
    "புரியல": "don't understand",
    "தெரியும்": "know",
    "தெரியாது": "don't know",
    "வேணும்": "want",
    "வேண்டாம்": "don't want",
    "முடியும்": "can",
    "முடியாது": "cannot",
    "இன்னிக்கு": "today",
    "நாளைக்கு": "tomorrow",
    "நேத்து": "yesterday",
    "இப்போ": "now",
    "அப்புறம்": "later",
    "மாசம்": "month",
    "வருஷம்": "year",
    "நேரம்": "time",
    "காலை": "morning",
    "மாலை": "evening",
    "இரவு": "night",
    "பசிக்குது": "hungry",
    "தாகம்": "thirsty",
    "சந்தோஷம்": "happy",
    "கஷ்டம்": "difficult",
    "ஈஸி": "easy",
    "அழகு": "beautiful",
    "நல்லது": "good thing",
    "கெட்டது": "bad thing",
};

const TELUGU_DICTIONARY: Record<string, string> = {
    "నమస్కారం": "hello",
    "ధన్యవాదాలు": "thank you",
    "బాగుంది": "good",
    "బాగున్నాను": "I am fine",
    "ఏంటి": "what",
    "ఎలా": "how",
    "ఎందుకు": "why",
    "ఎక్కడ": "where",
    "ఎవరు": "who",
    "అవును": "yes",
    "కాదు": "no",
    "లేదు": "no",
    "ప్రేమ": "love",
    "స్నేహం": "friendship",
    "స్నేహితుడు": "friend",
    "అన్నయ్య": "brother",
    "అక్క": "sister",
    "అమ్మ": "mom",
    "నాన్న": "dad",
    "తమ్ముడు": "younger brother",
    "చెల్లి": "younger sister",
    "రా": "come",
    "పో": "go",
    "చూడు": "see",
    "విను": "listen",
    "తిను": "eat",
    "తాగు": "drink",
    "నిద్రపో": "sleep",
    "లే": "wake up",
    "నవ్వు": "laugh",
    "ఏడువు": "cry",
    "పరుగు": "run",
    "నడువు": "walk",
    "మాట్లాడు": "talk",
    "చదువు": "read",
    "రాయి": "write",
    "అర్థమైంది": "understood",
    "తెలుసు": "know",
    "తెలియదు": "don't know",
    "కావాలి": "want",
    "వద్దు": "don't want",
    "చాలా": "very",
    "సూపర్": "super",
    "బెస్ట్": "best",
    "అద్భుతం": "amazing",
    "సంతోషం": "happy",
    "బాధ": "sad",
    "కష్టం": "difficult",
    "ఈజీ": "easy",
    "అందం": "beautiful",
    "ఈరోజు": "today",
    "రేపు": "tomorrow",
    "నిన్న": "yesterday",
    "ఇప్పుడు": "now",
    "తర్వాత": "later",
    "ఉదయం": "morning",
    "సాయంత్రం": "evening",
    "రాత్రి": "night",
    "ఆకలి": "hungry",
    "దాహం": "thirsty",
};

const BENGALI_DICTIONARY: Record<string, string> = {
    "নমস্কার": "hello",
    "ধন্যবাদ": "thank you",
    "ভালো": "good",
    "ভালো আছি": "I am fine",
    "কি": "what",
    "কেমন": "how",
    "কেন": "why",
    "কোথায়": "where",
    "কে": "who",
    "হ্যাঁ": "yes",
    "না": "no",
    "নেই": "no/not there",
    "ভালোবাসা": "love",
    "বন্ধু": "friend",
    "দাদা": "elder brother",
    "দিদি": "elder sister",
    "মা": "mom",
    "বাবা": "dad",
    "ভাই": "brother",
    "বোন": "sister",
    "এসো": "come",
    "যাও": "go",
    "দেখো": "see",
    "শোনো": "listen",
    "খাও": "eat",
    "পান করো": "drink",
    "ঘুমাও": "sleep",
    "ওঠো": "wake up",
    "হাসো": "laugh",
    "কাঁদো": "cry",
    "দৌড়াও": "run",
    "হাঁটো": "walk",
    "বলো": "talk",
    "পড়ো": "read",
    "লেখো": "write",
    "বুঝেছি": "understood",
    "জানি": "know",
    "জানি না": "don't know",
    "চাই": "want",
    "চাই না": "don't want",
    "খুব": "very",
    "সুন্দর": "beautiful",
    "অসাধারণ": "amazing",
    "দারুণ": "great",
    "সুখী": "happy",
    "দুঃখী": "sad",
    "কঠিন": "difficult",
    "সহজ": "easy",
    "আজ": "today",
    "কাল": "tomorrow",
    "গতকাল": "yesterday",
    "এখন": "now",
    "পরে": "later",
    "সকাল": "morning",
    "বিকেল": "afternoon",
    "সন্ধ্যা": "evening",
    "রাত": "night",
    "ক্ষুধা": "hungry",
    "তৃষ্ণা": "thirsty",
};

const PUNJABI_DICTIONARY: Record<string, string> = {
    "ਸਤ ਸ੍ਰੀ ਅਕਾਲ": "hello",
    "ਧੰਨਵਾਦ": "thank you",
    "ਵਧੀਆ": "great",
    "ਚੰਗਾ": "good",
    "ਠੀਕ": "okay",
    "ਕੀ": "what",
    "ਕਿਵੇਂ": "how",
    "ਕਿਉਂ": "why",
    "ਕਿੱਥੇ": "where",
    "ਕੌਣ": "who",
    "ਹਾਂ": "yes",
    "ਨਹੀਂ": "no",
    "ਪਿਆਰ": "love",
    "ਯਾਰ": "friend",
    "ਦੋਸਤ": "friend",
    "ਭਰਾ": "brother",
    "ਭੈਣ": "sister",
    "ਮਾਂ": "mom",
    "ਪਿਤਾ": "dad",
    "ਆ": "come",
    "ਜਾ": "go",
    "ਦੇਖ": "see",
    "ਸੁਣ": "listen",
    "ਖਾ": "eat",
    "ਪੀ": "drink",
    "ਸੌਂ": "sleep",
    "ਉੱਠ": "wake up",
    "ਹੱਸ": "laugh",
    "ਰੋ": "cry",
    "ਦੌੜ": "run",
    "ਤੁਰ": "walk",
    "ਬੋਲ": "talk",
    "ਪੜ੍ਹ": "read",
    "ਲਿਖ": "write",
    "ਸਮਝ": "understand",
    "ਪਤਾ": "know",
    "ਚਾਹੀਦਾ": "want",
    "ਬਹੁਤ": "very",
    "ਸੋਹਣਾ": "beautiful",
    "ਖੁਸ਼": "happy",
    "ਦੁਖੀ": "sad",
    "ਔਖਾ": "difficult",
    "ਸੌਖਾ": "easy",
    "ਅੱਜ": "today",
    "ਕੱਲ੍ਹ": "tomorrow",
    "ਹੁਣ": "now",
    "ਬਾਅਦ": "later",
    "ਸਵੇਰੇ": "morning",
    "ਸ਼ਾਮ": "evening",
    "ਰਾਤ": "night",
    "ਭੁੱਖ": "hungry",
    "ਪਿਆਸ": "thirsty",
    "ਜੱਟ": "jatt",
    "ਸ਼ੇਰ": "lion",
    "ਗੱਭਰੂ": "young man",
    "ਪੰਜਾਬੀ": "punjabi",
    "ਕਮਾਲ": "amazing",
};

const MARATHI_DICTIONARY: Record<string, string> = {
    "नमस्कार": "hello",
    "धन्यवाद": "thank you",
    "चांगले": "good",
    "मी ठीक आहे": "I am fine",
    "काय": "what",
    "कसे": "how",
    "का": "why",
    "कुठे": "where",
    "कोण": "who",
    "हो": "yes",
    "नाही": "no",
    "प्रेम": "love",
    "मित्र": "friend",
    "भाऊ": "brother",
    "बहीण": "sister",
    "आई": "mom",
    "बाबा": "dad",
    "ये": "come",
    "जा": "go",
    "बघ": "see",
    "ऐक": "listen",
    "खा": "eat",
    "पी": "drink",
    "झोप": "sleep",
    "उठ": "wake up",
    "हस": "laugh",
    "रड": "cry",
    "धाव": "run",
    "चाल": "walk",
    "बोल": "talk",
    "वाच": "read",
    "लिहा": "write",
    "समजले": "understood",
    "माहीत": "know",
    "हवे": "want",
    "नको": "don't want",
    "खूप": "very",
    "सुंदर": "beautiful",
    "भारी": "awesome",
    "मस्त": "cool",
    "आनंद": "happy",
    "दुःख": "sad",
    "कठीण": "difficult",
    "सोपे": "easy",
    "आज": "today",
    "उद्या": "tomorrow",
    "काल": "yesterday",
    "आता": "now",
    "नंतर": "later",
    "सकाळ": "morning",
    "संध्याकाळ": "evening",
    "रात्र": "night",
    "भूक": "hungry",
    "तहान": "thirsty",
};

const GUJARATI_DICTIONARY: Record<string, string> = {
    "નમસ્તે": "hello",
    "આભાર": "thank you",
    "સારું": "good",
    "મજામાં": "I am fine",
    "શું": "what",
    "કેવી રીતે": "how",
    "કેમ": "why",
    "ક્યાં": "where",
    "કોણ": "who",
    "હા": "yes",
    "ના": "no",
    "પ્રેમ": "love",
    "મિત્ર": "friend",
    "ભાઈ": "brother",
    "બહેન": "sister",
    "મા": "mom",
    "બાપા": "dad",
    "આવ": "come",
    "જા": "go",
    "જો": "see",
    "સાંભળ": "listen",
    "ખા": "eat",
    "પી": "drink",
    "સૂઈ જા": "sleep",
    "ઊઠ": "wake up",
    "હસ": "laugh",
    "રડ": "cry",
    "દોડ": "run",
    "ચાલ": "walk",
    "બોલ": "talk",
    "વાંચ": "read",
    "લખ": "write",
    "સમજાયું": "understood",
    "ખબર": "know",
    "જોઈએ": "want",
    "ના જોઈએ": "don't want",
    "બહુ": "very",
    "સુંદર": "beautiful",
    "સરસ": "nice",
    "મસ્ત": "cool",
    "ખુશ": "happy",
    "દુઃખી": "sad",
    "અઘરું": "difficult",
    "સહેલું": "easy",
    "આજે": "today",
    "કાલે": "tomorrow",
    "ગઈકાલે": "yesterday",
    "હમણાં": "now",
    "પછી": "later",
    "સવાર": "morning",
    "સાંજ": "evening",
    "રાત": "night",
    "ભૂખ": "hungry",
    "તરસ": "thirsty",
};

const COMMON_PHRASES: Record<string, string> = {
    "bhai kya video hai": "Bro, what a video!",
    "mast vibe hai": "The vibe is awesome!",
    "kaise ho": "How are you?",
    "kya baat hai": "That's incredible!",
    "bohot acha": "Very good!",
    "bahut accha": "Very good!",
    "gazab yaar": "Amazing friend!",
    "sahi hai": "That's right!",
    "kya chal raha hai": "What's going on?",
    "acha laga": "I liked it.",
    "maza aa gaya": "Had a lot of fun!",
    "shandar video": "Magnificent video!",
    "aap kaise ho": "How are you?",
    "dhanyawad bhai": "Thank you bro!",
    "shukriya yaar": "Thank you friend!",
    "love you bhai": "Love you bro!",
    "miss you": "Miss you",
    "kahan ho": "Where are you?",
    "ghar pe": "At home",
    "kya hua": "What happened?",
    "kuch nahi": "Nothing",
    "sab theek": "All good",
    "ek number": "Top notch!",
    "superb": "Superb",
    "nice video": "Nice video",
    "osm": "Awesome",
    "awesome": "Awesome",
    "நன்றி நண்பா": "Thank you friend!",
    "சூப்பர் வீடியோ": "Super video!",
    "அருமையான வீடியோ": "Wonderful video!",
    "ధన్యవాదాలు భాయ్": "Thank you bro!",
    "సూపర్ వీడియో": "Super video!",
    "ভালো ভিডিও": "Good video!",
    "দারুণ ভিডিও": "Great video!",
    "ਵਧੀਆ ਵੀਡੀਓ": "Great video!",
    "भारी व्हिडिओ": "Awesome video!",
    "મસ્ત વીડિયો": "Cool video!",
};

const ALL_DICTIONARIES = [
    HINGLISH_DICTIONARY,
    TAMIL_DICTIONARY,
    TELUGU_DICTIONARY,
    BENGALI_DICTIONARY,
    PUNJABI_DICTIONARY,
    MARATHI_DICTIONARY,
    GUJARATI_DICTIONARY,
];

let memoryCache: Map<string, string> = new Map();

const normalize = (text: string) => text.toLowerCase().trim().replace(/[?.!,]/g, "");

async function loadCacheFromStorage(): Promise<void> {
    try {
        const cached = await AsyncStorage.getItem(TRANSLATION_CACHE_KEY);
        if (cached) {
            const parsed = JSON.parse(cached);
            memoryCache = new Map(Object.entries(parsed));
        }
    } catch {}
}

async function saveCacheToStorage(): Promise<void> {
    try {
        const entries = Array.from(memoryCache.entries());
        if (entries.length > MAX_CACHE_SIZE) {
            const trimmed = entries.slice(-MAX_CACHE_SIZE);
            memoryCache = new Map(trimmed);
        }
        const obj = Object.fromEntries(memoryCache);
        await AsyncStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(obj));
    } catch {}
}

function getCachedTranslation(text: string): string | null {
    const key = normalize(text);
    return memoryCache.get(key) || null;
}

function setCachedTranslation(text: string, translation: string): void {
    const key = normalize(text);
    memoryCache.set(key, translation);
    saveCacheToStorage();
}

function translateWithDictionary(text: string): { result: string; confidence: number } {
    const normalizedText = normalize(text);

    for (const phrase in COMMON_PHRASES) {
        if (normalizedText.includes(phrase) || normalizedText === phrase) {
            return { result: COMMON_PHRASES[phrase], confidence: 1.0 };
        }
    }

    for (const dict of ALL_DICTIONARIES) {
        if (dict[text] || dict[normalizedText]) {
            return { result: dict[text] || dict[normalizedText], confidence: 1.0 };
        }
    }

    const words = text.split(/\s+/);
    const translatedWords = words.map(word => {
        const cleanWord = normalize(word);
        for (const dict of ALL_DICTIONARIES) {
            if (dict[cleanWord]) return dict[cleanWord];
            if (dict[word]) return dict[word];
        }
        return word;
    });

    const translatedCount = words.filter((w, i) => translatedWords[i] !== w).length;
    const confidence = translatedCount / words.length;

    if (confidence > 0.3) {
        let result = translatedWords.join(' ');
        result = result
            .replace(/\bi is\b/gi, "I am")
            .replace(/\bi are\b/gi, "I am")
            .replace(/\byou is\b/gi, "you are")
            .replace(/\bwe is\b/gi, "we are")
            .replace(/\bdoing is\b/gi, "is doing")
            .replace(/\bwhat is doing\b/gi, "what's happening");
        result = result.charAt(0).toUpperCase() + result.slice(1);
        return { result, confidence };
    }

    return { result: text, confidence };
}

async function translateWithGPT(text: string, apiKey: string): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are a multilingual translator. Translate the given text to English naturally. The text may be in Hindi, Hinglish, Tamil, Telugu, Bengali, Punjabi, Marathi, Gujarati, or any other Indian language. Keep the tone casual and preserve any slang vibes. Only respond with the translation, nothing else.'
                },
                {
                    role: 'user',
                    content: text
                }
            ],
            max_tokens: 150,
            temperature: 0.3,
        }),
    });

    if (!response.ok) {
        throw new Error('GPT API failed');
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || text;
}

let OPENAI_API_KEY: string | null = null;

export function setOpenAIApiKey(key: string): void {
    OPENAI_API_KEY = key;
}

export async function initTranslationService(): Promise<void> {
    await loadCacheFromStorage();
}

export async function translateText(text: string): Promise<string> {
    if (!text || text.trim().length === 0) {
        return text;
    }

    const cached = getCachedTranslation(text);
    if (cached) {
        return cached;
    }

    const isEnglish = /^[a-zA-Z0-9\s?.!,']+$/.test(text);
    if (isEnglish) {
        return text;
    }

    const { result: dictionaryResult, confidence } = translateWithDictionary(text);
    
    if (confidence >= 0.5) {
        setCachedTranslation(text, dictionaryResult);
        return dictionaryResult;
    }

    if (OPENAI_API_KEY && confidence < 0.5) {
        try {
            const gptResult = await translateWithGPT(text, OPENAI_API_KEY);
            setCachedTranslation(text, gptResult);
            return gptResult;
        } catch {
            if (confidence > 0.2) {
                setCachedTranslation(text, dictionaryResult);
                return dictionaryResult;
            }
        }
    }

    if (confidence > 0.2) {
        setCachedTranslation(text, dictionaryResult);
        return dictionaryResult;
    }

    return text;
}

export async function clearTranslationCache(): Promise<void> {
    memoryCache.clear();
    await AsyncStorage.removeItem(TRANSLATION_CACHE_KEY);
}

export function getTranslationStats(): { cacheSize: number; hasApiKey: boolean } {
    return {
        cacheSize: memoryCache.size,
        hasApiKey: !!OPENAI_API_KEY,
    };
}

export function getSupportedLanguages(): string[] {
    return [
        'Hinglish (Hindi-English)',
        'Tamil (தமிழ்)',
        'Telugu (తెలుగు)',
        'Bengali (বাংলা)',
        'Punjabi (ਪੰਜਾਬੀ)',
        'Marathi (मराठी)',
        'Gujarati (ગુજરાતી)',
        '+ 100 more with GPT',
    ];
}
