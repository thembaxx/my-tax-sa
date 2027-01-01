import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "@phosphor-icons/react";
import { sx } from "../lib/format";
import { IconButton } from "./Button";

export type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

function ModalSheet({
  open,
  onOpenChange,
  title,
  eyebrow,
  children,
  footer,
  className,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className={sx("sheet", className)} aria-describedby={undefined}>
          <div className="sheet-grabber" aria-hidden />
          <header className="sheet-header">
            <div className="sheet-heading">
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

/** shadcn-style bottom sheet for settings and record detail. */
export function Sheet(props: SheetProps) {
  return <ModalSheet {...props} />;
}

/** shadcn-style bottom drawer used by the Ask surface. */
export function Drawer(props: SheetProps) {
  return <ModalSheet {...props} className={sx("drawer", props.className)} />;
}
