import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';

/** What the printer's little screen says, with the control that clears it as data (`data-state`). */
export default function PrinterBox({ message, state }: { message: string; state: string | null }) {
  return (
    <p className="om-printer-screen" data-om={H.printer_screen} data-state={state ?? undefined}>
      {message}
    </p>
  );
}
