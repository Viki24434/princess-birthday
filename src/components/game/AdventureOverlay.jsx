
export default function AdventureOverlay({
  content,
  status,
  onStart,
  onComplete,
  onNextLevel,
  onMenu
}) {
  if (status === "ready") {
    return (
      <div className="adventure__overlay">
        <span className="adventure__emoji">
          {content.intro.emoji || "🏰"}
        </span>

        <h2>{content.intro.title}</h2>

        <p>
          {content.intro.message}
        </p>

        <button
          type="button"
          className="btn btn--primary"
          onClick={onStart}
        >
          {content.intro.button}
        </button>
      </div>
    );
  }

  if (status === "won") {
    return (
      <div className="adventure__overlay">
        <span className="adventure__emoji">
          {content.win.emoji || "💖"}
        </span>

        <h2>{content.win.title}</h2>

        <p>
          {content.win.message}
        </p>

        <div className={`adventure__overlay-actions${onNextLevel ? "" : " adventure__overlay-actions--final"}`}>
          {onNextLevel && (
            <button type="button" className="btn btn--primary" onClick={onNextLevel}>
              {content.win.nextLevelButton}
            </button>
          )}
          <button type="button" className={`btn ${onNextLevel ? "btn--secondary" : "btn--primary"}`} onClick={onComplete}>
            {content.win.button}
          </button>
          {onMenu && <button type="button" className="btn btn--secondary" onClick={onMenu}>Pilih level</button>}
        </div>
      </div>
    );
  }

  return null;
}
