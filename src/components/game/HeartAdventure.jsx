
import "../../styles/game.css";

import {
  WIDTH,
  HEIGHT,
  REQUIRED_HEARTS
} from "../../game/constants";

import {
  useAdventureGame
} from "../../game/hooks/useAdventureGame";

import AdventureOverlay from "./AdventureOverlay";
import AdventureControls from "./AdventureControls";
import AdventureFailModal from "./AdventureFailModal";
import AdventureSecretModal from "./AdventureSecretModal";

import { useState, useEffect } from "react";
import { LANTERN_LEVEL } from "../../game/levels/level2";

const NO_MEMORIES = [];

import {
  getGameSoundEnabled,
  setGameSoundEnabled,
  unlockGameAudio,
  stopGameAudio
} from "../../game/audio/gameAudio";

export default function HeartAdventure({ content, levelNumber = 1, autoStart = levelNumber > 1, secretAlreadyFound = false, onSecretFound, onStart, onWin, onComplete, onNextLevel, onMenu }) {
  const {
    canvasRef,
    status,
    score,
    notice,
    failMessage,
    failType,
    secretFound,
    startGame,
    resumeGame,
    openSecret,
    resumeSecret,
    handlePress,
    handleRelease
  } = useAdventureGame(content.memories || NO_MEMORIES, levelNumber, content.failure, autoStart, secretAlreadyFound);


  const [soundEnabled, setSoundEnabled] =
    useState(getGameSoundEnabled);

  function beginGame() {
    onStart?.();
    startGame();
  }

  useEffect(() => {
    if (status === "won") onWin?.();
  }, [status, onWin]);

  useEffect(() => {
    if (levelNumber === 2 && secretFound && !secretAlreadyFound) onSecretFound?.();
  }, [levelNumber, secretFound, secretAlreadyFound, onSecretFound]);

  function toggleSound() {
    const next = !soundEnabled;

    setGameSoundEnabled(next);
    setSoundEnabled(next);

    if (next) {
      unlockGameAudio();
    }
  }

  // Hentikan musik dan efek suara saat keluar dari scene
  useEffect(() => {
    return () => {
      stopGameAudio();
    };
  }, []);


  return (
    <div className={`adventure${levelNumber === 2 ? " adventure--night" : levelNumber === 3 ? " adventure--dawn" : ""}`}>
      {/* JUDUL LEVEL */}
      <div className="adventure__topbar">
        <span>{content.scene.levelLabel}</span>

        <button
          type="button"
          className="adventure__sound-btn"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? "🔊 Suara" : "🔇 Senyap"}
        </button>
      </div>

      {/* LAYAR GAME */}
      <div className="adventure__viewport">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          aria-label={content.scene.levelLabel}
        />

        {/* JUMLAH HATI — POJOK KANAN ATAS */}
        <div
          className="adventure__heart-hud"
          aria-live="polite"
          aria-label={levelNumber === 3 ? "Kemajuan menuju bendera dan istana" : levelNumber === 2 ? "Jumlah lentera menyala" : "Jumlah hati terkumpul"}
        >
          <span aria-hidden="true">{levelNumber === 3 ? "☀" : levelNumber === 2 ? "✦" : "♡"}</span>
          <span>
            {levelNumber === 3 ? `${score}%` : `${score} / ${levelNumber === 2 ? LANTERN_LEVEL.lanterns.length : REQUIRED_HEARTS}`}
          </span>
        </div>

        {secretFound && (
          <button type="button" className="adventure__secret-badge" onClick={openSecret}
            disabled={status !== "playing"} aria-label="Baca kembali pesan rahasia">
            <span aria-hidden="true">♥</span> Rahasia
          </button>
        )}

        {/* TAMPILAN MULAI DAN MENANG */}
        <AdventureOverlay
          content={content}
          status={status}
          onStart={beginGame}
          onComplete={onComplete}
          onNextLevel={onNextLevel}
          onMenu={onMenu}
        />

        {/* MODAL KETIKA GAGAL */}
        <AdventureFailModal
          title={levelNumber > 1 ? content.failure?.[failType]?.title : undefined}
          message={failMessage}
          type={failType}
          onRetry={resumeGame}
        />

        {status === "secret" && <AdventureSecretModal content={content.secret} onResume={resumeSecret} />}
      </div>

      {/* PESAN INFO LAINNYA */}
      {notice && (
        <p
          className="adventure__notice"
          role="status"
        >
          {notice}
        </p>
      )}

      {/* KONTROL */}
      <AdventureControls
        status={status}
        onPress={handlePress}
        onRelease={handleRelease}
        onRestart={beginGame}
        showMobGuide={levelNumber === 1}
        guide={content.controlsGuide}
      />
    </div>
  );
}
