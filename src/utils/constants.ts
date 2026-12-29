import type { AiSettings } from '../types';

export const SETTINGS_STORAGE_KEY = 'dich_pdf_ai_settings_v1';

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'gemini',
  apiUrl: '',
  modelName: 'gemini-helium',
  sourceLang: 'auto',
  targetLang: 'Tiếng Việt',
  glossary: '',
  includeTextLayer: true,
};

export const GEMINI_MODEL_PRESETS = [
  { id: 'gemini-helium', label: 'gemini-helium (Nhanh, mặc định)' },
  { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Siêu nhẹ)' },
];

export const SOURCE_LANGUAGES = [
  { value: 'auto', label: 'Tự phát hiện' },
  { value: 'English', label: 'Tiếng Anh' },
  { value: 'Japanese', label: 'Tiếng Nhật' },
  { value: 'Korean', label: 'Tiếng Hàn' },
  { value: 'Chinese', label: 'Tiếng Trung' },
  { value: 'French', label: 'Tiếng Pháp' },
  { value: 'German', label: 'Tiếng Đức' },
  { value: 'Russian', label: 'Tiếng Nga' },
  { value: 'Spanish', label: 'Tiếng Tây Ban Nha' },
];

export const TARGET_LANGUAGES = [
  { value: 'Tiếng Việt', label: 'Tiếng Việt' },
  { value: 'Tiếng Anh (English)', label: 'Tiếng Anh' },
  { value: 'Tiếng Nhật (Japanese)', label: 'Tiếng Nhật' },
  { value: 'Tiếng Hàn (Korean)', label: 'Tiếng Hàn' },
  { value: 'Tiếng Trung Giản thể (Simplified Chinese)', label: 'Tiếng Trung' },
  { value: 'Tiếng Pháp (French)', label: 'Tiếng Pháp' },
];

export function loadSavedSettings(): AiSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AI_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AiSettings>;
    return {
      provider: parsed.provider === 'custom' ? 'custom' : 'gemini',
      apiUrl: typeof parsed.apiUrl === 'string' ? parsed.apiUrl : '',
      modelName:
        typeof parsed.modelName === 'string' && parsed.modelName.trim()
          ? parsed.modelName.trim()
          : DEFAULT_AI_SETTINGS.modelName,
      sourceLang:
        typeof parsed.sourceLang === 'string' ? parsed.sourceLang : DEFAULT_AI_SETTINGS.sourceLang,
      targetLang:
        typeof parsed.targetLang === 'string' ? parsed.targetLang : DEFAULT_AI_SETTINGS.targetLang,
      glossary: typeof parsed.glossary === 'string' ? parsed.glossary : '',
      includeTextLayer:
        typeof parsed.includeTextLayer === 'boolean'
          ? parsed.includeTextLayer
          : DEFAULT_AI_SETTINGS.includeTextLayer,
    };
  } catch {
    return { ...DEFAULT_AI_SETTINGS };
  }
}

export function saveSettings(settings: AiSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
