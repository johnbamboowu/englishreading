// 语音 API - 讯飞语音听写（实时流式）+ 浏览器语音合成
// 支持：手动录音模式 + Live 自动对话模式

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
}

// 从后端获取讯飞鉴权 URL
async function getAuthUrl(): Promise<{ url: string; appId: string }> {
  const res = await fetch("/api/speech");
  if (!res.ok) throw new Error("获取语音服务鉴权失败");
  return res.json();
}

// PCM float32 → base64（分块避免栈溢出）
function pcmToBase64(samples: Float32Array): string {
  const int16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const blockSize = 8192;
  for (let i = 0; i < bytes.length; i += blockSize) {
    const slice = bytes.subarray(i, Math.min(i + blockSize, bytes.length));
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return btoa(binary);
}

// 计算 PCM 音量（RMS）
function getRms(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}

// ==================== 流式识别器 ====================

export interface StreamRecognizer {
  start: () => Promise<void>;
  stop: () => Promise<SpeechRecognitionResult>;
}

export function createStreamRecognizer(): StreamRecognizer {
  let audioCtx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let ws: WebSocket | null = null;
  let fullText = "";
  let appId = "";
  let stopped = false;

  return {
    start: async () => {
      fullText = "";
      stopped = false;

      const auth = await getAuthUrl();
      appId = auth.appId;

      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      audioCtx = new AudioContext({ sampleRate: 16000 });
      const source = audioCtx.createMediaStreamSource(stream);

      const bufferSize = 4096;
      const processor = audioCtx.createScriptProcessor(bufferSize, 1, 1);
      let isFirst = true;

      processor.onaudioprocess = (e) => {
        if (stopped || !ws || ws.readyState !== WebSocket.OPEN) return;

        const pcm = e.inputBuffer.getChannelData(0);
        const base64 = pcmToBase64(pcm);

        ws.send(
          JSON.stringify({
            common: { app_id: appId },
            business: {
              language: "en_us",
              domain: "iat",
              accent: "mandarin",
              vad_eos: 3000,
            },
            data: {
              status: isFirst ? 0 : 1,
              format: "audio/L16;rate=16000",
              encoding: "raw",
              audio: base64,
            },
          })
        );
        isFirst = false;
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);

      return new Promise<void>((resolve, reject) => {
        ws = new WebSocket(auth.url);

        ws.onopen = () => {
          resolve();
        };

        ws.onmessage = (evt) => {
          const resp = JSON.parse(evt.data);
          if (resp.code !== 0) return;

          const data = resp.data?.result;
          if (data?.ws) {
            for (const item of data.ws) {
              for (const w of item.cw) {
                fullText += w.w;
              }
            }
          }
        };

        ws.onerror = () => {
          reject(new Error("WebSocket 连接失败"));
        };

        (ws as any)._processor = processor;
      });
    },

    stop: () => {
      stopped = true;

      return new Promise<SpeechRecognitionResult>((resolve, reject) => {
        if (!ws) {
          reject(new Error("未开始录音"));
          return;
        }

        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              common: { app_id: appId },
              business: { language: "en_us", domain: "iat" },
              data: {
                status: 2,
                format: "audio/L16;rate=16000",
                encoding: "raw",
                audio: "",
              },
            })
          );
        }

        ws.onmessage = (evt) => {
          const resp = JSON.parse(evt.data);
          if (resp.code !== 0) {
            ws?.close();
            reject(new Error(`讯飞识别错误(${resp.code}): ${resp.message}`));
            return;
          }

          const data = resp.data?.result;
          if (data?.ws) {
            for (const item of data.ws) {
              for (const w of item.cw) {
                fullText += w.w;
              }
            }
          }

          if (data?.status === 2) {
            const processor = (ws as any)._processor;
            processor?.disconnect();
            ws!.close();
            stream?.getTracks().forEach((t) => t.stop());
            audioCtx?.close();
            audioCtx = null;
            stream = null;
            ws = null;

            resolve({ transcript: fullText, confidence: 1 });
          }
        };

        setTimeout(() => {
          if (ws) {
            ws.close();
            stream?.getTracks().forEach((t) => t.stop());
            audioCtx?.close();
            resolve({ transcript: fullText, confidence: 0.8 });
          }
        }, 3000);
      });
    },
  };
}

// ==================== Live 对话模式 ====================
// 自动流程：朗读问题 → 等用户说话 → 自动停止 → 评分 → 语音反馈 → 下一题

export type LiveState =
  | "idle"           // 等待开始
  | "asking"         // 正在朗读问题
  | "waiting"        // 等待用户开口（静音检测）
  | "listening"      // 用户正在说话
  | "recognizing"    // 识别中
  | "feedback"       // 语音反馈中
  | "done";          // 全部完成

export interface LiveController {
  start: () => Promise<void>;
  stop: () => void;
  onStateChange: (cb: (state: LiveState) => void) => void;
  onResult: (cb: (result: { question: string; answer: string; correct: boolean; score: number; total: number }) => void) => void;
}

export function createLiveController(
  questions: { question: string; answerKeywords: string[]; chineseHint: string }[],
  evaluateFn: (q: { answerKeywords: string[] }, answer: string) => { isCorrect: boolean; feedback: string }
): LiveController {
  let stateCbs: ((s: LiveState) => void)[] = [];
  let resultCbs: ((r: { question: string; answer: string; correct: boolean; score: number; total: number }) => void)[] = [];
  let aborted = false;
  let activeStream: MediaStream | null = null as MediaStream | null;

  const setState = (s: LiveState) => stateCbs.forEach((cb) => cb(s));
  const emitResult = (r: { question: string; answer: string; correct: boolean; score: number; total: number }) =>
    resultCbs.forEach((cb) => cb(r));

  return {
    onStateChange: (cb) => stateCbs.push(cb),
    onResult: (cb) => resultCbs.push(cb),

    stop: () => {
      aborted = true;
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
      window.speechSynthesis?.cancel();
      setState("idle");
    },

    start: async () => {
      aborted = false;
      let score = 0;

      for (let i = 0; i < questions.length; i++) {
        if (aborted) return;

        const q = questions[i];

        // 1. 朗读问题
        setState("asking");
        await speak(q.question, "en-US", 0.8);
        if (aborted) return;

        // 2. 开启麦克风，实时流式识别 + VAD
        setState("waiting");

        const recognizer = createStreamRecognizer();
        await recognizer.start();
        if (aborted) return;

        // 3. VAD：检测用户开始说话 + 说完静音后自动停止
        const result = await runWithVad(recognizer, (s) => {
          if (!aborted) setState(s);
        });
        if (aborted) return;

        // 4. 评分
        setState("recognizing");
        const evaluation = evaluateFn(q, result.transcript);
        if (evaluation.isCorrect) score++;

        emitResult({
          question: q.question,
          answer: result.transcript,
          correct: evaluation.isCorrect,
          score,
          total: questions.length,
        });

        // 5. 语音反馈
        if (aborted) return;
        setState("feedback");
        const feedbackText = evaluation.isCorrect
          ? "Great job! That's correct!"
          : `Not quite. The answer is: ${q.answerKeywords[0]}`;
        await speak(feedbackText, "en-US", 0.9);

        // 6. 题间停顿
        await new Promise((r) => setTimeout(r, 800));
      }

      if (!aborted) {
        setState("done");
      }
    },
  };
}

// VAD 包装器：检测用户开口 → 说完后自动停止
function runWithVad(
  recognizer: StreamRecognizer,
  onState: (s: LiveState) => void
): Promise<SpeechRecognitionResult> {
  return new Promise(async (resolve, reject) => {
    let silenceStart = 0;
    let hasSpeech = false;
    const SILENCE_TIMEOUT = 2000; // 静音 2 秒后自动停止
    const SPEECH_THRESHOLD = 0.015; // 音量阈值
    const MAX_DURATION = 15000; // 最长 15 秒

    // 开一个独立的 AudioContext 做 VAD 音量检测
    const vadStream = await navigator.mediaDevices.getUserMedia({
      audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });

    const vadCtx = new AudioContext({ sampleRate: 16000 });
    const source = vadCtx.createMediaStreamSource(vadStream);
    const processor = vadCtx.createScriptProcessor(2048, 1, 1);

    const startTime = Date.now();

    processor.onaudioprocess = (e) => {
      const pcm = e.inputBuffer.getChannelData(0);
      const rms = getRms(pcm);

      if (rms > SPEECH_THRESHOLD) {
        if (!hasSpeech) {
          hasSpeech = true;
          onState("listening");
        }
        silenceStart = 0;
      } else if (hasSpeech) {
        if (silenceStart === 0) silenceStart = Date.now();
        if (Date.now() - silenceStart > SILENCE_TIMEOUT) {
          // 用户说完了，自动停止
          cleanup();
          recognizer.stop().then(resolve).catch(reject);
        }
      }

      // 超时保护
      if (Date.now() - startTime > MAX_DURATION) {
        cleanup();
        recognizer.stop().then(resolve).catch(reject);
      }
    };

    source.connect(processor);
    processor.connect(vadCtx.destination);

    const cleanup = () => {
      processor.disconnect();
      source.disconnect();
      vadStream.getTracks().forEach((t) => t.stop());
      vadCtx.close();
    };
  });
}

// ==================== 语音合成（浏览器原生）====================

export function speak(
  text: string,
  lang: string = "en-US",
  rate: number = 0.85
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error("浏览器不支持语音合成"));
      return;
    }

    // 先取消之前可能未完成的朗读
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error("语音合成失败"));
    window.speechSynthesis.speak(utterance);
  });
}
