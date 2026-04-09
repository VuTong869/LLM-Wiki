import React from 'react';

/**
 * A simple regex-based ANSI to React element parser.
 */
export const AnsiRenderer: React.FC<{ text: string }> = ({ text }) => {
  // If no escape codes exist, just return as-is
  if (!text.includes('\x1b[') && !text.includes('\u001b[')) {
    return <span>{text}</span>;
  }

  const parts = text.split(/(\x1b\[\d+(?:;\d+)*m|\u001b\[\d+(?:;\d+)*m)/g);
  
  let currentStyle: React.CSSProperties = {};
  const elements: React.ReactNode[] = [];

  parts.forEach((part, index) => {
    if (part.match(/^\x1b\[\d/)) {
      // Parse ANSI code
      const codes = part.replace(/\x1b\[|m/g, '').split(';');
      codes.forEach(code => {
        switch (code) {
          case '0': currentStyle = {}; break;
          case '1': currentStyle.fontWeight = 'bold'; break;
          case '2': currentStyle.opacity = 0.7; break;
          case '31': currentStyle.color = '#ff5f56'; break; // Red
          case '32': currentStyle.color = '#27c93f'; break; // Green
          case '33': currentStyle.color = '#ffbd2e'; break; // Yellow
          case '34': currentStyle.color = '#4592ff'; break; // Blue
          case '36': currentStyle.color = '#00e1e1'; break; // Cyan
        }
      });
    } else if (part) {
      elements.push(<span key={index} style={{ ...currentStyle }}>{part}</span>);
    }
  });

  return <>{elements}</>;
};
