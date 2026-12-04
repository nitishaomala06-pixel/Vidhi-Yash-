
import { useEffect, useState } from 'react';
import { DEFAULT_WEDDING_CONFIG } from './data/defaultWeddingConfig';
import { RsvpSubmission } from './types/wedding';
import { weddingMusicEngine } from './utils/musicEngine';
import { FloatingPetalsCanvas } from './components/RoyalMotifs';
import { WelcomeCurtain } from './components/WelcomeCurtain';
import { Navbar } from './components/Navbar';
import { InvitationCardSection } from './components/InvitationCardSection';
import { SaveTheDateSection } from './components/SaveTheDateSection';
import { CelebrationsSection } from './components/CelebrationsSection';
import { GoodToKnowAndNoteSection } from './components/GoodToKnowAndNoteSection';
import { OurStorySection } from './components/OurStorySection';
import { LocationSection } from './components/LocationSection';
import { RsvpSection } from './components/RsvpSection';
import { ThankYouFooter } from './components/ThankYouFooter';
import { GuestbookSection } from './components/GuestbookSection';
import { CoupleQuizSection } from './components/CoupleQuizSection';
import { FloatingDock } from './components/FloatingDock';

const RSVP_STORAGE_KEY = 'vidhi_yash_wedding_rsvps_v1';

function loadStoredRsvps(): RsvpSubmission[] {
  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as RsvpSubmission[])
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const config = DEFAULT_WEDDING_CONFIG;

  const [rsvps, setRsvps] =
    useState<RsvpSubmission[]>(loadStoredRsvps);

  const [curtainOpened, setCurtainOpened] =
    useState(false);

  const [isMusicPlaying, setIsMusicPlaying] =
    useState(false);

  useEffect(() => {
    weddingMusicEngine.configure(
      config.musicMode,
      config.customAudioUrl
    );
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(
        RSVP_STORAGE_KEY,
        JSON.stringify(rsvps)
      );
    } catch {
      // Ignore storage error
    }
  }, [rsvps]);

  useEffect(() => {
    document.title = `${config.brideName} & ${config.groomName} · ${config.weddingDatesDisplay}`;
  }, [
    config.brideName,
    config.groomName,
    config.weddingDatesDisplay,
  ]);

  const handleEnterInvitation = async (
    withMusic: boolean
  ) => {
    setCurtainOpened(true);

    if (withMusic) {
      await weddingMusicEngine.play();
      setIsMusicPlaying(
        weddingMusicEngine.isPlaying()
      );
    }
  };

  const handleToggleMusic = async () => {
    const playing =
      await weddingMusicEngine.toggle();

    setIsMusicPlaying(playing);
  };

  const handleSubmitRsvp = (
    entry: RsvpSubmission
  ) => {
    setRsvps((prev) => [entry, ...prev]);
  };

  const handleDeleteRsvp = (id: string) => {
    setRsvps((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF6EF] text-[#231416] relative">
      <FloatingPetalsCanvas density={20} />

      <WelcomeCurtain
        config={config}
        isOpen={curtainOpened}
        onEnter={handleEnterInvitation}
      />

      <Navbar config={config} />

      <main>
        <InvitationCardSection
          config={config}
          onOpenCustomize={() => {}}
        />

        <SaveTheDateSection config={config} />

        <CelebrationsSection
          config={config}
          onUpdateEvent={() => {}}
        />

        <GoodToKnowAndNoteSection
          config={config}
        />

        <OurStorySection
          config={config}
          onSetPhotoAtSlot={() => {}}
        />
<CoupleQuizSection />
      <GuestbookSection />

<LocationSection config={config} />

        <RsvpSection
          config={config}
          rsvps={rsvps}
          onSubmitRsvp={handleSubmitRsvp}
          onDeleteRsvp={handleDeleteRsvp}
        />
      </main>

      <ThankYouFooter config={config} />

      {curtainOpened && (
        <FloatingDock
          config={config}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          onOpenCustomize={() => {}}
        />
      )}
    </div>
  );
}
