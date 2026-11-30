/**
 * A Medicare card that falls, flips and lands on the bulk billing section as
 * the page scrolls (owner, 30 Nov 2026), on phones and desktop alike. Scroll
 * driven CSS only, see `.rr-mcard` in globals.css: scrolling down drops it in,
 * scrolling back up lifts it away again.
 *
 * An illustration, not the Commonwealth's artwork: the word "medicare" is set
 * in type, the number is a sample, and the cardholder is the standard sample
 * name, John Citizen. Decorative, so aria-hidden. Without scroll-driven
 * animation support, or under reduced motion, the card simply sits in place.
 */
const HOLDERS = [
  ["JOHN", "CITIZEN"],
  ["JANE L", "CITIZEN"],
  ["JAMES A", "CITIZEN"],
  ["JILL B", "CITIZEN"],
] as const;

export function MedicareCard({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`rr-mcard ${className}`}>
      <div className="rr-mcard__shadow" />
      {/* The fade lives on its own wrapper: opacity on the turning card
          itself would flatten its 3D, and both faces would show the front. */}
      <div className="rr-mcard__fade">
      <div className="rr-mcard__body">
        {/* Edge: thin layers stacked between the faces give the card its
            thickness when it turns. */}
        {[-1.5, -0.75, 0, 0.75, 1.5].map((z) => (
          <div
            key={z}
            className="rr-mcard__edge"
            style={{ transform: `translateZ(${z}px)` }}
          />
        ))}
        {/* Front, laid out like Services Australia's own sample card: pale
            green, the wordmark on a dark green tab top right, the number large
            across the middle, numbered cardholders below, expiry bottom right. */}
        <div className="rr-mcard__face rr-mcard__front">
          <div className="rr-mcard__sheen" />
          <span className="rr-mcard__tab">
            <span className="rr-mcard__brand">medicare</span>
          </span>
          <div className="rr-mcard__number">2123 45670 1</div>
          {/* Four numbered cardholders, as on the real card (owner, 30 Nov
              2026). Sample names. */}
          <ol className="rr-mcard__names">
            {HOLDERS.map(([given, surname], i) => (
              <li key={given}>
                <span>{i + 1}</span>
                <span>{given}</span>
                <span>{surname}</span>
              </li>
            ))}
          </ol>
          <div className="rr-mcard__valid">VALID TO 11/2030</div>
        </div>
        {/* Back, seen mid-flip: the black magnetic strip and a signature
            panel. */}
        <div className="rr-mcard__face rr-mcard__back">
          <div className="rr-mcard__stripe" />
          <div className="rr-mcard__sig" />
          <p className="rr-mcard__backtext">
            This card must be signed. It is the property of the
            Commonwealth and is not transferable.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
