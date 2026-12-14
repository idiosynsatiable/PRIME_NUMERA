import { useState, useMemo, type ReactNode } from "react";
import {
  createPublicSharePayload,
  type PythagoreanProfile,
  type PublicSharePayload,
  type ShareAspectRatio,
} from "@prime-numera/numerology-core";
import { renderShareCardSvg } from "@prime-numera/share-engine/card";

const FIELDS = [
  "life-path",
  "expression",
  "soul-urge",
  "personality",
  "maturity",
] as const;
type Field = (typeof FIELDS)[number];

export function cardOptions(
  profile: PythagoreanProfile,
  aspectRatio: ShareAspectRatio,
) {
  const source = createPublicSharePayload(profile, {
    calculations: FIELDS,
    aspectRatio,
  });
  return {
    ...source,
    // Deliberately exclude intermediate sums even when the core supplies them.
    values: source.values.map(({ calculation, label, value }) => ({
      calculation,
      label,
      value,
    })),
  };
}

export function CardStudio({
  profile,
  links,
}: {
  profile: PythagoreanProfile | null;
  links?: (
    payload: PublicSharePayload | null,
    setLocked: (busy: boolean) => void,
  ) => ReactNode;
}) {
  const [locked, setLocked] = useState(false);
  const [selected, setSelected] = useState<Field[]>([]);
  const [ratio, setRatio] = useState<ShareAspectRatio>("1:1");
  const [status, setStatus] = useState("");
  const options = useMemo(
    () => profile && cardOptions(profile, ratio),
    [profile, ratio],
  );
  const payload = useMemo(
    () =>
      options && selected.length
        ? {
            ...options,
            values: options.values.filter((v) =>
              selected.some((field) => field === v.calculation),
            ),
          }
        : null,
    [options, selected],
  );
  const svg = payload ? renderShareCardSvg(payload) : "";
  const preview = svg
    ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
    : "";

  async function savePng() {
    setStatus("");
    try {
      const image = new Image();
      image.src = preview;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error();
      context.drawImage(image, 0, 0);
      const blob = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, "image/png"),
      );
      if (!blob) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "numera-card.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    } catch {
      setStatus(
        "PNG could not be created on this device. Try the SVG download.",
      );
    }
  }

  return (
    <section id="share" className="panel">
      <p className="eyebrow">Your numbers · your choice</p>
      <h2>{links ? "Share selected numbers" : "Private reports"}</h2>
      {links ? null : (
        <p>
          Public sharing is off in this private edition. A printed report may
          include your name and other private details.
        </p>
      )}
      {options ? (
        <>
          <p>
            Choose exactly what appears on your card. Your name, birth date and
            intermediate sums stay off it. Preview and download work offline.
          </p>
          <div className="card-editor">
            <div>
              <fieldset className="card-fields" disabled={locked}>
                <legend>Include on card</legend>
                {FIELDS.map((field, i) => {
                  const entry = options.values[i]!;
                  return (
                    <label key={field}>
                      <input
                        type="checkbox"
                        checked={selected.includes(field)}
                        onChange={(event) => {
                          setStatus("");
                          setSelected(
                            event.target.checked
                              ? [...selected, field]
                              : selected.filter((x) => x !== field),
                          );
                        }}
                      />
                      {entry.label} <strong>{entry.value}</strong>
                    </label>
                  );
                })}
              </fieldset>
              <label>
                Card format
                <select
                  disabled={locked}
                  value={ratio}
                  onChange={(e) => {
                    setStatus("");
                    setRatio(e.target.value as ShareAspectRatio);
                  }}
                >
                  <option value="1:1">Square · 1:1</option>
                  <option value="4:5">Portrait · 4:5</option>
                  <option value="9:16">Story · 9:16</option>
                  <option value="16:9">Landscape · 16:9</option>
                </select>
              </label>
            </div>
            <div className="card-proof">
              {payload ? (
                <>
                  <img
                    src={preview}
                    alt={
                      "Card preview. " +
                      payload.values
                        .map((v) => v.label + " " + v.value)
                        .join(", ")
                    }
                  />
                  <div className="actions">
                    <button type="button" onClick={() => void savePng()}>
                      Download PNG
                    </button>
                    <a href={preview} download="numera-card.svg">
                      Download SVG
                    </a>
                  </div>
                </>
              ) : (
                <p>Choose at least one number to preview your card.</p>
              )}
              {status && <p role="alert">{status}</p>}
            </div>
          </div>
        </>
      ) : (
        <p>Reveal a Pythagorean profile to create a number card.</p>
      )}
      {links ? (
        links(payload, setLocked)
      ) : (
        <button type="button" onClick={() => window.print()}>
          Print or save as PDF
        </button>
      )}
    </section>
  );
}
