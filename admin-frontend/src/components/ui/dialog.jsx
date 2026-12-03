import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export function DialogContent({ children, className = "", ...props }) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="modal-backdrop radix-overlay"/><DialogPrimitive.Content className={`modal-card radix-dialog ${className}`} {...props}>{children}<DialogPrimitive.Close className="modal-close icon-button" aria-label="Close dialog"><X size={17}/></DialogPrimitive.Close></DialogPrimitive.Content></DialogPrimitive.Portal>;
}
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;
