import type { RefObject } from "react";

type CancelOrderModalProps = {
  ref: RefObject<HTMLDialogElement | null>;
  orderId: number;
  onConfirm: () => void;
};

export function CancelOrderModal({
  ref,
  orderId,
  onConfirm,
}: CancelOrderModalProps) {
  function close() {
    ref.current?.close();
  }

  function confirm() {
    close();
    onConfirm();
  }

  return (
    <dialog
      ref={ref}
      className="cancel-modal"
      aria-label={`Cancel order #${orderId}`}
      closedby="any"
    >
      <h2>Cancel order #{orderId}?</h2>
      <p>The items will go back in stock. You cannot undo this.</p>
      <div className="modal-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={close}
        >
          Keep order
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={confirm}
        >
          Yes, cancel it
        </button>
      </div>
    </dialog>
  );
}
