import type { ReactNode } from 'react';
import '../ui/pixel-button.css';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'signal' | 'outline';
  type?: 'button' | 'submit';
  disabled?: boolean;
  /** For a button that turns something on and off: whether it is on. */
  pressed?: boolean;
  /** A name a check finds this button by, whatever its words are (`data-om`). */
  hook?: string;
}

/** The site's PixelButton as a real button, for a game's actions (PixelButton itself is a link). */
export default function GameButton({ children, onClick, variant = 'signal', type = 'button', disabled = false, pressed, hook }: Props) {
  return (
    <button className="pixel-button game-button" data-variant={variant} type={type} onClick={onClick} disabled={disabled} aria-pressed={pressed} data-om={hook}>
      <span className="pb-edge" />
      {variant === 'outline' && <span className="pb-face" />}
      <span className="pb-label">{children}</span>
    </button>
  );
}
