
import type { ReactNode } from "react";
import { Button } from "./Button";

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  children?: ReactNode;
}

export function Modal({
  show,
  title,
  onClose,
  onConfirm,
  children
}: ModalProps) {
  if (!show) {
    return null;
  }

  return (
    <>
      <div className="modal-backdrop show"></div>

      <div
        className="modal d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-header">
              <h5 className="modal-title" id="modal-title">
                {title}
              </h5>
            </div>

            <div className="modal-body">
              {children ?? "Deseja confirmar esta operação?"}
            </div>

            <div className="modal-footer">
              <Button
                label="Cancelar"
                variant="secondary"
                onClick={onClose}
              />

              <Button
                label="Confirmar"
                variant="danger"
                onClick={onConfirm}
              />
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
