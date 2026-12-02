import { useMemo, useState } from "react";
import SceneLayout from "../components/SceneLayout";
import HeartAdventure from "../components/game/HeartAdventure";
import { REQUIRED_HEARTS } from "../game/constants";
import { formatContent } from "../utils/customContent";

export default function GameScene({ content, onStart, onWin, onComplete, onSkip }) {
  const [levelNumber, setLevelNumber] = useState(1);
  const game = useMemo(() => formatContent(content, { hearts: REQUIRED_HEARTS }), [content]);
  const activeContent = levelNumber === 2 ? game.level2 : game;
  const scene = activeContent.scene;

  function nextLevel() {
    onStart?.();
    setLevelNumber(2);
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
        <button type="button" className="btn btn--secondary" onClick={onSkip}>
          {scene.skipButton}
        </button>
      </div>

      <HeartAdventure key={levelNumber} levelNumber={levelNumber} content={activeContent}
        onStart={onStart} onWin={onWin} onComplete={onComplete}
        onNextLevel={levelNumber === 1 ? nextLevel : undefined} />

      <div className="game-scene__message">
        <p>
          {scene.footerMessage}
        </p>
      </div>
    </SceneLayout>
  );
}
