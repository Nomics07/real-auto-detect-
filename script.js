// Language list
const languages = {
  auto: "Detect language",
  en: "English", es: "Spanish", fr: "French", de: "German",
  it: "Italian", pt: "Portuguese", ru: "Russian", zh: "Chinese (Simplified)",
  ja: "Japanese", ko: "Korean", hi: "Hindi", ar: "Arabic",
  tr: "Turkish", nl: "Dutch", pl: "Polish", sv: "Swedish"
};

// DOM Elements
const sourceText = document.getElementById('sourceText');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const swapBtn = document.getElementById('swapBtn');
const translateBtn = document.getElementById('translateBtn');
const translatedBox = document.getElementById('translatedText');
const detectedLang = document.getElementById('detectedLang');
const copyBtn = document.getElementById('copyBtn');
const speakBtn = document.getElementById('speakBtn');

// Populate language dropdowns
function populateSelect(select, selected) {
  select.innerHTML = '';
  for (const [code, name] of Object.entries(languages)) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = name;
    if (code === selected) opt.selected = true;
    select.appendChild(opt);
  }
}
populateSelect(sourceLang, 'auto');
populateSelect(targetLang, 'es');

// Swap languages
swapBtn.addEventListener('click', () => {
  if (sourceLang.value === 'auto') return;
  const temp = sourceLang.value;
  populateSelect(sourceLang, targetLang.value);
  populateSelect(targetLang, temp);
});

// Translation function
// NEW: MyMemory Translation API (Free, Reliable, No Key)
async function translate(text, src, dest) {
  if (!text.trim()) return { translated: '', detected: '' };

  // MyMemory requires source language (can't use 'auto' directly)
  const fromLang = src === 'auto' ? 'en' : src; // fallback to English if auto

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromLang}|${dest}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.responseStatus !== 200) {
      throw new Error('API error');
    }

    return {
      translated: data.responseData.translatedText,
      detected: data.responseData.detectedLanguage || fromLang
    };
  } catch (error) {
    console.error('Translation error:', error);
    throw error;
  }
}
// Translate button
translateBtn.addEventListener('click', async () => {
  const text = sourceText.value.trim();
  if (!text) return alert('Please enter text');

  translateBtn.disabled = true;
  translateBtn.textContent = 'Translating...';

  try {
    const { translated, detected } = await translate(text, sourceLang.value, targetLang.value);
    translatedBox.textContent = translated;
    detectedLang.textContent = languages[detected] || detected.toUpperCase();
  } catch (e) {
    alert('Translation failed. Check internet or try again.');
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = 'Translate';
  }
});

// Copy button
copyBtn.addEventListener('click', () => {
  const text = translatedBox.textContent;
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    copyBtn.textContent = 'Copied!';
    setTimeout(() => copyBtn.textContent = 'Copy', 1500);
  });
});

// Speak button
speakBtn.addEventListener('click', () => {
  const text = translatedBox.textContent;
  if (!text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = targetLang.value.replace('zh', 'zh-CN');
  speechSynthesis.speak(utterance);
});