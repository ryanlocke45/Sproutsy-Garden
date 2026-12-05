import { Sheet } from './Sheet';
import { Button } from './Button';

/** Asks before something is thrown away. Nothing is deleted or discarded until the person confirms. */
export function ConfirmHold(props: {
  title: string; body: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Sheet label={props.title} onClose={props.onCancel}>
      <h2 className="font-display text-heading font-medium text-ink">{props.title}</h2>
      <p className="mb-5 mt-2 text-small text-muted">{props.body}</p>
      <div className="flex flex-col gap-2">
        <Button variant="danger" block onClick={props.onConfirm}>{props.confirmLabel}</Button>
        <Button variant="text" block onClick={props.onCancel}>{props.cancelLabel}</Button>
      </div>
    </Sheet>
  );
}
