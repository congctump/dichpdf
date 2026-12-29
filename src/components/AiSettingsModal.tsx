import { useEffect, useState } from 'react';
import { X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AiProvider, AiSettings, ServerCapabilities } from '../types';
import {
  GEMINI_MODEL_PRESETS,
  SOURCE_LANGUAGES,
  TARGET_LANGUAGES,
} from '../utils/constants';

interface AiSettingsModalProps {
  isOpen: boolean;
  settings: AiSettings;
  capabilities: ServerCapabilities | null;
  onSave: (next: AiSettings) => void;
  onClose: () => void;
}

export function AiSettingsModal({
  isOpen,
  settings,
  capabilities,
  onSave,
  onClose,
}: AiSettingsModalProps) {
  const [draft, setDraft] = useState<AiSettings>(settings);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setTestResult(null);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleProviderChange = (provider: AiProvider) => {
    setTestResult(null);
    setDraft((prev) => ({
      ...prev,
      provider,
      modelName:
        provider === 'gemini'
          ? prev.modelName && prev.modelName.startsWith('gemini-')
            ? prev.modelName
            : capabilities?.defaultGeminiModel || 'gemini-helium'
          : prev.provider === 'gemini'
            ? ''
            : prev.modelName,
    }));
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const response = await fetch('/api/ai-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: draft.provider,
          apiUrl: draft.apiUrl,
          modelName: draft.modelName,
        }),
      });
      const rawText = await response.text();
      let data: { ok?: boolean; message?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as { ok?: boolean; message?: string }) : {};
      } catch {
        data = {};
      }
      if (!response.ok || !data.ok) {
        setTestResult({
          ok: false,
          message: data.message || `Không thể kết nối đến endpoint AI (HTTP ${response.status}).`,
        });
      } else {
        setTestResult({
          ok: true,
          message: data.message || 'Kết nối thành công.',
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setTestResult({
        ok: false,
        message: /load failed|failed to fetch/i.test(msg)
          ? 'Mất kết nối hoặc quá thời gian chờ khi kiểm tra endpoint AI.'
          : 'Lỗi mạng khi gọi máy chủ kiểm tra kết nối.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      apiUrl: draft.apiUrl.trim(),
      modelName: draft.modelName.trim() || 'gemini-helium',
      glossary: draft.glossary.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
    >
      <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="ai-settings-title" className="text-base font-semibold text-slate-900">
            Cấu hình AI &amp; Ngôn ngữ dịch
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto workspace-scroll px-6 py-5 space-y-5">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Nguồn AI dịch thuật
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => handleProviderChange('gemini')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  draft.provider === 'gemini'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gemini (Mặc định)
              </button>
              <button
                type="button"
                onClick={() => handleProviderChange('custom')}
                className={`py-2 px-3 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  draft.provider === 'custom'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                API URL tùy chỉnh
              </button>
            </div>
          </div>

          {draft.provider === 'gemini' ? (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="gemini-model-input"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Model Name (Gemini)
                </label>
                <input
                  id="gemini-model-input"
                  type="text"
                  value={draft.modelName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, modelName: e.target.value }))}
                  placeholder="gemini-helium"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                  {GEMINI_MODEL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, modelName: preset.id }))}
                      className={`text-xs underline-offset-2 hover:underline ${
                        draft.modelName === preset.id
                          ? 'text-teal-700 font-medium'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {capabilities?.geminiConfigured
                  ? 'Kết nối Gemini đã sẵn sàng qua máy chủ.'
                  : 'Chưa phát hiện khóa GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập trong Settings > Secrets.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="custom-api-url"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  API URL (tương thích OpenAI Chat Completions)
                </label>
                <input
                  id="custom-api-url"
                  type="url"
                  value={draft.apiUrl}
                  onChange={(e) => setDraft((prev) => ({ ...prev, apiUrl: e.target.value }))}
                  placeholder="https://api.example.com/v1/chat/completions"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Hỗ trợ endpoint HTTPS/HTTP công khai có hỗ trợ đầu vào hình ảnh (vision). Nếu chỉ nhập base URL `/v1`, hệ thống tự nối `/chat/completions`.
                </p>
              </div>
              <div>
                <label
                  htmlFor="custom-model-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Model Name
                </label>
                <input
                  id="custom-model-name"
                  type="text"
                  value={draft.modelName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, modelName: e.target.value }))}
                  placeholder="gpt-4o-mini, qwen2.5-vl-7b-instruct..."
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {capabilities?.customKeyConfigured
                  ? 'Máy chủ đã có sẵn biến CUSTOM_AI_API_KEY và sẽ tự động gửi kèm khi gọi API URL này.'
                  : 'Nếu API URL yêu cầu Bearer token, hãy thêm biến CUSTOM_AI_API_KEY trong Settings > Secrets trên máy chủ.'}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing || (draft.provider === 'custom' && (!draft.apiUrl.trim() || !draft.modelName.trim()))}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Kiểm tra kết nối
            </button>

            {testResult && (
              <div
                className={`flex items-center gap-1.5 text-xs min-w-0 ${
                  testResult.ok ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">{testResult.message}</span>
              </div>
            )}
          </div>

          <hr className="border-slate-200" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="source-lang-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Ngôn ngữ nguồn
              </label>
              <select
                id="source-lang-select"
                value={draft.sourceLang}
                onChange={(e) => setDraft((prev) => ({ ...prev, sourceLang: e.target.value }))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-700"
              >
                {SOURCE_LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="target-lang-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Ngôn ngữ đích
              </label>
              <select
                id="target-lang-select"
                value={draft.targetLang}
                onChange={(e) => setDraft((prev) => ({ ...prev, targetLang: e.target.value }))}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-700"
              >
                {TARGET_LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={draft.includeTextLayer}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, includeTextLayer: e.target.checked }))
              }
              className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span className="text-xs text-slate-600 leading-relaxed">
              Gửi kèm lớp văn bản gốc trích xuất từ PDF (nếu có) để tăng độ chính xác cho công thức, số liệu và thuật ngữ.
            </span>
          </label>

          <div>
            <label
              htmlFor="glossary-textarea"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Ghi chú chuyên ngành / Thuật ngữ cố định (tùy chọn)
            </label>
            <textarea
              id="glossary-textarea"
              value={draft.glossary}
              onChange={(e) => setDraft((prev) => ({ ...prev, glossary: e.target.value }))}
              rows={3}
              placeholder="Ví dụ: Tài liệu y khoa. Giữ nguyên tên thuốc tiếng Anh; dịch 'preload' là 'tiền tải'..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap"
            >
              Lưu cấu hình
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
