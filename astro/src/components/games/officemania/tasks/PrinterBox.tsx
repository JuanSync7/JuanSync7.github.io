import { HOOK } from '../hooks';

/** The printer and what its little screen says. */
export default function PrinterBox({ message }: { message: string }) {
  return (
    <div className="om-printer">
      <span className="om-printer-paper" aria-hidden="true" />
      <p className="om-printer-screen" data-om={HOOK.printerSays}>{message}</p>
      <span className="om-printer-tray" aria-hidden="true" />
    </div>
  );
}
