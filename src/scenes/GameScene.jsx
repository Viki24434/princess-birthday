import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import SceneLayout from "../components/SceneLayout";
import HeartAdventure from "../components/game/HeartAdventure";
import AdventureLevelMenu from "../components/game/AdventureLevelMenu";
import { REQUIRED_HEARTS } from "../game/constants";
import { formatContent } from "../utils/customContent";
import { GAME_LEVELS, getNextPlayableLevel } from "../game/levels/catalog";
import { getGameProgressStore } from "../services/gameProgress";
import { unlockGameAudio } from "../game/audio/gameAudio";

export default function GameScene({ content, onStart, onWin, onExit, onComplete, onSkip }) {
  const [progressStore] = useState(getGameProgressStore);
  const progress = useSyncExternalStore(progressStore.subscribe, progressStore.getSnapshot, progressStore.getSnapshot);
  const [levelNumber, setLevelNumber] = useState(null);
  const [run, setRun] = useState(0);
  const game = useMemo(() => formatContent(content, { hearts: REQUIRED_HEARTS }), [content]);
  const definition = GAME_LEVELS.find(level => level.id === levelNumber);
  const activeContent = definition ? definition.contentKey ? game[definition.contentKey] : game : null;
  const scene = activeContent?.scene || game.levelMenu;
  const nextLevel = getNextPlayableLevel(progress.completed, levelNumber);

  const recordWin = useCallback(() => {
    if (levelNumber !== null) progressStore.completeLevel(levelNumber);
    onWin?.();
  }, [levelNumber, progressStore, onWin]);

  function startLevel(level) {
    const target = GAME_LEVELS.find(item => item.id === level);
    if (!progressStore.canPlay(level) || !target || (target.contentKey && !game[target.contentKey])) return;
    onStart?.();
    void unlockGameAudio();
    setRun(previous => previous + 1);
    setLevelNumber(level);
  }

  function showMenu() {
    setLevelNumber(null);
    onExit?.();
  }
  return (
    <SceneLayout
      className="game-scene"
      eyebrow={scene.eyebrow}
      title={scene.title}
      description={scene.description}
    >
      <div className="game-scene__choice">
        <p>{scene.choiceMessage}</p>
        <div className="game-scene__choice-actions">
          {activeContent && <button type="button" className="btn btn--secondary" onClick={showMenu}>Pilih level</button>}
          <button type="button" className="btn btn--secondary" onClick={onSkip}>
            {scene.skipButton}
          </button>
        </div>
      </div>

      {activeContent ? (
        <HeartAdventure key={`${levelNumber}:${run}`} levelNumber={levelNumber} content={activeContent} autoStart
          onStart={onStart} onWin={recordWin} onComplete={onComplete} onMenu={showMenu}
          onNextLevel={nextLevel ? () => startLevel(nextLevel) : undefined} />
      ) : (
        <AdventureLevelMenu content={game.levelMenu} progress={progress} onSelect={startLevel} />
      )}

      {activeContent && <div className="game-scene__message">
        <p>
          {scene.footerMessage}
        </p>
      </div>}
    </SceneLayout>
  );
}
