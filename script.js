// Language options
const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' },
    { code: 'tr', name: 'Turkish' },
    { code: 'pl', name: 'Polish' },
    { code: 'nl', name: 'Dutch' }
];

function populateLanguages() {
    const sourceSelect = document.getElementById('source-lang');
    const targetSelect = document.getElementById('target-lang');

    if (!sourceSelect || !targetSelect) return;

    sourceSelect.innerHTML = languages.map(lang => `<option value="${lang.code}">${lang.name}</option>`).join('');

    targetSelect.innerHTML = languages.map(lang => {
        const isSelected = lang.code === 'es' ? 'selected' : '';
        return `<option value="${lang.code}" ${isSelected}>${lang.name}</option>`;
    }).join('');
}

// Translation function
async function translateText(text, sourceLang, targetLang) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.responseStatus === 200) {
            return {
                translatedText: data.responseData.translatedText
            };
        } else {
            throw new Error('Translation failed');
        }
    } catch (error) {
        console.error('Translation error:', error);
        throw new Error('Translation service unavailable. Please try again later.');
    }
}

// Theme management
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    let savedTheme = localStorage.getItem('theme');
    if (!savedTheme) {
        savedTheme = 'light'; // Default to light theme
    }
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggle(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeToggle(newTheme);
        });
    }
}

function updateThemeToggle(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const sunIcon = themeToggle.querySelector('.sun-icon');
    const moonIcon = themeToggle.querySelector('.moon-icon');

    if (theme === 'dark') {
        themeToggle.classList.add('dark');
        if (sunIcon) sunIcon.style.opacity = '0';
        if (moonIcon) moonIcon.style.opacity = '1';
    } else {
        themeToggle.classList.remove('dark');
        if (sunIcon) sunIcon.style.opacity = '1';
        if (moonIcon) moonIcon.style.opacity = '0';
    }
}

// Speech functionality
let recognition = null;
let speechSynthesis = window.speechSynthesis;
let isRecording = false;
let isSpeaking = false;

// Initialize speech recognition
function initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        return true;
    }
    return false;
}

// Get language code for speech recognition
function getSpeechLangCode(langCode) {
    const speechLangMap = {
        'en': 'en-US',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'it': 'it-IT',
        'pt': 'pt-PT',
        'ru': 'ru-RU',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'zh': 'zh-CN',
        'ar': 'ar-SA',
        'hi': 'hi-IN',
        'tr': 'tr-TR',
        'pl': 'pl-PL',
        'nl': 'nl-NL'
    };
    return speechLangMap[langCode] || 'en-US';
}

// Initialize the translator functionality
function setupTranslator() {
    const sourceText = document.getElementById('source-text');
    const targetText = document.getElementById('target-text');
    const sourceLang = document.getElementById('source-lang');
    const targetLang = document.getElementById('target-lang');
    const translateBtn = document.getElementById('translate-btn');
    const swapBtn = document.getElementById('swap-languages');
    const clearBtn = document.getElementById('clear-input');
    const copyBtn = document.getElementById('copy-output');
    const charCount = document.getElementById('char-count');
    const detectedLanguage = document.getElementById('detected-language');

    if (!translateBtn) return;

    const btnText = translateBtn.querySelector('.btn-text');
    const loadingSpinner = translateBtn.querySelector('.loading-spinner');
    const voiceInputBtn = document.getElementById('voice-input-btn');
    const voiceOutputBtn = document.getElementById('voice-output-btn');

    // Initialize speech recognition
    const speechSupported = initializeSpeechRecognition();

    // Character count and translate button state
    if (sourceText) {
        sourceText.addEventListener('input', () => {
            const length = sourceText.value.length;
            if (charCount) charCount.textContent = length;

            if (length > 5000) {
                sourceText.value = sourceText.value.substring(0, 5000);
                if (charCount) charCount.textContent = '5000';
            }

            if (translateBtn) translateBtn.disabled = sourceText.value.trim().length === 0;

            if (length === 0) {
                if (targetText) targetText.value = '';
                if (copyBtn) copyBtn.disabled = true;
                if (detectedLanguage) detectedLanguage.textContent = '';
            }
        });
    }

    // Translate button click with animation
    if (translateBtn) {
        translateBtn.addEventListener('click', async () => {
            const text = sourceText.value.trim();
            if (!text) return;

            // Add click animation
            translateBtn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                translateBtn.style.transform = '';
            }, 150);

            translateBtn.disabled = true;
            if (btnText) btnText.style.display = 'none';
            if (loadingSpinner) loadingSpinner.style.display = 'inline';
            if (targetText) {
                targetText.value = '';
                targetText.placeholder = 'Translating...';
                // Add pulse animation to output area
                targetText.style.animation = 'pulse 1s ease-in-out infinite';
            }

            try {
                const result = await translateText(text, sourceLang.value, targetLang.value);

                if (targetText) {
                    // Animate text appearance
                    targetText.style.animation = '';
                    targetText.style.opacity = '0';
                    targetText.value = result.translatedText;

                    // Fade in the result
                    setTimeout(() => {
                        targetText.style.transition = 'opacity 0.5s ease';
                        targetText.style.opacity = '1';
                    }, 100);
                }

                if (copyBtn) copyBtn.disabled = false;
                if (voiceOutputBtn) voiceOutputBtn.disabled = false;

                if (detectedLanguage) {
                    if (result.detectedLanguage) {
                        detectedLanguage.textContent = '';
                        detectedLanguage.style.animation = '';
                    } else {
                        detectedLanguage.textContent = '';
                    }
                }
            } catch (error) {
                if (targetText) {
                    targetText.style.animation = '';
                    targetText.value = `Error: ${error.message || 'Translation failed'}`;
                }
                if (copyBtn) copyBtn.disabled = true;
            } finally {
                translateBtn.disabled = false;
                if (btnText) btnText.style.display = 'inline';
                if (loadingSpinner) loadingSpinner.style.display = 'none';
                if (targetText) targetText.placeholder = 'Translation will appear here...';
            }
        });
    }

    // Swap languages
    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const tempLang = sourceLang.value;
            sourceLang.value = targetLang.value;
            targetLang.value = tempLang;

            const tempText = sourceText.value;
            sourceText.value = targetText.value;
            targetText.value = tempText;

            translateBtn.disabled = sourceText.value.trim().length === 0;
            copyBtn.disabled = targetText.value.trim().length === 0;

            const length = sourceText.value.length;
            if (charCount) charCount.textContent = length;
        });
    }

    // Clear input
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            sourceText.value = '';
            targetText.value = '';
            translateBtn.disabled = true;
            copyBtn.disabled = true;
            if (voiceOutputBtn) voiceOutputBtn.disabled = true;
            if (charCount) charCount.textContent = '0';
            if (detectedLanguage) detectedLanguage.textContent = '';
            sourceText.focus();

            // Stop any ongoing speech
            if (isSpeaking) {
                stopSpeaking();
            }
            if (isRecording) {
                stopRecording();
            }
        });
    }

    // Copy to clipboard with animation
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(targetText.value);
                const originalText = copyBtn.textContent;

                // Success animation
                copyBtn.style.background = 'var(--success-color)';
                copyBtn.style.transform = 'scale(1.1)';
                copyBtn.textContent = 'Copied!';

                setTimeout(() => {
                    copyBtn.style.background = '';
                    copyBtn.style.transform = '';
                    copyBtn.textContent = originalText;
                }, 2000);
            } catch (error) {
                console.error('Failed to copy text:', error);

                // Error animation
                copyBtn.style.background = 'var(--error-color)';
                copyBtn.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    copyBtn.style.background = '';
                    copyBtn.style.transform = '';
                }, 1000);
            }
        });
    }

    // Voice input functionality
    if (speechSupported && voiceInputBtn) {
        voiceInputBtn.addEventListener('click', () => {
            if (isRecording) {
                stopRecording();
            } else {
                startRecording();
            }
        });
    } else if (voiceInputBtn) {
        voiceInputBtn.disabled = true;
        voiceInputBtn.title = 'Speech recognition not supported in this browser';
    }

    function startRecording() {
        if (!recognition || isRecording) return;

        const langCode = sourceLang.value;
        recognition.lang = getSpeechLangCode(langCode);

        recognition.onstart = () => {
            isRecording = true;
            if (voiceInputBtn) {
                voiceInputBtn.classList.add('recording');
                voiceInputBtn.querySelector('.voice-icon').textContent = '⏹️';
                voiceInputBtn.title = 'Stop recording';
            }
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            sourceText.value = transcript;
            sourceText.dispatchEvent(new Event('input'));

            // Auto-translate if text is detected
            if (transcript.trim()) {
                setTimeout(() => {
                    translateBtn.click();
                }, 500);
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            stopRecording();

            let errorMessage = 'Speech recognition failed. ';
            switch (event.error) {
                case 'no-speech':
                    errorMessage += 'No speech detected.';
                    break;
                case 'audio-capture':
                    errorMessage += 'Microphone not accessible.';
                    break;
                case 'not-allowed':
                    errorMessage += 'Microphone permission denied.';
                    break;
                default:
                    errorMessage += 'Please try again.';
            }

            sourceText.placeholder = errorMessage;
            setTimeout(() => {
                sourceText.placeholder = 'Type your text here or click the microphone to speak...';
            }, 3000);
        };

        recognition.onend = () => {
            stopRecording();
        };

        try {
            recognition.start();
        } catch (error) {
            console.error('Failed to start speech recognition:', error);
            stopRecording();
        }
    }

    function stopRecording() {
        if (recognition && isRecording) {
            recognition.stop();
        }
        isRecording = false;
        if (voiceInputBtn) {
            voiceInputBtn.classList.remove('recording');
            voiceInputBtn.querySelector('.voice-icon').textContent = '🎤';
            voiceInputBtn.title = 'Voice input';
        }
    }

    // Voice output functionality
    if (voiceOutputBtn) {
        voiceOutputBtn.addEventListener('click', () => {
            if (isSpeaking) {
                stopSpeaking();
            } else {
                startSpeaking();
            }
        });
    }

    function startSpeaking() {
        const text = targetText.value.trim();
        if (!text || isSpeaking) return;

        // Stop any ongoing speech
        speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        const langCode = targetLang.value;
        utterance.lang = getSpeechLangCode(langCode);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            isSpeaking = true;
            if (voiceOutputBtn) {
                voiceOutputBtn.classList.add('speaking');
                voiceOutputBtn.querySelector('.voice-icon').textContent = '⏹️';
                voiceOutputBtn.title = 'Stop speaking';
            }
        };

        utterance.onend = () => {
            stopSpeaking();
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            stopSpeaking();
        };

        try {
            speechSynthesis.speak(utterance);
        } catch (error) {
            console.error('Failed to start speech synthesis:', error);
            stopSpeaking();
        }
    }

    function stopSpeaking() {
        speechSynthesis.cancel();
        isSpeaking = false;
        if (voiceOutputBtn) {
            voiceOutputBtn.classList.remove('speaking');
            voiceOutputBtn.querySelector('.voice-icon').textContent = '🔊';
            voiceOutputBtn.title = 'Listen to translation';
        }
    }

    // Enable/disable voice output button based on translation
    // Update voice output button state when translation changes
    const updateVoiceOutputState = () => {
        if (voiceOutputBtn && targetText) {
            voiceOutputBtn.disabled = !targetText.value.trim();
        }
    };

    // Add typing animation effect
    if (sourceText) {
        sourceText.addEventListener('input', () => {
            sourceText.style.animation = 'none';
            setTimeout(() => {
                sourceText.style.animation = 'pulse 0.3s ease-out';
            }, 10);
        });
    }

    // Update voice output button when target text changes
    if (targetText) {
        const observer = new MutationObserver(updateVoiceOutputState);
        observer.observe(targetText, { attributes: true, attributeFilter: ['value'] });

        // Also listen for direct value changes
        targetText.addEventListener('input', updateVoiceOutputState);
    }

    // Initial state
    updateVoiceOutputState();
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    populateLanguages();
    setupTranslator();
});
