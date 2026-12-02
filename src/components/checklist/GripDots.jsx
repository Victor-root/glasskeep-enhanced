import React from "react";

// Six-dot grip drawn inside the drag handles of checklist items and sections:
// one element painted with the dots (globalCSS, .gk-grip-dots) rather than
// seven, a long list laying out each of them on opening.
export default function GripDots() {
  return <div className="gk-grip-dots text-gray-400 dark:text-gray-300" />;
}
