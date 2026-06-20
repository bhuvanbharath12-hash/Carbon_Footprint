/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

export interface NudgeAnnouncerProps {
  readonly announcementText: string | null;
}

/**
 * Clean a11y boundary that exposes real-time programmatic friction alerts to screen-readers.
 * Complies with semantic accessibility rules.
 */
export const NudgeAnnouncer: React.FC<NudgeAnnouncerProps> = ({ announcementText }) => {
  return (
    <div
      id="climate-nudge-live-region"
      aria-live="assertive"
      aria-atomic="true"
      className="sr-only" // Stays visually hidden but fully legible to screen readers
    >
      {announcementText ? `Carbon Interceptor Halting Trade: ${announcementText}` : ""}
    </div>
  );
};
