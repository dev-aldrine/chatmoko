import React, { useState } from 'react';
import { NeoButton, NeoCard, NeoInput } from '../components/NeoUI';
import { Zap, ShieldAlert, ArrowRight, Radio, User, Dice5 } from 'lucide-react';

const PREMADE_NAMES = [
  'Flyingbutiki',
  'MahiligSaMalaki',
  'Kikiam',
  'HotPandesal',
  'nevergrowold',
  'BilatLover',
  'mabahongkilikili',
  'amoypaa',
  'kilikililover',
  'utotnatahimik'
];

export function Lobby({ onStartChat, isConnecting, onlineCount }) {
  const [username, setUsername] = useState(() => {
    return PREMADE_NAMES[Math.floor(Math.random() * PREMADE_NAMES.length)];
  });
  const [showTOC, setShowTOC] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);

  const handleOpenTOC = () => {
    setShowTOC(true);
  };

  const handleConfirmTOC = () => {
    if (ageConfirmed && termsAgreed) {
      setShowTOC(false);
      onStartChat([], username);
    }
  };

  const randomizeUsername = () => {
    const randomName = PREMADE_NAMES[Math.floor(Math.random() * PREMADE_NAMES.length)];
    setUsername(randomName);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center gap-8">
      {/* Hero Sticker Headline */}
      <div className="text-center relative flex flex-col items-center">
        <div className="relative mb-2">
          <img
            src="/logo.png"
            alt="Moko Mascot"
            className="h-20 w-20 sm:h-24 sm:w-24 object-contain neo-border-2 border-4 border-black neo-shadow rotate-[-4deg] bg-[#FFD93D] hover:rotate-6 transition-transform cursor-pointer"
          />
        </div>

        <div className="inline-block bg-neo-secondary px-4 py-1.5 neo-border neo-shadow-sm rotate-[-3deg] mb-3">
          <span className="font-black text-xs sm:text-sm uppercase tracking-widest flex items-center gap-1.5">
            <Zap className="h-4 w-4 fill-black" />
            INSTANT RANDOM MATCHING
          </span>
        </div>

        <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter uppercase leading-[0.9] select-none">
          TALK TO <span className="bg-neo-accent text-white px-2 neo-border inline-block rotate-1 shadow-neo">STRANGERS</span>
        </h1>
        <p className="mt-4 font-bold text-base sm:text-xl text-neutral-800 max-w-xl mx-auto">
          Pwede magtanong? Chatmoko?
        </p>
      </div>

      {/* Main Action Box */}
      <NeoCard variant="white" shadow="lg" className="w-full max-w-2xl bg-white border-4 border-black">
        <div className="flex flex-col gap-6">
          {/* Username Section */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="font-black text-sm sm:text-base uppercase tracking-wider flex items-center gap-2">
                <User className="h-5 w-5 stroke-[3px]" />
                YOUR CHAT NICKNAME
              </label>
              <span className="text-xs font-bold text-neutral-500 uppercase">Visible to strangers</span>
            </div>

            <div className="flex gap-2">
              <NeoInput
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your nickname..."
                className="h-12 text-sm sm:text-base font-black uppercase"
                maxLength={20}
              />
              <button
                type="button"
                onClick={randomizeUsername}
                className="h-12 px-3 sm:px-4 bg-white hover:bg-neo-secondary neo-border font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer neo-press"
                title="Generate Random Nickname"
              >
                <Dice5 className="h-5 w-5 stroke-[2.5px]" />
                <span className="hidden sm:inline">RANDOM</span>
              </button>
            </div>
          </div>

          {/* Big Start Button */}
          <NeoButton
            variant="accent"
            size="lg"
            className="w-full h-14 sm:h-20 text-lg sm:text-2xl font-black tracking-wider sm:tracking-widest bg-neo-accent hover:bg-[#ff4d4d] flex items-center justify-center gap-2 sm:gap-3 neo-shadow sm:neo-shadow-lg"
            onClick={handleOpenTOC}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <span className="flex items-center gap-2">
                <Radio className="h-5 w-5 sm:h-6 sm:w-6 animate-spin" />
                CONNECTING...
              </span>
            ) : (
              <>
                <Zap className="h-5 w-5 sm:h-7 sm:w-7 fill-white stroke-[3px]" />
                <span>START CHATTING</span>
                <ArrowRight className="h-5 w-5 sm:h-7 sm:w-7 stroke-[3px]" />
              </>
            )}
          </NeoButton>
        </div>
      </NeoCard>

      {/* Safety Notice */}
      <div className="text-center font-bold text-xs text-neutral-500 max-w-md">
        ⚠️ Please be respectful. Do not share sensitive personal information or passwords with strangers.
      </div>

      {/* Terms & Conditions (TOC) Modal */}
      {showTOC && (
        <div 
          className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="relative w-full max-w-2xl bg-white neo-border-2 border-4 border-black neo-shadow-xl p-5 sm:p-7 my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-4 border-black pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-neo-secondary neo-border border-2">
                  <ShieldAlert className="h-6 w-6 stroke-[3px] text-black" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                    TERMS & COMMUNITY RULES
                  </h2>
                  <span className="text-xs font-bold text-neutral-600 uppercase">
                    Read carefully before proceeding to ChatMoko
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowTOC(false)}
                className="p-1.5 bg-white hover:bg-neo-accent hover:text-white neo-border border-2 font-black transition-colors"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Terms Content */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-xs sm:text-sm font-bold text-neutral-800 leading-relaxed bg-neo-canvas p-4 neo-border border-2">
              <section>
                <h3 className="font-black text-sm sm:text-base uppercase bg-neo-secondary px-2 py-0.5 neo-border border-2 inline-block mb-1">
                  1. What is ChatMoko
                </h3>
                <p>
                  ChatMoko is a free, anonymous social platform designed for adults and students (aged 18 and above) in the Philippines and worldwide to connect, chat, share experiences, and make friends. Use of this platform is entirely voluntary.
                </p>
              </section>

              <section>
                <h3 className="font-black text-sm sm:text-base uppercase bg-neo-accent text-white px-2 py-0.5 neo-border border-2 inline-block mb-1">
                  2. Terms of Use & User Conduct
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 mt-1">
                  <li><strong>Age Requirement:</strong> You must be at least 18 years old to access or use ChatMoko.</li>
                  <li><strong>Sole Responsibility:</strong> You are solely and exclusively responsible for your interactions, behavior, messages, audio transmissions, and any images shared on ChatMoko.</li>
                  <li><strong>Prohibited Content:</strong> You strictly agree NOT to transmit, upload, or broadcast any illegal, CSAM, non-consensual sexual content, harmful, abusive, harassing, defamatory, vulgar, obscene, hateful, threatening, or otherwise unlawful material.</li>
                  <li><strong>No Impersonation or Fraud:</strong> You will not impersonate any person, brand, or entity, nor engage in phishing, scamming, or distribution of malware.</li>
                  <li><strong>Immediate Termination:</strong> We reserve the absolute right to terminate access, block, or disconnect users who violate community safety guidelines.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-black text-sm sm:text-base uppercase bg-neo-muted px-2 py-0.5 neo-border border-2 inline-block mb-1">
                  3. Disclaimer of Liability & Indemnification
                </h3>
                <p>
                  ChatMoko is provided strictly on an <strong>"AS IS"</strong> and <strong>"AS AVAILABLE"</strong> basis without warranties of any kind, express or implied.
                </p>
                <p className="mt-1.5">
                  <strong>Limitation of Liability:</strong> To the maximum extent permitted by applicable law, ChatMoko, its creators, developers, operators, affiliates, and hosting providers shall NOT be held liable for any direct, indirect, incidental, punitive, special, or consequential damages, emotional distress, user misconduct, or losses resulting from your use of or inability to use the service.
                </p>
                <p className="mt-1.5">
                  <strong>Indemnification:</strong> You agree to defend, indemnify, and hold harmless ChatMoko and its operators from any claims, damages, liabilities, or legal expenses arising from your violation of these terms or your conduct during chat sessions.
                </p>
              </section>
            </div>

            {/* Checkboxes */}
            <div className="mt-4 pt-3 border-t-4 border-black space-y-2.5">
              <label className="flex items-center gap-3 cursor-pointer select-none bg-white p-2 neo-border border-2 hover:bg-neutral-50 transition-colors">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="w-5 h-5 accent-black rounded-none border-2 border-black cursor-pointer"
                />
                <span className="font-black text-xs sm:text-sm uppercase">
                  I confirm that I am at least 18 years of age.
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none bg-white p-2 neo-border border-2 hover:bg-neutral-50 transition-colors">
                <input
                  type="checkbox"
                  checked={termsAgreed}
                  onChange={(e) => setTermsAgreed(e.target.checked)}
                  className="w-5 h-5 accent-black rounded-none border-2 border-black cursor-pointer"
                />
                <span className="font-black text-xs sm:text-sm uppercase">
                  I agree to the Terms & Conditions, Disclaimer of Liability, and Community Rules.
                </span>
              </label>
            </div>

            {/* Modal Actions */}
            <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowTOC(false)}
                className="w-full sm:w-1/3 h-12 bg-neutral-200 hover:bg-neutral-300 neo-border font-black text-xs uppercase"
              >
                CANCEL
              </button>
              <NeoButton
                variant="accent"
                size="md"
                className="w-full sm:w-2/3 h-12 text-sm sm:text-base font-black tracking-wider bg-neo-accent"
                disabled={!ageConfirmed || !termsAgreed}
                onClick={handleConfirmTOC}
              >
                AGREE & ENTER CHAT
              </NeoButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
