
import { useCallback, useEffect, useRef, useState } from "react";

import useBirthdayData from "./hooks/useBirthDayData";

import DecorativeBackground from "./components/DecorativeBackground";
import SceneNavigation from "./components/SceneNavigation";
import { scenes } from "./data/scenes";

import WelcomeScene from "./scenes/WelcomeScene";
import CakeScene from "./scenes/CakeScene";
import MemoriesScene from "./scenes/MemoriesScene";
import PhotoBoothScene from "./scenes/PhotoBoothScene";
import GameScene from "./scenes/GameScene";
import LetterScene from "./scenes/LetterScene";
import FinalScene from "./scenes/FinalScene";

export default function App() {
  const {
    birthday,
    memories,
    letter,
    game,
    loading,
    error
  } = useBirthdayData();

  const [currentScene, setCurrentScene] =
    useState("welcome");
  const [coverOpened, setCoverOpened] = useState(false);

  const [unlockedScenes, setUnlockedScenes] =
    useState(["welcome"]);
  const cakeMusicRef = useRef(null);
  const [cakeMusicPlaying, setCakeMusicPlaying] = useState(false);
  const ambientMusicRef = useRef(null);
  const ambientMusicPaused = useRef(false);
  const [ambientMusicPlaying, setAmbientMusicPlaying] = useState(false);
  const [gameInProgress, setGameInProgress] = useState(false);

  const startAmbientMusic = useCallback(() => {
    const music = ambientMusicRef.current;
    if (!ambientMusicPaused.current && music.paused) {
      void music.play().catch(() => {});
    }
  }, []);

  function handleGameStart() {
    ambientMusicRef.current.pause();
    setGameInProgress(true);
  }

  const handleGameWin = useCallback(() => {
    setGameInProgress(false);
    startAmbientMusic();
  }, [startAmbientMusic]);

  function toggleAmbientMusic() {
    const music = ambientMusicRef.current;
    ambientMusicPaused.current = !music.paused;
    if (ambientMusicPaused.current) {
      music.pause();
    } else {
      startAmbientMusic();
    }
  }

  function openCover() {
    startAmbientMusic();
    setCoverOpened(true);
  }

  function toggleCakeMusic() {
    const music = cakeMusicRef.current;
    if (music.paused) {
      void music.play().catch(() => {});
    } else {
      music.pause();
    }
  }

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }, [currentScene]);

  useEffect(() => {
    if (birthday?.website?.title) document.title = birthday.website.title;
  }, [birthday]);

  function navigateTo(sceneId) {
    const targetIndex = scenes.findIndex(
      scene => scene.id === sceneId
    );

    const currentIndex = scenes.findIndex(
      scene => scene.id === currentScene
    );

    if (targetIndex === -1) return;

    if (
      targetIndex > currentIndex + 1 &&
      !unlockedScenes.includes(sceneId)
    ) {
      return;
    }

    setUnlockedScenes(previous => {
      if (previous.includes(sceneId)) {
        return previous;
      }

      return [...previous, sceneId];
    });

    if (sceneId === currentScene) return;

    if (sceneId === "cake") {
      ambientMusicRef.current.pause();
    }

    const music = cakeMusicRef.current;
    if (sceneId === "cake" && currentScene !== "cake") {
      // Start playback directly from the navigation gesture.
      void music.play().catch(() => {});
    } else if (currentScene === "cake" && sceneId !== "cake") {
      music.pause();
      music.currentTime = 0;
    }

    if (sceneId !== "cake") {
      startAmbientMusic();
    }

    if (currentScene === "game") setGameInProgress(false);
    setCurrentScene(sceneId);
  }

  function goNext() {
    const index = scenes.findIndex(
      scene => scene.id === currentScene
    );

    const next = scenes[index + 1];

    if (next) {
      navigateTo(next.id);
    }
  }

  if (loading) {
    return (
      <div className="app-status">
        <span className="loading-heart">♡</span>
        <h1>Lagi nyiapin kejutan buat kamu...</h1>
        <p>Sebentar yaa, sayang ♡</p>
      </div>
    );
  }

  if (error || !birthday || !letter || !game) {
    return (
      <div className="app-status">
        <h1>Ups, ada yang salah ♡</h1>

        <p>
          {error ||
            "Data ulang tahunnya belum bisa dibuka."}
        </p>

        <button
          type="button"
          className="btn btn--primary"
          onClick={() => window.location.reload()}
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  const sceneContent = {
    welcome: (
      <WelcomeScene
        birthday={birthday}
        onContinue={goNext}
      />
    ),

    cake: <CakeScene birthday={birthday} />,

    memories: (
      <MemoriesScene memories={memories} content={birthday.memories} />
    ),

    photobooth: (
      <PhotoBoothScene birthday={birthday} />
    ),

    game: (
      <GameScene
        content={game}
        onStart={handleGameStart}
        onWin={handleGameWin}
        onExit={handleGameWin}
        onComplete={goNext}
        onSkip={goNext}
      />
    ),

    letter: (
      <LetterScene letter={letter} />
    ),

    final: (
      <FinalScene
        birthday={birthday}
        onNavigate={navigateTo}
      />
    )
  };

  const isCakeScene = currentScene === "cake";
  const musicPlaying = isCakeScene ? cakeMusicPlaying : ambientMusicPlaying;

  return (
    <div className="birthday-app">
      <audio
        ref={ambientMusicRef}
        src={`${import.meta.env.BASE_URL}audio/birthday-ambient.wav`}
        preload="auto"
        loop
        onPlaying={() => setAmbientMusicPlaying(true)}
        onPause={() => setAmbientMusicPlaying(false)}
      />
      <audio
        ref={cakeMusicRef}
        src={`${import.meta.env.BASE_URL}audio/happy-birthday.wav`}
        preload="auto"
        loop
        onPlaying={() => setCakeMusicPlaying(true)}
        onPause={() => setCakeMusicPlaying(false)}
      />
      <DecorativeBackground />

      {coverOpened ? (
        <div className="app-shell">
          <header className="app-header">
            <button
              type="button"
              className="brand"
              onClick={() => navigateTo("welcome")}
              aria-label="Kembali ke halaman pembuka"
            >
              <span className="brand__icon">♡</span>

              <span className="brand__text">
                <strong>{birthday.website.brand}</strong>
                <small>{birthday.website.tagline}</small>
              </span>
            </button>

            <div className="app-header__actions">
              <span className="header-label">
                <span aria-hidden="true">✦</span> {birthday.website.headerLabel}
              </span>
              {!gameInProgress && (
                <button
                  type="button"
                  className="app-music-button"
                  aria-label={musicPlaying ? "Jeda musik" : "Putar musik"}
                  data-playing={musicPlaying}
                  onClick={isCakeScene ? toggleCakeMusic : toggleAmbientMusic}
                >
                  <span className="app-music-button__record" aria-hidden="true" />
                </button>
              )}
            </div>
          </header>

          <SceneNavigation
            currentScene={currentScene}
            unlockedScenes={unlockedScenes}
            onNavigate={navigateTo}
            journeyLabel={birthday.website.journeyLabel}
          />

          <main
            className="app-main"
            id="main-content"
          >
            <div
              key={currentScene}
              className="scene-transition"
            >
              {sceneContent[currentScene]}
            </div>
          </main>

          <div className="app-footer-note">
            {birthday.website.footerNote}
          </div>
        </div>
      ) : (
        <main className="app-shell birthday-cover">
          <div className="birthday-cover__card">
            <div className="birthday-cover__copy">
              <h1>{birthday.website.title}</h1>
              <p>{birthday.website.subtitle}</p>
            </div>

            <div className="birthday-cover__art" aria-hidden="true">
              <span className="birthday-cover__sparkle birthday-cover__sparkle--top">✦</span>
              <span className="birthday-cover__sparkle birthday-cover__sparkle--bottom">✧</span>
              <div className="birthday-cover__envelope">
                <div className="birthday-cover__letter">
                  <span>Untuk</span>
                  <strong>{birthday.recipient?.name || "Kamu"}</strong>
                </div>
                <div className="birthday-cover__fold" />
                <span className="birthday-cover__seal">♡</span>
              </div>
            </div>

            <div className="birthday-cover__actions">
              <button type="button" className="btn birthday-cover__button" onClick={openCover}>
                Buka kejutan <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
