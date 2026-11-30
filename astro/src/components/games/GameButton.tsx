import type { ReactNode } from 'react';
import '../ui/pixel-button.css';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'signal' | 'outline';
  type?: 'button' | 'submit';
  disabled?: boolean;
}

/** The site's PixelButton as a real button, for a game's actions (PixelButton itself is a link). */
export default function GameButton({ children, onClick, variant = 'signal', type = 'button', disabled = false }: Props) {
  return (
    <button className="pixel-button game-button" data-variant={variant} type={type} onClick={onClick} disabled={disabled}>
      <span className="pb-edge" />
      {variant === 'outline' && <span className="pb-face" />}
      <span className="pb-label">{children}</span>
    </button>
  );
}
