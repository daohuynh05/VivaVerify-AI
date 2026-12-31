"use client";

import * as React from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

export function useVoiceViva(onTranscriptAppend: (text: string) => void) {
  const [ttsEnabled, setTtsEnabled] = React.useState(true);
  const [isListening, setIsListening] = React.useState(false);
  const [voiceNotice, setVoiceNotice] = React.useState("");
  const recognitionRef = React.useRef<SpeechRecognitionInstance | null>(null);
  const callbackRef = React.useRef(onTranscriptAppend);

  React.useEffect(() => {
    callbackRef.current = onTranscriptAppend;
  }, [onTranscriptAppend]);

  const speak = React.useCallback(
    (text: string) => {
      if (!ttsEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "vi-VN";
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    },
    [ttsEnabled]
  );

  const stopSpeaking = React.useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const stopListening = React.useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const toggleListening = React.useCallback(() => {
    setVoiceNotice("");
    if (typeof window === "undefined") return;
    if (isListening) {
      stopListening();
      return;
    }

    const w = window as WindowWithSpeech;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice("Trình duyệt hiện tại không hỗ trợ nhận dạng giọng nói trực tiếp; bạn hãy gõ câu trả lời vào ô bên dưới.");
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "vi-VN";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let finalChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalChunk += event.results[i][0].transcript + " ";
          }
        }
        if (finalChunk.trim()) {
          callbackRef.current(finalChunk.trim());
        }
      };
      rec.onerror = () => {
        setVoiceNotice("Không thu được tín hiệu micro. Bạn có thể tiếp tục gõ câu trả lời trực tiếp.");
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setVoiceNotice("Không khởi chạy được micro trên trình duyệt này. Vui lòng gõ câu trả lời.");
      setIsListening(false);
    }
  }, [isListening, stopListening]);

  React.useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  return {
    ttsEnabled,
    setTtsEnabled,
    isListening,
    voiceNotice,
    speak,
    stopSpeaking,
    toggleListening,
    stopListening,
  };
}
