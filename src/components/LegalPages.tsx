import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../context/LanguageContext';
import { Mail, Shield, FileText, Info, HelpCircle, ChevronLeft } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';

function PageContainer({ title, children }: { title: string; children: React.ReactNode }) {
  const { setCurrentView } = useMusicPlayer();
  return (
    <div className="animate-fade-in flex flex-col px-4 md:px-8 pt-6 pb-12 max-w-3xl mx-auto w-full">
      <button
        onClick={() => setCurrentView({ type: 'home' })}
        className="flex items-center gap-1.5 text-xs text-[#b3b3b3] hover:text-white transition-colors mb-6 w-fit btn-press"
      >
        <ChevronLeft size={14} />
        Back to Home
      </button>
      <h1 className="text-2xl md:text-3xl font-bold text-white mb-6">{title}</h1>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-white mb-3">{title}</h2>
      <div className="text-sm text-[#b3b3b3] leading-relaxed space-y-3">
        {children}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { t } = useLanguage();
  return (
    <PageContainer title="Privacy Policy">
      <Helmet>
        <title>Privacy Policy — Feel Music</title>
        <meta name="description" content="Feel Music privacy policy. Learn how we collect, use, and protect your personal data." />
        <meta property="og:title" content="Privacy Policy — Feel Music" />
        <meta property="og:description" content="Learn how we collect, use, and protect your personal data." />
      </Helmet>
      <div className="text-sm text-[#b3b3b3] leading-relaxed space-y-6">
        <Section title="Information We Collect">
          <p>We collect information you provide directly: account details (name, email), playlist data, and listening preferences stored locally on your device.</p>
          <p>We automatically collect usage data: pages visited, features used, session duration, and device information through Google Analytics.</p>
        </Section>
        <Section title="How We Use Your Information">
          <p>Your information is used to personalize your music experience, improve our service, analyze usage patterns, and display relevant advertisements through Google AdSense.</p>
        </Section>
        <Section title="Data Storage">
          <p>Listening history, liked songs, and playlists are stored locally in your browser's localStorage. We do not maintain external servers for user data.</p>
        </Section>
        <Section title="Third-Party Services">
          <p>We use YouTube API Services for music playback. By using Feel Music, you agree to YouTube's Terms of Service.</p>
          <p>Google AdSense may use cookies to serve personalized ads. You can manage ad preferences through Google's Ad Settings.</p>
        </Section>
        <Section title="Your Rights">
          <p>You can clear all locally stored data at any time through your browser settings. You may also opt out of personalized advertising via Google's Ad Settings page.</p>
        </Section>
        <Section title="Contact">
          <p>For privacy-related inquiries, please contact us through our Contact page or email us at workshivam@yahoo.com.</p>
        </Section>
        <p className="text-xs text-[#535353] pt-4 border-t border-[#535353]/30">Last updated: June 2026</p>
      </div>
    </PageContainer>
  );
}

export function TermsPage() {
  return (
    <PageContainer title="Terms & Conditions">
      <Helmet>
        <title>Terms & Conditions — Feel Music</title>
        <meta name="description" content="Feel Music terms and conditions. Read the rules and guidelines for using our music streaming service." />
        <meta property="og:title" content="Terms & Conditions — Feel Music" />
      </Helmet>
      <div className="text-sm text-[#b3b3b3] leading-relaxed space-y-6">
        <Section title="Acceptance of Terms">
          <p>By accessing and using Feel Music, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the service.</p>
        </Section>
        <Section title="Service Description">
          <p>Feel Music is a free music streaming application that allows users to search, play, and organize music from YouTube. The service is provided "as is" without warranties of any kind.</p>
        </Section>
        <Section title="User Responsibilities">
          <p>You agree not to use the service for any unlawful purpose or in violation of any applicable laws. You are responsible for maintaining the confidentiality of your account.</p>
        </Section>
        <Section title="Intellectual Property">
          <p>All music content streamed through Feel Music is property of their respective owners. Feel Music does not host or store any copyrighted content on its servers.</p>
        </Section>
        <Section title="Limitation of Liability">
          <p>Feel Music shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.</p>
        </Section>
        <Section title="Changes to Terms">
          <p>We reserve the right to modify these terms at any time. Users will be notified of material changes through the application.</p>
        </Section>
        <p className="text-xs text-[#535353] pt-4 border-t border-[#535353]/30">Last updated: June 2026</p>
      </div>
    </PageContainer>
  );
}

export function AboutPage() {
  return (
    <PageContainer title="About Feel Music">
      <Helmet>
        <title>About — Feel Music</title>
        <meta name="description" content="Learn about Feel Music — the free music streaming app that lets you search, play, and organize your favorite songs." />
        <meta property="og:title" content="About — Feel Music" />
      </Helmet>
      <div className="flex flex-col items-center text-center mb-8">
        <div className="w-24 h-24 rounded-[20px] bg-[#0d0d0d] flex items-center justify-center overflow-hidden mb-4 shadow-lg border border-white/[0.06]">
          <img
            src="https://i.ibb.co/LD23rT47/verbicon-feel-by-Aan-Kurniawan-akdesain-Makassar-Indonesia-1.jpg"
            alt="Feel Music"
            className="w-full h-full object-contain object-center"
            referrerPolicy="no-referrer"
          />
        </div>
        <p className="text-sm text-[#b3b3b3] max-w-lg leading-relaxed">
          Feel Music is a free, privacy-focused music streaming app that puts you in control.
          Search any song, create custom playlists, discover new artists, and enjoy a premium listening experience — all without subscription fees.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        <div className="bg-[#181818] rounded-xl p-5 border border-white/[0.06]">
          <Info size={20} className="text-white mb-3" />
          <h3 className="text-white font-semibold text-sm mb-1">Why Feel Music?</h3>
          <p className="text-xs text-[#b3b3b3] leading-relaxed">Built for music lovers who want unlimited access without ads interrupting the experience. Powered by YouTube's vast library.</p>
        </div>
        <div className="bg-[#181818] rounded-xl p-5 border border-white/[0.06]">
          <Shield size={20} className="text-white mb-3" />
          <h3 className="text-white font-semibold text-sm mb-1">Privacy First</h3>
          <p className="text-xs text-[#b3b3b3] leading-relaxed">Your data stays on your device. No cloud storage, no tracking beyond basic analytics, and no personal information shared with third parties.</p>
        </div>
        <div className="bg-[#181818] rounded-xl p-5 border border-white/[0.06]">
          <FileText size={20} className="text-white mb-3" />
          <h3 className="text-white font-semibold text-sm mb-1">Smart Discovery</h3>
          <p className="text-xs text-[#b3b3b3] leading-relaxed">Our recommendation engine learns your taste over time — suggesting songs, artists, and playlists based on what you actually listen to.</p>
        </div>
        <div className="bg-[#181818] rounded-xl p-5 border border-white/[0.06]">
          <HelpCircle size={20} className="text-white mb-3" />
          <h3 className="text-white font-semibold text-sm mb-1">Multi-Language</h3>
          <p className="text-xs text-[#b3b3b3] leading-relaxed">Available in 70+ languages. Switch anytime from the sidebar — Feel Music speaks your language.</p>
        </div>
      </div>
    </PageContainer>
  );
}

export function ContactPage() {
  return (
    <PageContainer title="Contact Us">
      <Helmet>
        <title>Contact — Feel Music</title>
        <meta name="description" content="Get in touch with Feel Music. Send us your feedback, report issues, or ask questions." />
        <meta property="og:title" content="Contact — Feel Music" />
      </Helmet>
      <div className="text-sm text-[#b3b3b3] leading-relaxed space-y-6">
        <p className="mb-4">Have a question, suggestion, or issue? We'd love to hear from you.</p>
        <div className="bg-[#181818] rounded-xl p-6 border border-white/[0.06] space-y-4">
          <div className="flex items-center gap-3">
            <Mail size={16} className="text-white shrink-0" />
            <div>
              <p className="text-white text-sm font-medium">Email</p>
              <p className="text-[#b3b3b3] text-xs">workshivam@yahoo.com</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-[#535353]">We typically respond within 24-48 hours during business days.</p>
      </div>
    </PageContainer>
  );
}

const FAQ_DATA = [
  {
    question: 'Can I use Feel Music on my phone?',
    answer: 'Yes. Feel Music is fully mobile responsive and works on any device with a modern web browser, including smartphones and tablets.'
  },
  {
    question: 'Is Feel Music free?',
    answer: 'Yes, Feel Music is completely free to use. There are no subscription fees, hidden charges, or premium tiers.'
  },
  {
    question: 'How do I create a playlist?',
    answer: 'Click the "+" button next to "Your Library" in the sidebar, or use the "Create Playlist" card. Give your playlist a name, then search and add songs from the library.'
  },
  {
    question: 'Can I download songs for offline listening?',
    answer: 'Currently, Feel Music is a streaming-only service. Songs are played directly from YouTube and require an internet connection.'
  },
  {
    question: 'How does the recommendation engine work?',
    answer: 'Feel Music tracks your listening history locally. It analyzes your most-played songs, artists, and genres to suggest similar content you might enjoy.'
  },
  {
    question: 'Is my listening data private?',
    answer: 'Yes. All listening history, playlists, and preferences are stored locally in your browser. We do not upload or share your personal data.'
  },
  {
    question: 'How do I search for a specific song?',
    answer: 'Use the search bar in the top header. Type any song name, artist, or keyword — Feel Music searches YouTube in real-time to find matching results.'
  },
  {
    question: 'Can I add songs from YouTube search results to my playlists?',
    answer: 'Yes. Once a song plays from YouTube search, it registers in your library. You can then add it to any of your custom playlists via the context menu (three dots).'
  },
  {
    question: 'What languages does Feel Music support?',
    answer: 'Feel Music is available in over 70 languages. Switch between them using the language selector in the sidebar.'
  },
  {
    question: 'How do I report a bug or suggest a feature?',
    answer: 'Visit our Contact page and send us an email. We review all feedback and use it to improve the application.'
  }
];

export function FAQPage() {
  const { setCurrentView } = useMusicPlayer();
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  return (
    <div className="animate-fade-in flex flex-col px-4 md:px-8 pt-6 pb-12 max-w-3xl mx-auto w-full">
      <Helmet>
        <title>FAQ — Feel Music</title>
        <meta name="description" content="Frequently asked questions about Feel Music. Learn how to use the app, create playlists, and more." />
        <meta property="og:title" content="FAQ — Feel Music" />
      </Helmet>

      <button
        onClick={() => setCurrentView({ type: 'home' })}
        className="flex items-center gap-1.5 text-xs text-[#b3b3b3] hover:text-white transition-colors mb-6 w-fit btn-press"
      >
        <ChevronLeft size={14} />
        Back to Home
      </button>

      <h1 className="text-2xl md:text-3xl font-bold text-white mb-6">Frequently Asked Questions</h1>

      <div className="space-y-2">
        {FAQ_DATA.map((faq, i) => (
          <div key={i} className="bg-[#181818] border border-white/[0.06] rounded-xl overflow-hidden transition-all duration-200">
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-medium text-white hover:bg-white/[0.03] transition-colors btn-press"
            >
              <span>{faq.question}</span>
              <svg
                className={`w-4 h-4 text-[#b3b3b3] shrink-0 ml-4 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openIndex === i ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="px-5 pb-4 text-sm text-[#b3b3b3] leading-relaxed">
                {faq.answer}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* JSON-LD Structured FAQ Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": FAQ_DATA.map(faq => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
              "@type": "Answer",
              "text": faq.answer
            }
          }))
        })}
      </script>
    </div>
  );
}

export function FAQOverlay() {
  const { setCurrentView } = useMusicPlayer();
  return null;
}
