import { GAME_LEVELS, TOTAL_GAME_LEVELS, canPlayLevel } from "../../game/levels/catalog";

export default function AdventureLevelMenu({ content, progress, onSelect, secretCollection, onOpenSecret }) {
  return (
    <section className="level-menu" aria-label="Pilihan level petualangan">
      <div className="level-menu__heading">
        <p>{progress.completed.length === TOTAL_GAME_LEVELS ? "Tiga level kelar! Mau ngulang? Monsternya masih nongkrong kok 😭♡" : content.hint}</p>
        <strong aria-live="polite">{progress.completed.length} / {TOTAL_GAME_LEVELS} level selesai</strong>
      </div>
      <div className="level-menu__progress" role="progressbar" aria-label="Progres seluruh level"
        aria-valuemin={0} aria-valuemax={TOTAL_GAME_LEVELS} aria-valuenow={progress.completed.length}>
        {GAME_LEVELS.map(level => <span key={level.id} className={progress.completed.includes(level.id) ? "is-complete" : ""} />)}
      </div>
      <div className="level-menu__grid">
        {GAME_LEVELS.map(level => {
          const completed = progress.completed.includes(level.id);
          const playable = canPlayLevel(progress.completed, level.id);
          const state = !level.available ? "soon" : completed ? "complete" : playable ? "open" : "locked";
          const copy = content.levels?.[level.id - 1];
          return (
            <article key={level.id} className={`level-card level-card--${state}`}>
              <span className="level-card__symbol" aria-hidden="true">{state === "locked" ? "🔒" : level.symbol}</span>
              <span className="level-card__number">Level {level.id}</span>
              <h2>{copy?.title || `Level ${level.id}`}</h2>
              <span className="level-card__status">{state === "complete" ? "✓ Selesai" : state === "open" ? "Terbuka" : state === "locked" ? "Terkunci" : "Segera hadir"}</span>
              <p>{!level.available ? "Level ini sedang disiapkan."
                : !playable ? `Level ${level.id - 1} dulu yaa, sayang. Habis itu yang ini kebuka ♡`
                  : completed ? "Mau ngulang? Gas, aku temenin lagi 😚♡" : copy?.description}</p>
              <button type="button" className={`btn ${playable && !completed ? "btn--primary" : "btn--secondary"}`}
                disabled={!playable} onClick={() => onSelect(level.id)}>
                {!level.available ? "Belum tersedia" : !playable ? "Terkunci" : completed ? "Mainkan ulang" : `Main Level ${level.id}`}
              </button>
            </article>
          );
        })}
      </div>
      {progress.secretFound && onOpenSecret && (
        <aside className="level-menu__secret" aria-label="Rahasia yang ditemukan">
          <span className="level-menu__secret-icon" aria-hidden="true">♥</span>
          <div>
            <strong>{secretCollection?.title || "Hati emas ditemukan"}</strong>
            <p>{secretCollection?.description || "Pesan rahasia ini bisa dibaca kembali."}</p>
          </div>
          <button type="button" className="btn btn--secondary" onClick={onOpenSecret}>
            {secretCollection?.button || "Baca rahasia"}
          </button>
        </aside>
      )}
      <p className={`level-menu__storage${progress.canPersist ? "" : " level-menu__storage--temporary"}`} role="status">
        {progress.canPersist ? progress.secretFound ? "Progres level dan penemuan hati emas tersimpan di browser ini." : "Level yang selesai tersimpan di browser ini."
          : "Penyimpanan browser tidak tersedia. Progres hanya bertahan selama halaman ini tetap terbuka."}
      </p>
    </section>
  );
}
