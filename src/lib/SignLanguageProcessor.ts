import { SignDefinition } from './types';
import { getSign } from './SignDictionary';

export class SignLanguageProcessor {
    private language: string;

    constructor(language: string = 'ASL') {
        this.language = language;
    }

    setLanguage(language: string) {
        this.language = language;
    }

    // Normalizes text "hwllo" -> "hello" (Basic placeholder for now)
    normalizeText(text: string): string {
        return text.trim().toLowerCase();
    }

    // Translates English Text to Sign Glosses (Simplified)
    // "What is your name" -> ["YOU", "NAME", "WHAT"]
    process(text: string): SignDefinition[] {
        const normalized = this.normalizeText(text);
        const words = normalized.split(/\s+/);
        const signs: SignDefinition[] = [];

        words.forEach(word => {
            // 1. Check Dictionary for whole word
            const sign = getSign(word);
            if (sign) {
                signs.push(sign);
            } else {
                // 2. Fingerspell if not found
                for (const char of word) {
                    const letterSign = getSign(char);
                    if (letterSign) {
                        signs.push(letterSign);
                    }
                    // Handle missing letters if needed
                }
            }
        });

        return signs;
    }
}
