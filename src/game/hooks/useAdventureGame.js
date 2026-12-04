
import { useEffect, useRef, useState } from "react";

import { WIDTH, HEIGHT, REQUIRED_HEARTS } from "../constants";

import {
  createGame,
  respawnPlayer
} from "../engine/gameState";

import { updatePlayer } from "../engine/physics";
import { updateEnemies, resolveEnemyContact } from "../entities/enemies";
import { updateMovingPlatforms } from "../systems/movingPlatforms";

import {
  updateCheckpoint,
  isPlayerInVoid,
  collectHearts,
  checkFlagContact
} from "../systems/progress";

import {
  beginFinishSequence,
  updateFinishSequence
} from "../systems/finishSequence";

import {
  createControls,
  resetControls,
  registerKeyboardControls,
  pressControl,
  releaseControl
} from "../systems/input";

import { loadHeadSprites } from "../assets/sprites";
import { drawWorld } from "../rendering/world";
import { getGameViewport } from "../rendering/viewport";
import { createLanternGame, respawnLanternGame, updateLanternGame } from "../systems/lanternLevel";
import { drawLanternWorld } from "../rendering/lanternWorld";
import { createFinaleGame, respawnFinaleGame, updateFinaleGame } from "../systems/finaleLevel";
import { drawFinaleWorld } from "../rendering/finaleWorld";

import {
  unlockGameAudio,
  startGameMusic,
  stopGameMusic,
  playGameSound
} from "../audio/gameAudio";


const bonusLevels = {
  2: { create: createLanternGame, respawn: respawnLanternGame, update: updateLanternGame, draw: drawLanternWorld },
  3: { create: createFinaleGame, respawn: respawnFinaleGame, update: updateFinaleGame, draw: drawFinaleWorld }
};

const deathMessages = {
  fall: [
    "Aduhhh sayang, kok malah nyemplung sih 😭♡",
    "Hehe, jurangnya jangan dipeluk juga dong 😭",
    "Cari pijakannya dulu, sayang. Jangan ngajak jurangnya kenalan juga 😭♡",
    "Yahh, jatuh lagi 😭 Nggak apa-apa, benderanya belum kabur kok. Gas lagi, sayang ♡"
  ],

  mob: [
    "Awww, malah ditabrak monster 😭 Yang hijau diinjak dari atas, bukan disundul, sayang ♡",
    "Ih monsternya nakal banget, gangguin kamu terus 😤",
    "Sayang, monsternya dihindarin, jangan diajak kenalan 😭",
    "Ayo semangat! Jangan kalah sama monster kecil itu 😚♡"
  ]
};

function getRandomDeathMessage(type) {
  const messages = deathMessages[type];

  return messages[
    Math.floor(Math.random() * messages.length)
  ];
}


export function useAdventureGame(memories, levelNumber = 1, failureContent, autoStart = levelNumber > 1, secretAlreadyFound = false) {
  const runtime = bonusLevels[levelNumber];
  const hasSavedSecret = levelNumber === 2 && secretAlreadyFound;
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  if (gameRef.current === null) gameRef.current = runtime ? runtime.create({ secretFound: hasSavedSecret }) : createGame();
  const spritesRef = useRef({});

  const controlsRef = useRef(createControls());
  const statusRef = useRef(autoStart ? "playing" : "ready");

  const [status, setStatus] = useState(autoStart ? "playing" : "ready");
  const [score, setScore] = useState(0);
  const [notice, setNotice] = useState("");
  const [failMessage, setFailMessage] = useState("");
  const [failType, setFailType] = useState(null);
  const [secretFound, setSecretFound] = useState(hasSavedSecret);

  useEffect(() => {
    if (hasSavedSecret) {
      gameRef.current.secretFound = true;
      gameRef.current.secretRevealed = true;
    }
  }, [hasSavedSecret]);

  // ====================================
  // MULAI / ULANG GAME
  // ====================================

  function startGame() {
    gameRef.current = runtime ? runtime.create({ secretFound: hasSavedSecret }) : createGame();
    resetControls(controlsRef.current);

    statusRef.current = "playing";

    setStatus("playing");
    setScore(0);
    setNotice("");
    setFailMessage("");
    setFailType(null);
    setSecretFound(hasSavedSecret);
    unlockGameAudio();
    startGameMusic();
  }

    function resumeGame() {
        resetControls(controlsRef.current);
        gameRef.current.failureType = null;

        setFailMessage("");

        statusRef.current = "playing";
        setStatus("playing");
        setFailType(null);

        unlockGameAudio();
        startGameMusic();
    }

  function openSecret() {
    if (!(gameRef.current.secretFound || hasSavedSecret) || statusRef.current !== "playing") return;
    resetControls(controlsRef.current);
    statusRef.current = "secret";
    setStatus("secret");
    stopGameMusic();
  }

  function resumeSecret() {
    if (statusRef.current !== "secret") return;
    resetControls(controlsRef.current);
    statusRef.current = "playing";
    setStatus("playing");
    unlockGameAudio();
    startGameMusic();
  }

  // ====================================
  // KONTROL TOMBOL LAYAR
  // ====================================

  function handlePress(key, event) {
    pressControl(
      key,
      event,
      controlsRef,
      statusRef
    );
  }

  function handleRelease(key) {
    releaseControl(key, controlsRef);
  }

  // ====================================
  // ENGINE DAN GAME LOOP
  // ====================================

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!ctx) return;

    const controls = controlsRef.current;
    let viewport = getGameViewport(WIDTH, HEIGHT);

    function resizeCanvas() {
      const next = getGameViewport(
        canvas.clientWidth,
        canvas.clientHeight,
        window.devicePixelRatio
      );

      if (!next) return;

      if (canvas.width !== next.pixelWidth) canvas.width = next.pixelWidth;
      if (canvas.height !== next.pixelHeight) canvas.height = next.pixelHeight;
      viewport = next;
    }

    resizeCanvas();
    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(resizeCanvas)
      : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", resizeCanvas);

    spritesRef.current = loadHeadSprites();
    if (autoStart) {
      unlockGameAudio();
      startGameMusic();
    }

    let frameId;
    let lastTime = 0;

    const unregisterKeyboard = registerKeyboardControls(
      controlsRef,
      statusRef
    );

    function handleBlur() {
      resetControls(controlsRef.current);
    }

    window.addEventListener("blur", handleBlur);

    // ====================================
    // RESPAWN
    // ====================================


    function respawn(type) {
    // Kembali ke checkpoint terakhir
    if (runtime) runtime.respawn(gameRef.current);
    else respawnPlayer(gameRef.current);
    gameRef.current.failureType = type;

    // Ucapan acak sesuai penyebab gagal
    setFailMessage(runtime
      ? failureContent?.[type]?.message || "Ayo, coba lagi pelan-pelan, yaa. ♡"
      : getRandomDeathMessage(type));

    // Simpan penyebab gagal untuk animasi modal
    setFailType(type);

    setNotice("");

    resetControls(controlsRef.current);

    statusRef.current = "paused";
    setStatus("paused");

    playGameSound(
        type === "fall" ? "fall" : "hit"
    );

    stopGameMusic();
    }


    // ====================================
    // UPDATE GAME
    // ====================================

    function update(delta) {
      const game = gameRef.current;
      const player = game.player;

      if (runtime) {
        const events = runtime.update(game, controlsRef.current, delta);
        if (events.failure) { respawn(events.failure); return; }
        if (events.secret) {
          setSecretFound(true);
          resetControls(controlsRef.current);
          statusRef.current = "secret";
          setStatus("secret");
          setNotice("");
          stopGameMusic();
          playGameSound("checkpoint");
          return;
        }
        if (events.jumped || events.spring) playGameSound("jump");
        if (events.stomped) playGameSound("stomp");
        if (events.lit) {
          setScore(game.lit.size);
          setNotice("");
          playGameSound("heart");
        }
        if (events.progress !== undefined) setScore(events.progress);
        if (events.checkpoint) { playGameSound("checkpoint"); setNotice(""); }
        if (events.blocked) setNotice("Gerbangnya lagi ngambek 😭 Tunggu lampunya hijau dulu, baru nyelonong yaa ♡");
        if (events.passedGate || events.spring) setNotice("");
        if (events.locked) setNotice("Eits, gerbangnya belum mau bukaa 😭 Tiga lenteranya dinyalain dulu yaa, sayang ♡");
        if (events.finish) {
          statusRef.current = "finishing";
          setStatus("finishing");
          resetControls(controlsRef.current);
          setNotice("");
          stopGameMusic();
          if (levelNumber !== 3) playGameSound("win");
        }
        if (events.won) {
          statusRef.current = "won";
          setStatus("won");
        }
        return;
      }

      // Animasi bendera dan menuju kastil
      if (statusRef.current === "finishing") {
        const finished = updateFinishSequence(
          game,
          delta
        );

        if (finished) {
          statusRef.current = "won";
          setStatus("won");
          setNotice("");
        }

        return;
      }

      // Gerakkan mob
      const previousPlayer = { x: player.x, y: player.y };
      updateEnemies(game.enemies, delta);
      updateMovingPlatforms(game.movingPlatforms, delta);

        const wasOnGround = game.player.onGround;
        const previousY = game.player.y;

      // Gerakkan karakter
      updatePlayer(
        player,
        controlsRef.current,
        delta,
        game.movingPlatforms
      );

        if (
        wasOnGround &&
        !game.player.onGround &&
        game.player.vy < 0 &&
        game.player.y < previousY &&
        !game.player.onLadder
        ) {
        playGameSound("jump");
        }

      // Simpan checkpoint
      updateCheckpoint(game);

      // Jatuh ke jurang
        if (isPlayerInVoid(game)) {
        respawn("fall");
        return;
        }

      // Mengumpulkan hati
      if (collectHearts(game)) {
        setScore(game.collected.size);
        setNotice("");
      }

      // Benturan samping menyakiti pemain; injakan slime memberi pantulan.
      const enemyContact = resolveEnemyContact(player, game.enemies, previousPlayer);
        if (enemyContact.hit) {
        respawn("mob");
        return;
        }
      if (enemyContact.stomped > 0) playGameSound("stomp");

      // Menyentuh tiang bendera
      const flagResult = checkFlagContact(game);

      if (flagResult === "finish") {
        beginFinishSequence(game);

        statusRef.current = "finishing";
        setStatus("finishing");

        resetControls(controlsRef.current);

        setNotice(
          "Benderanya turun dulu yaa. Jangan digas terus 😭♡"
        );
      }

      if (flagResult === "missing-hearts") {
        setNotice(
          `Eits, benderanya minta ${REQUIRED_HEARTS} hati dulu. Jangan cuma bawa nekat 😭♡`
        );
      }
    }

    // ====================================
    // RENDER FRAME
    // ====================================

    function frame(time) {
      const delta = lastTime
        ? Math.min((time - lastTime) / 16.67, 2)
        : 1;

      lastTime = time;

      if (
        statusRef.current === "playing" ||
        statusRef.current === "finishing"
      ) {
        update(delta);
      }

      ctx.setTransform(viewport.scale, 0, 0, viewport.scale, 0, 0);

      if (runtime) {
        runtime.draw(ctx, gameRef.current, time, spritesRef.current, viewport);
      } else drawWorld(
        ctx,
        gameRef.current,
        time,
        spritesRef.current,
        viewport,
        memories
      );

      frameId = requestAnimationFrame(frame);
    }

    frameId = requestAnimationFrame(frame);

    // ====================================
    // CLEANUP
    // ====================================

    return () => {
      cancelAnimationFrame(frameId);
      unregisterKeyboard();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resizeCanvas);

      window.removeEventListener(
        "blur",
        handleBlur
      );

      resetControls(controls);
      spritesRef.current = {};
    };
  }, [memories, runtime, failureContent, autoStart, levelNumber]);

    return {
    canvasRef,
    status,
    score,
    notice,
    failMessage,
    failType,
    secretFound: secretFound || hasSavedSecret,
    startGame,
    resumeGame,
    openSecret,
    resumeSecret,
    handlePress,
    handleRelease
    };
}
