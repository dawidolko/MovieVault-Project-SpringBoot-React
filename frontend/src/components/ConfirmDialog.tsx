/* ConfirmDialog: asks before something is deleted for good. The browser keeps the focus inside and closes it with Escape. */
import { useEffect, useRef } from "react";

type Props = {
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
};

const ConfirmDialog = ({ title, text, action, onConfirm, onClose }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="confirm-title"
      onCancel={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div>
        <h2 id="confirm-title">{title}</h2>
        <p>{text}</p>
        <div className="actions">
          <button type="button" className="button button-danger" onClick={onConfirm}>
            {action}
          </button>
          <button type="button" className="button button-quiet" autoFocus onClick={onClose}>
            Keep it
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
