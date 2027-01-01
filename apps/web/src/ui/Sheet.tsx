import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "@phosphor-icons/react";
import { IconButton } from "./Button";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function Sheet({ open, onOpenChange, title, eyebrow, children, footer }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className="sheet" aria-describedby={undefined}>
          <div className="sheet-grabber" aria-hidden />
          <header className="sheet-header">
            <div>
              {eyebrow && <small className="eyebrow">{eyebrow}</small>}
              <Dialog.Title className="sheet-title">{title}</Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <IconButton label="Close">
                <X size={20} weight="bold" />
              </IconButton>
            </Dialog.Close>
          </header>
          <div className="sheet-body">{children}</div>
          {footer && <div className="sheet-footer">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
