import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface TranslateResult {
    translatedText: string;
    fromCache: boolean;
}

@Injectable()
export class TranslationService {
    private readonly logger = new Logger(TranslationService.name);

    private readonly baseUrl: string;
    private readonly apiKey: string;

    constructor(private readonly configService: ConfigService) {
        this.baseUrl = this.configService.get<string>(
            'LIBRETRANSLATE_URL',
            'https://libretranslate.com',
        );
        this.apiKey = this.configService.get<string>('LIBRETRANSLATE_API_KEY', '');
    }

    async translate(
        text: string,
        targetLang: string,
        sourceLang = 'es',
        format: 'text' | 'html' = 'text',
    ): Promise<string> {
        const payload: Record<string, string> = {
            q: text,
            source: sourceLang,
            target: targetLang,
            format,
        };

        if (this.apiKey) {
            payload.api_key = this.apiKey;
        }

        const url = `${this.baseUrl.replace(/\/+$/, '')}/translate`;
        const maxAttempts = 3

        const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms))

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const { data } = await axios.post<any>(
                    url,
                    payload,
                    {
                        timeout: 30000,
                        headers: { 'Content-Type': 'application/json' },
                    },
                )

                // Response can be an object with translatedText or a plain string.
                if (typeof data === 'string') return data
                if (data && typeof data.translatedText === 'string') return data.translatedText
                if (data && typeof data.translated_text === 'string') return data.translated_text

                this.logger.warn(`Unexpected translate response for text length ${text?.length ?? 0}: ${JSON.stringify(data)}`)
                throw new Error('Invalid response from translation API')
            } catch (err) {
                const error = err as any
                // If we have attempts left, wait and retry (useful while models download at startup)
                if (attempt < maxAttempts) {
                    this.logger.debug(`Translate attempt ${attempt} failed, retrying... (${error?.message ?? error})`)
                    await sleep(500 * attempt)
                    continue
                }

                const details = error?.response?.data ?? error?.message ?? error
                this.logger.warn(`LibreTranslate request failed: ${JSON.stringify(details)}`)
                throw new Error(`Translation failed: ${JSON.stringify(details)}`)
            }
        }
        // Should never reach here
        throw new Error('Translation failed: unknown error')
    }
}