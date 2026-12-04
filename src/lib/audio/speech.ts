export interface SpeechInfo {
  supported: boolean;
  ready: boolean;
  hasJapanese: boolean;
  voiceName: string | null;
}
export interface SpeakOptions { rate?: number }
export interface AudioProvider {
  start(): void;
  info(): SpeechInfo;
  subscribe(fn: (info: SpeechInfo) => void): () => void;
  speak(text: string, opts?: SpeakOptions): Promise<void>;
  stop(): void;
}

class JapaneseSpeechProvider implements AudioProvider {
  private voices: SpeechSynthesisVoice[] = [];
  private listeners = new Set<(info: SpeechInfo) => void>();
  private started = false;
  private ready = false;
  private manifest: Record<string, string> = {};
  private manifestRequest: Promise<void> | null = null;
  private audio: HTMLAudioElement | null = null;
  private finish: (() => void) | null = null;
  private generation = 0;

  private pickVoice() {
    const ja = this.voices.filter((v) => v.lang.toLowerCase().startsWith("ja"));
    return ja.find((v) => /google|kyoko|nanami|siri|mei/i.test(v.name)) ?? ja[0] ?? null;
  }

  private loadManifest() {
    if (!this.manifestRequest) {
      this.manifestRequest = fetch("/audio/manifest.json").then(async (response) => {
        if (!response.ok) throw new Error("audio-unavailable");
        this.manifest = await response.json();
      }).catch(() => { this.manifestRequest = null; }).finally(() => {
        this.ready = true;
        this.emit();
      });
    }
    return this.manifestRequest;
  }

  start() {
    if (typeof window === "undefined") return;
    if (this.started) { this.emit(); return; }
    this.started = true;
    if ("speechSynthesis" in window) {
      const load = () => { this.voices = window.speechSynthesis.getVoices(); this.emit(); };
      load();
      window.speechSynthesis.addEventListener("voiceschanged", load);
    }
    void this.loadManifest();
    this.emit();
  }

  info(): SpeechInfo {
    const voice = this.pickVoice();
    return {
      supported: typeof window !== "undefined" && ("Audio" in window || "speechSynthesis" in window),
      ready: this.ready || !!voice,
      hasJapanese: !!voice || Object.keys(this.manifest).length > 0,
      voiceName: voice?.name ?? (Object.keys(this.manifest).length ? "Nanami · audio dự phòng" : null),
    };
  }

  subscribe(fn: (info: SpeechInfo) => void) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }
  private emit() { const info = this.info(); this.listeners.forEach((fn) => fn(info)); }

  async speak(text: string, opts?: SpeakOptions) {
    if (typeof window === "undefined") throw new Error("Trình duyệt chưa hỗ trợ âm thanh.");
    this.start();
    this.stop();
    const generation = this.generation;
    const voice = this.pickVoice();
    if (voice) {
      try {
        await new Promise<void>((resolve, reject) => {
          let settled = false;
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.voice = voice;
          utterance.lang = "ja-JP";
          utterance.rate = opts?.rate ?? 1;
          const timer = setTimeout(() => settle(new Error("voice-timeout")), 90000);
          const settle = (error?: Error) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            utterance.onend = null;
            utterance.onerror = null;
            this.finish = null;
            if (error) reject(error); else resolve();
          };
          this.finish = () => settle();
          utterance.onend = () => settle();
          utterance.onerror = (event) => settle(event.error === "canceled" || event.error === "interrupted" ? undefined : new Error(event.error));
          window.speechSynthesis.speak(utterance);
        });
        return;
      } catch { if (generation !== this.generation) return; }
    }
    await this.loadManifest();
    if (generation !== this.generation) return;
    const url = this.manifest[text.trim()];
    if (!url) throw new Error("Chưa có âm thanh cho câu này. Thử tải lại hoặc cài giọng tiếng Nhật nhé.");
    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const audio = new Audio(url);
      this.audio = audio;
      audio.playbackRate = opts?.rate ?? 1;
      const settle = (error?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        audio.onended = null;
        audio.onerror = null;
        this.audio = null;
        this.finish = null;
        if (error) reject(error); else resolve();
      };
      const timer = setTimeout(() => { audio.pause(); settle(new Error("Tải âm thanh quá lâu. Thử lại nhé.")); }, 90000);
      this.finish = () => settle();
      audio.onended = () => settle();
      audio.onerror = () => settle(new Error("Chưa tải được âm thanh. Kiểm tra kết nối rồi thử lại nhé."));
      void audio.play().catch(() => settle(new Error("Chưa phát được âm thanh. Bấm nghe để thử lại nhé.")));
    });
  }

  stop() {
    this.generation++;
    this.audio?.pause();
    this.finish?.();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }
}

export const speech: AudioProvider = new JapaneseSpeechProvider();
