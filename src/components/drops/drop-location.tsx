"use client";

import { createElement, useEffect } from "react";
import type { Drop } from "@/lib/api/types";

export function DropLocation({ location }: { location?: Drop["location"] }) {
  useEffect(() => {
    if (customElements.get("drop-coordinates")) return;

    const template = document.createElement("template");
    const style = document.createElement("style");
    style.textContent = ":host { display: flex; flex-wrap: wrap; gap: .25rem .75rem; }";
    template.content.append(style, document.createElement("slot"));

    class DropCoordinates extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
      }
    }

    customElements.define("drop-coordinates", DropCoordinates);
  }, []);

  return (
    <figcaption aria-live="polite" aria-atomic="true" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground empty:mt-0">
      {location && (
        createElement(
          "drop-coordinates",
          null,
          <span className="whitespace-nowrap tabular-nums">Latitude {location.lat}</span>,
          <span className="whitespace-nowrap tabular-nums">Longitude {location.lng}</span>,
        )
      )}
    </figcaption>
  );
}
