import React, { useState, useEffect, useRef } from 'react';
import { NeoButton, NeoCard, NeoBadge } from '../components/NeoUI';
import { 
  Send, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  ArrowRight, 
  RotateCcw, 
  Radio, 
  Zap,
  Volume2,
  Maximize2,
  X
} from 'lucide-react';

export function ChatRoom({
  currentUsername = 'You',
  partnerUsername = 'Stranger',
  messages,
  isSearching,
  isMatched,
  commonTags,
  strangerTyping,
  onSendMessage,
  onSendImage,
  onTyping,
  onStopTyping,
  onNextMatch,
  onLeave,
  voiceHook
}) {
  const [inputText, setInputText] = useState('');
  const [selectedImagePreview, setSelectedImagePreview] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const {
    isVoiceActive,
    isMuted,
    peerSpeaking,
    voiceError,
    isCalling,
    incomingCall,
    cooldownSeconds,
    requestVoice,
    acceptVoice,
    declineVoice,
    toggleMute,
    stopVoice
  } = voiceHook;

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, strangerTyping]);

  // Handle Double ESC to skip
  useEffect(() => {
    let lastEsc = 0;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const now = Date.now();
        if (now - lastEsc < 500) {
          onNextMatch();
        } else {
          lastEsc = now;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNextMatch]);

  // Focus input automatically on match
  useEffect(() => {
    if (isMatched) {
      inputRef.current?.focus();
    }
  }, [isMatched]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    // Notify server of typing
    onTyping();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      onStopTyping();
    }, 1500);
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (selectedImagePreview) {
      onSendImage(selectedImagePreview);
      setSelectedImagePreview(null);
    }
    if (inputText.trim()) {
      onSendMessage(inputText.trim());
      setInputText('');
      onStopTyping();
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size exceeds 5MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      setSelectedImagePreview(loadEvt.target.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-2 sm:py-3 flex flex-col flex-1 h-full min-h-0 overflow-hidden">
      {voiceError && (
        <div className="bg-neo-accent text-white p-1.5 sm:p-2 mb-2 font-bold text-xs neo-border text-center">
          ⚠️ {voiceError}
        </div>
      )}

      {/* Messages Stream Feed */}
      <div className="flex-1 bg-white neo-border neo-shadow-sm sm:neo-shadow p-3 sm:p-4 overflow-y-auto flex flex-col gap-2 sm:gap-3 relative min-h-0">
        {/* Prominent Centered Connection Highlight Banner (Scaled for phone) */}
        {isMatched && (
          <div className="w-full max-w-md sm:max-w-xl mx-auto my-1.5 sm:my-3 text-center select-none">
            <div className="bg-neo-secondary border-3 sm:border-4 border-black p-2.5 sm:p-4 neo-shadow-sm sm:neo-shadow-lg rotate-[-1deg]">
              <div className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-800 mb-0.5 sm:mb-1 flex items-center justify-center gap-1">
                <Zap className="h-3.5 w-3.5 fill-black" />
                YOU ARE NOW CONNECTED WITH
                <Zap className="h-3.5 w-3.5 fill-black" />
              </div>
              <div className="text-xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight text-black bg-white neo-border border-2 sm:border-4 py-1 sm:py-2 px-3 sm:px-4 inline-block my-1 shadow-[3px_3px_0px_0px_#FF6B6B]">
                {partnerUsername}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-neutral-700 mt-0.5 uppercase">
                Say hi and start chatting! 💬
              </div>
            </div>
          </div>
        )}

        {/* Searching Status Overlay */}
        {isSearching && (
          <div className="my-auto flex flex-col items-center justify-center gap-3 py-12">
            <div className="w-16 h-16 bg-neo-secondary neo-border neo-shadow flex items-center justify-center animate-spin-slow">
              <Radio className="h-8 w-8 stroke-[3px]" />
            </div>
            <div className="font-black text-lg sm:text-xl uppercase tracking-wider text-center">
              SEARCHING FOR A MATCH...
            </div>
            <div className="text-xs font-bold text-neutral-500">
              Matching you with someone based on your interests or at random.
            </div>
          </div>
        )}

        {/* Message Items */}
        {messages.map((msg) => {
          const isYou = msg.sender === 'you';
          const isSystem = msg.sender === 'system';

          if (isSystem) {
            return (
              <div key={msg.id} className="text-center my-2">
                <span className="inline-block bg-neutral-200 neo-border border-2 px-3 py-1 text-xs font-bold uppercase text-neutral-800">
                  {msg.text}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${
                isYou ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div className="text-[10px] font-black uppercase text-neutral-500 mb-1 px-1">
                {isYou ? currentUsername : (msg.senderUsername || partnerUsername)}
              </div>

              <div
                className={`p-3 neo-border neo-shadow-sm font-bold text-sm sm:text-base break-words ${
                  isYou ? 'bg-neo-secondary text-neo-ink' : 'bg-white text-neo-ink'
                }`}
              >
                {/* Text Payload */}
                {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}

                {/* Image Payload */}
                {msg.image && (
                  <div className="relative mt-2 group cursor-pointer" onClick={() => setLightboxImage(msg.image)}>
                    <img
                      src={msg.image}
                      alt="Attachment"
                      className="max-h-60 sm:max-h-80 w-auto object-contain neo-border border-2 bg-black/5"
                    />
                    <div className="absolute top-2 right-2 bg-black/70 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="h-4 w-4" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Stranger Typing Indicator */}
        {strangerTyping && (
          <div className="self-start flex items-center gap-2 bg-neutral-100 px-3 py-1.5 neo-border border-2">
            <span className="font-bold text-xs uppercase text-neutral-600">
              {partnerUsername.toUpperCase()} IS TYPING
            </span>
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 bg-black rounded-full animate-bounce"></span>
              <span className="h-1.5 w-1.5 bg-black rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="h-1.5 w-1.5 bg-black rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview Thumbnail Before Sending */}
      {selectedImagePreview && (
        <div className="bg-neo-secondary p-2 neo-border flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <img src={selectedImagePreview} alt="Preview" className="h-12 w-12 object-cover neo-border border-2" />
            <span className="font-black text-xs uppercase">PHOTO READY TO SEND</span>
          </div>
          <button
            onClick={() => setSelectedImagePreview(null)}
            className="p-1 bg-white hover:bg-neo-accent hover:text-white neo-border border-2 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Bottom Bar: If disconnected (not matched and not searching), show big 'Find New Chat' button */}
      {!isMatched && !isSearching ? (
        <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
          <NeoButton
            type="button"
            variant="accent"
            size="lg"
            onClick={onNextMatch}
            className="flex-1 h-12 sm:h-14 text-base sm:text-lg font-black tracking-wider flex items-center justify-center gap-2 shadow-neo"
          >
            <RotateCcw className="h-5 w-5 stroke-[3px]" />
            <span>FIND NEW CHAT</span>
          </NeoButton>
        </div>
      ) : (
        /* Active Chat & Input Bar when matched or searching */
        <form onSubmit={handleSend} className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            className="hidden"
          />

          {/* Skip / Next Stranger Button (Only visible when matched) */}
          {isMatched && (
            <NeoButton
              type="button"
              variant="accent"
              size="sm"
              onClick={onNextMatch}
              className="h-11 sm:h-12 px-2.5 sm:px-4 font-black text-xs sm:text-sm flex items-center gap-1 flex-shrink-0"
              title="Press ESC twice or click to skip to next stranger"
            >
              <RotateCcw className="h-4 w-4 stroke-[3px]" />
              <span className="hidden xs:inline sm:inline">NEXT</span>
            </NeoButton>
          )}

          {/* P2P Voice Toggle */}
          {isMatched && (
            !isVoiceActive ? (
              <button
                type="button"
                onClick={requestVoice}
                disabled={isCalling || cooldownSeconds > 0}
                className={`h-11 sm:h-12 w-11 sm:w-12 flex-shrink-0 bg-white hover:bg-neo-secondary neo-border neo-shadow-sm flex items-center justify-center cursor-pointer neo-press relative disabled:opacity-50 disabled:cursor-not-allowed ${
                  isCalling ? 'bg-neo-secondary animate-pulse' : ''
                }`}
                title={
                  cooldownSeconds > 0 
                    ? `Voice chat declined. Please wait ${cooldownSeconds}s` 
                    : isCalling 
                    ? "Waiting for stranger to accept voice..." 
                    : "Request Direct P2P Voice Call"
                }
              >
                <Mic className={`h-5 w-5 stroke-[2.5px] ${isCalling ? 'text-neo-accent' : ''}`} />
                {cooldownSeconds > 0 && (
                  <span className="absolute -top-2 -right-2 bg-neo-accent text-white font-black text-[9px] px-1 py-0.2 neo-border border rounded-full">
                    {cooldownSeconds}s
                  </span>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-1 bg-neo-canvas p-0.5 sm:p-1 neo-border flex-shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`h-9 sm:h-10 w-9 sm:w-10 neo-border border-2 flex items-center justify-center cursor-pointer ${
                    isMuted ? 'bg-neo-accent text-white' : 'bg-neo-secondary text-black'
                  }`}
                  title={isMuted ? "Unmute Mic" : "Mute Mic"}
                >
                  {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                {peerSpeaking && (
                  <div className="p-1 bg-[#10B981] neo-border border animate-bounce">
                    <Volume2 className="h-3 w-3 text-black" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={stopVoice}
                  className="p-1 bg-white hover:bg-neutral-200 neo-border border cursor-pointer"
                  title="End Voice Call"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )
          )}

          {/* Image upload button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!isMatched}
            className="h-11 sm:h-12 w-11 sm:w-12 flex-shrink-0 bg-white hover:bg-neo-muted neo-border neo-shadow-sm flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer neo-press"
            title="Send Picture"
          >
            <ImageIcon className="h-5 w-5 stroke-[2.5px]" />
          </button>

          {/* Text Input */}
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={isMatched ? `Message ${partnerUsername}...` : "Searching for someone..."}
            disabled={!isMatched}
            className="flex-1 min-w-0 h-11 sm:h-12 px-3 sm:px-4 font-bold text-sm sm:text-base bg-white neo-border placeholder:text-black/40 focus:bg-neo-secondary focus:outline-none focus:shadow-neo-sm disabled:opacity-50 transition-colors"
          />

          {/* Send Button */}
          <NeoButton
            type="submit"
            variant="secondary"
            size="icon"
            disabled={!isMatched || (!inputText.trim() && !selectedImagePreview)}
            className="h-11 sm:h-12 w-11 sm:w-12 flex-shrink-0"
            title="Send Message"
          >
            <Send className="h-4 sm:h-5 w-4 sm:w-5 stroke-[2.5px]" />
          </NeoButton>
        </form>
      )}

      {/* Incoming Voice Call Modal / Toast */}
      {incomingCall && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white neo-border-2 border-4 border-black p-5 sm:p-6 neo-shadow-xl max-w-md w-full text-center">
            <div className="w-14 h-14 mx-auto bg-neo-secondary neo-border flex items-center justify-center mb-3 animate-bounce">
              <Mic className="h-8 w-8 stroke-[3px]" />
            </div>
            <h3 className="font-black text-xl uppercase tracking-tight">VOICE CALL INVITATION</h3>
            <p className="font-bold text-sm text-neutral-700 mt-1 mb-4">
              <span className="bg-neo-secondary px-1 neo-border border-2">{partnerUsername}</span> wants to start a voice call with you.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={declineVoice}
                className="w-1/2 h-12 bg-neutral-200 hover:bg-neutral-300 neo-border font-black text-xs uppercase cursor-pointer"
              >
                DECLINE
              </button>
              <NeoButton
                variant="accent"
                size="md"
                onClick={acceptVoice}
                className="w-1/2 h-12 text-sm font-black uppercase bg-[#10B981] hover:bg-[#059669] text-white"
              >
                ACCEPT
              </NeoButton>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-white p-2 neo-border neo-shadow-xl" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-4 -right-4 bg-neo-accent text-white p-2 neo-border shadow-neo font-black cursor-pointer"
            >
              <X className="h-6 w-6 stroke-[3px]" />
            </button>
            <img src={lightboxImage} alt="Enlarged" className="max-h-[80vh] w-auto object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
