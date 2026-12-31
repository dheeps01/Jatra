
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  X,
  Send,
  Sparkles,
  Languages,
  User,
  Maximize2,
  Minimize2,
} from "lucide-react";

import taraAvatar from "../assets/tara-avatar.png";

const API_URL = "http://127.0.0.1:8000/api/chatbot/chat";

const languages = [
  { code: "en", native: "English", apiName: "English" },
  { code: "hi", native: "हिन्दी", apiName: "Hindi" },
  { code: "ta", native: "தமிழ்", apiName: "Tamil" },
  { code: "te", native: "తెలుగు", apiName: "Telugu" },
  { code: "ml", native: "മലയാളം", apiName: "Malayalam" },
  { code: "kn", native: "ಕನ್ನಡ", apiName: "Kannada" },
];

const translations = {
  en: {
    welcome: "Hello, traveller! 👋 I'm TARA, your travel companion from JATRA. Where would you like to explore in Jharkhand?",
    placeholder: "Ask TARA about Jharkhand...",
    language: "Choose language",
    suggestionsTitle: "You can also ask",
    suggestions: [
      "Suggest some beautiful waterfalls",
      "What can I explore near Ranchi?",
      "Tell me about Betla National Park",
    ],
    reset: "Start a new chat",
    subtitle: "Your multilingual Jharkhand travel companion",
    footer: "TARA · Powered by JATRA",
    thinking: "TARA is thinking...",
    error: "I'm having trouble connecting right now. Please try again.",
    enlarge: "Enlarge chat",
    minimize: "Restore chat size",
  },

  hi: {
    welcome: "नमस्ते यात्री! 👋 मैं TARA हूँ, JATRA की आपकी यात्रा साथी। आप झारखंड में कहाँ घूमना चाहेंगे?",
    placeholder: "TARA से झारखंड के बारे में पूछें...",
    language: "भाषा चुनें",
    suggestionsTitle: "आप यह भी पूछ सकते हैं",
    suggestions: [
      "सुंदर झरने सुझाइए",
      "रांची के पास घूमने की जगहें",
      "बेतला नेशनल पार्क के बारे में बताइए",
    ],
    reset: "नई बातचीत शुरू करें",
    subtitle: "झारखंड की आपकी बहुभाषी यात्रा साथी",
    footer: "TARA · JATRA की ओर से",
    thinking: "TARA सोच रही है...",
    error: "अभी TARA से संपर्क नहीं हो पा रहा है। कृपया फिर कोशिश करें।",
    enlarge: "चैट बड़ा करें",
    minimize: "चैट का आकार छोटा करें",
  },

  ta: {
    welcome: "வணக்கம் பயணியே! 👋 நான் TARA, JATRA-வின் உங்கள் பயணத் தோழி. ஜார்கண்டில் எங்கு செல்ல விரும்புகிறீர்கள்?",
    placeholder: "ஜார்கண்ட் பற்றி TARA-விடம் கேளுங்கள்...",
    language: "மொழியைத் தேர்ந்தெடுக்கவும்",
    suggestionsTitle: "இதையும் கேட்கலாம்",
    suggestions: [
      "அழகான நீர்வீழ்ச்சிகளைப் பரிந்துரைக்கவும்",
      "ராஞ்சிக்கு அருகில் பார்க்க வேண்டிய இடங்கள்",
      "பெட்லா தேசிய பூங்கா பற்றி சொல்லுங்கள்",
    ],
    reset: "புதிய உரையாடலைத் தொடங்கவும்",
    subtitle: "ஜார்கண்டைச் சுற்றிப் பார்க்க உங்கள் பயணத் தோழி",
    footer: "TARA · JATRA வழங்குகிறது",
    thinking: "TARA யோசிக்கிறாள்...",
    error: "இப்போது TARA சேவையைத் தொடர்புகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    enlarge: "அரட்டையைப் பெரிதாக்கு",
    minimize: "அரட்டையின் அளவைக் குறை",
  },

  te: {
    welcome: "నమస్కారం ప్రయాణికుడా! 👋 నేను TARA, JATRA మీ ప్రయాణ సహచరిని. జార్ఖండ్‌లో ఎక్కడికి వెళ్లాలనుకుంటున్నారు?",
    placeholder: "జార్ఖండ్ గురించి TARAని అడగండి...",
    language: "భాషను ఎంచుకోండి",
    suggestionsTitle: "ఇవి కూడా అడగవచ్చు",
    suggestions: [
      "అందమైన జలపాతాలను సూచించండి",
      "రాంచీ దగ్గర చూడదగిన ప్రదేశాలు",
      "బెట్లా నేషనల్ పార్క్ గురించి చెప్పండి",
    ],
    reset: "కొత్త సంభాషణ ప్రారంభించండి",
    subtitle: "జార్ఖండ్ ప్రయాణానికి మీ బహుభాషా సహచరి",
    footer: "TARA · JATRA అందిస్తోంది",
    thinking: "TARA ఆలోచిస్తోంది...",
    error: "ప్రస్తుతం TARA సేవను చేరుకోలేకపోతున్నాను. మళ్లీ ప్రయత్నించండి.",
    enlarge: "చాట్‌ను పెద్దది చేయండి",
    minimize: "చాట్ పరిమాణాన్ని తగ్గించండి",
  },

  ml: {
    welcome: "നമസ്കാരം സഞ്ചാരീ! 👋 ഞാൻ TARA, JATRA-യുടെ നിങ്ങളുടെ യാത്രാ കൂട്ടുകാരി. ഝാർഖണ്ഡിൽ എവിടേക്കാണ് പോകാൻ ആഗ്രഹിക്കുന്നത്?",
    placeholder: "ഝാർഖണ്ഡിനെക്കുറിച്ച് TARA-യോട് ചോദിക്കൂ...",
    language: "ഭാഷ തിരഞ്ഞെടുക്കുക",
    suggestionsTitle: "ഇതും ചോദിക്കാം",
    suggestions: [
      "മനോഹരമായ വെള്ളച്ചാട്ടങ്ങൾ നിർദ്ദേശിക്കൂ",
      "റാഞ്ചിക്ക് സമീപം കാണേണ്ട സ്ഥലങ്ങൾ",
      "ബെറ്റ്‌ല ദേശീയോദ്യാനത്തെക്കുറിച്ച് പറയൂ",
    ],
    reset: "പുതിയ സംഭാഷണം ആരംഭിക്കുക",
    subtitle: "ഝാർഖണ്ഡ് യാത്രയ്ക്കുള്ള നിങ്ങളുടെ കൂട്ടുകാരി",
    footer: "TARA · JATRA അവതരിപ്പിക്കുന്നു",
    thinking: "TARA ചിന്തിക്കുകയാണ്...",
    error: "ഇപ്പോൾ TARA സേവനവുമായി ബന്ധപ്പെടാൻ കഴിയുന്നില്ല. വീണ്ടും ശ്രമിക്കൂ.",
    enlarge: "ചാറ്റ് വലുതാക്കുക",
    minimize: "ചാറ്റ് ചെറുതാക്കുക",
  },

  kn: {
    welcome: "ನಮಸ್ಕಾರ ಪ್ರಯಾಣಿಕರೇ! 👋 ನಾನು TARA, JATRA ಯ ನಿಮ್ಮ ಪ್ರಯಾಣದ ಸಂಗಾತಿ. ಜಾರ್ಖಂಡ್‌ನಲ್ಲಿ ಎಲ್ಲಿಗೆ ಹೋಗಲು ಬಯಸುತ್ತೀರಿ?",
    placeholder: "ಜಾರ್ಖಂಡ್ ಬಗ್ಗೆ TARA ಅವರನ್ನು ಕೇಳಿ...",
    language: "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    suggestionsTitle: "ಇವನ್ನೂ ಕೇಳಬಹುದು",
    suggestions: [
      "ಸುಂದರ ಜಲಪಾತಗಳನ್ನು ಸೂಚಿಸಿ",
      "ರಾಂಚಿ ಹತ್ತಿರ ನೋಡಬಹುದಾದ ಸ್ಥಳಗಳು",
      "ಬೆಟ್ಲಾ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನದ ಬಗ್ಗೆ ತಿಳಿಸಿ",
    ],
    reset: "ಹೊಸ ಸಂಭಾಷಣೆ ಪ್ರಾರಂಭಿಸಿ",
    subtitle: "ಜಾರ್ಖಂಡ್ ಪ್ರವಾಸಕ್ಕೆ ನಿಮ್ಮ ಬಹುಭಾಷಾ ಸಂಗಾತಿ",
    footer: "TARA · JATRA ವತಿಯಿಂದ",
    thinking: "TARA ಯೋಚಿಸುತ್ತಿದ್ದಾಳೆ...",
    error: "ಈಗ TARA ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    enlarge: "ಚಾಟ್ ದೊಡ್ಡದಾಗಿಸಿ",
    minimize: "ಚಾಟ್ ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ",
  },
};

// Render Markdown as properly styled chat content.
function TaraMarkdown({ content }) {
  return (
    <div className="text-sm leading-6 break-words
      [&_p]:mb-3 [&_p:last-child]:mb-0
      [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-[#E5BD80] [&_h1]:mb-3
      [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#E5BD80] [&_h2]:mt-4 [&_h2]:mb-2
      [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#E5BD80] [&_h3]:mt-3 [&_h3]:mb-2
      [&_strong]:font-bold [&_strong]:text-[#E5BD80]
      [&_em]:italic
      [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ul]:space-y-1
      [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_ol]:space-y-1
      [&_li]:pl-1
      [&_blockquote]:border-l-2 [&_blockquote]:border-[#D9A85B] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-white/65
      [&_hr]:border-white/15 [&_hr]:my-4
      [&_a]:text-[#E5BD80] [&_a]:underline [&_a]:underline-offset-2
      [&_code]:bg-black/30 [&_code]:rounded [&_code]:px-1 [&_code]:text-[#E5BD80]
      [&_pre]:bg-black/30 [&_pre]:rounded-xl [&_pre]:p-3 [&_pre]:overflow-x-auto">

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto my-4 rounded-xl border border-[#D9A85B]/25">
              <table className="w-full text-left text-xs border-collapse">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-[#D9A85B]/15 text-[#E5BD80]">
              {children}
            </thead>
          ),

          th: ({ children }) => (
            <th className="px-3 py-2 border-b border-[#D9A85B]/20 font-semibold">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="px-3 py-2 border-b border-white/10 align-top">
              {children}
            </td>
          ),

          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function TaraAvatar({ size = "w-11 h-11" }) {
  return (
    <img
      src={taraAvatar}
      alt="TARA, your JATRA travel companion"
      className={`${size} rounded-full object-cover object-center border-2 border-[#D9A85B] bg-[#1C3022] shrink-0`}
    />
  );
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [language, setLanguage] = useState("en");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: translations.en.welcome,
    },
  ]);

  const bottomRef = useRef(null);
  const current = translations[language];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isOpen, isLoading, isExpanded]);

  const sendMessage = async (message) => {
    const trimmed = message.trim();

    if (!trimmed || isLoading) return;

    const selectedLanguage = languages.find(
      (item) => item.code === language
    );

    const conversationHistory = messages
      .slice(-10)
      .map((item) => ({
        role: item.sender === "user" ? "user" : "assistant",
        content: item.text,
      }));

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmed,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          language: selectedLanguage?.apiName || "English",
          history: conversationHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "TARA could not process your request."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: data.reply || current.error,
        },
      ]);
    } catch (error) {
      console.error("TARA connection error:", error);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: current.error,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const resetChat = () => {
    if (isLoading) return;

    setMessages([
      {
        id: Date.now(),
        sender: "bot",
        text: current.welcome,
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[60]">

      {/* TARA CHAT WINDOW */}
      {isOpen && (
        <div
          className={`mb-4 bg-[#101D16] border border-[#D9A85B]/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
            isExpanded
              ? "w-[min(760px,calc(100vw-32px))] h-[min(78dvh,760px)]"
              : "w-[calc(100vw-32px)] sm:w-[380px] h-[min(590px,calc(100dvh-110px))]"
          }`}
        >

          {/* HEADER */}
          <div className="bg-[#1C3022] px-4 py-4 flex items-center gap-3 border-b border-white/10 shrink-0">
            <TaraAvatar />

            <div className="flex-1 min-w-0">
              <h3 className="font-display text-xl text-white font-semibold">
                TARA
              </h3>

              <p className="text-[11px] text-white/55">
                {current.subtitle}
              </p>
            </div>

            <button
              onClick={resetChat}
              disabled={isLoading}
              title={current.reset}
              aria-label={current.reset}
              className="text-white/60 hover:text-[#D9A85B] p-2 disabled:opacity-40"
            >
              <Sparkles size={18} />
            </button>

            {/* ENLARGE / MINIMIZE */}
            <button
              onClick={() => setIsExpanded((previous) => !previous)}
              title={isExpanded ? current.minimize : current.enlarge}
              aria-label={isExpanded ? current.minimize : current.enlarge}
              aria-pressed={isExpanded}
              className="text-white/60 hover:text-[#D9A85B] p-2"
            >
              {isExpanded ? (
                <Minimize2 size={19} />
              ) : (
                <Maximize2 size={19} />
              )}
            </button>

            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close TARA"
              className="text-white/60 hover:text-white p-1"
            >
              <X size={22} />
            </button>
          </div>

          {/* LANGUAGE SELECTOR */}
          <div className="px-3 py-3 bg-[#14251A] border-b border-white/5 shrink-0">
            <div className="flex items-center gap-2 text-white/50 text-xs mb-2">
              <Languages size={15} />
              {current.language}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {languages.map((item) => (
                <button
                  key={item.code}
                  onClick={() => setLanguage(item.code)}
                  aria-pressed={language === item.code}
                  className={`px-2.5 py-1.5 rounded-full text-xs transition ${
                    language === item.code
                      ? "bg-[#D9A85B] text-[#101D16] font-semibold"
                      : "bg-white/5 text-white/65 hover:bg-white/10"
                  }`}
                >
                  {item.native}
                </button>
              ))}
            </div>
          </div>

          {/* MESSAGES */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            <div className="text-center text-[10px] text-white/35 tracking-widest uppercase">
              JATRA · Discover. Experience. Remember.
            </div>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-2 ${
                  message.sender === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.sender === "bot" && (
                  <TaraAvatar size="w-8 h-8" />
                )}

                <div
                  className={`max-w-[88%] px-4 py-3 rounded-2xl ${
                    message.sender === "user"
                      ? "bg-[#D9A85B] text-[#17241A] rounded-br-sm"
                      : "bg-[#1C3022] text-white/85 rounded-bl-sm"
                  }`}
                >
                  {message.sender === "bot" ? (
                    <TaraMarkdown content={message.text} />
                  ) : (
                    <p className="text-sm leading-6 whitespace-pre-wrap break-words">
                      {message.text}
                    </p>
                  )}
                </div>

                {message.sender === "user" && (
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                    <User
                      size={15}
                      className="text-white/70"
                    />
                  </div>
                )}
              </div>
            ))}

            {/* THINKING INDICATOR */}
            {isLoading && (
              <div className="flex items-start gap-2 justify-start">
                <TaraAvatar size="w-8 h-8" />

                <div className="bg-[#1C3022] text-white/65 px-4 py-3 rounded-2xl rounded-bl-sm text-sm">
                  <span className="animate-pulse">
                    {current.thinking}
                  </span>
                </div>
              </div>
            )}

            {/* SUGGESTED QUESTIONS */}
            {messages.length === 1 && (
              <div className="pt-2 space-y-2">
                <p className="text-xs text-white/45">
                  {current.suggestionsTitle}
                </p>

                {current.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={isLoading}
                    className="block w-full text-left text-xs text-[#E5BD80] border border-[#D9A85B]/25 rounded-xl px-3 py-3 hover:bg-[#D9A85B]/10 transition disabled:opacity-40"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* MESSAGE INPUT */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-white/10 bg-[#14251A] shrink-0"
          >
            <div className="flex items-center gap-2 bg-[#1C3022] border border-white/10 rounded-full px-4 py-2 focus-within:border-[#D9A85B]/60">
              <input
                type="text"
                value={input}
                disabled={isLoading}
                onChange={(event) => setInput(event.target.value)}
                placeholder={current.placeholder}
                className="flex-1 min-w-0 bg-transparent text-white text-sm outline-none placeholder:text-white/35"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-[#D9A85B] text-[#101D16] flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-[#E5BD80] transition"
              >
                <Send size={16} />
              </button>
            </div>

            <p className="text-center text-[10px] text-white/30 mt-2">
              {current.footer}
            </p>
          </form>
        </div>
      )}

      {/* TARA FLOATING BUTTON */}
      <div className="flex justify-end">
        <button
          onClick={() => setIsOpen((previous) => !previous)}
          aria-label={isOpen ? "Close TARA" : "Open TARA"}
          aria-expanded={isOpen}
          className="rounded-full shadow-xl hover:scale-105 transition duration-300"
        >
          {isOpen ? (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#D9A85B] text-[#101D16] flex items-center justify-center">
              <X size={27} />
            </div>
          ) : (
            <div className="relative">
              <TaraAvatar size="w-14 h-14 sm:w-16 sm:h-16" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[#101D16] rounded-full" />
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
