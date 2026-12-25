import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';

/** The printer and what its little screen says, with the control that clears it as data (`data-state`). */
export default function PrinterBox({ message, state }: { message: string; state: string | null }) {
  return (
    <div className="om-printer">
      <span className="om-printer-paper" aria-hidden="true" />
      <p className="om-printer-screen" data-om={H.printer_screen} data-state={state ?? undefined}>
        {message}
      </p>
      <span className="om-printer-tray" aria-hidden="true" />
    </div>
  );
}
