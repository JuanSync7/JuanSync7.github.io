import type { ButtonHTMLAttributes, ReactNode } from 'react';
import InkBevel from './InkBevel';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> {
  children: ReactNode;
}

/** A key on the house-rules panel, in pen and ink: raised with its bevel hatched, pressed in once chosen. */
export default function InkKey({ children, ...button }: Props) {
  const pressed = button['aria-pressed'] === true || button['aria-pressed'] === 'true';
  return (
    <button type="button" className="pits-key" {...button}>
      <InkBevel sunk={pressed} />
      <span className="pits-key-face">{children}</span>
    </button>
  );
}
