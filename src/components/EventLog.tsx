import { GameEvent } from "../types";

export const EventLog = ({ events, gmMode = false }: { events: GameEvent[]; gmMode?: boolean }) => {
  const filtered = gmMode ? events : events.filter((event) => event.visibility === "public");

  return (
    <section className="event-log">
      <h2>{gmMode ? "GMログ" : "公開ログ"}</h2>
      <div className="log-list">
        {filtered.slice(0, 12).map((event) => (
          <article className="log-item" key={event.id}>
            <time>{new Date(event.createdAt).toLocaleString("ja-JP", { hour: "2-digit", minute: "2-digit" })}</time>
            <p>{event.message}</p>
          </article>
        ))}
      </div>
    </section>
  );
};
