import {
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
    type Ref,
    type RefObject,
} from "react";
import { CloseIcon } from "./icons";

const EMPTY_FORM = { name: "", email: "", subject: "", message: "", website: "" };
type FormState = typeof EMPTY_FORM;
type FormKey = keyof FormState;

const TEXT_FIELDS: {
    name: Exclude<FormKey, "message" | "website">;
    label: string;
    type: "text" | "email";
    autoComplete?: string;
    placeholder: string;
    maxLength: number;
}[] = [
    { name: "name", label: "Name", type: "text", autoComplete: "name", placeholder: "e.g. Amin Muhammad", maxLength: 120 },
    { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "e.g. amin@example.com", maxLength: 254 },
    { name: "subject", label: "Subject", type: "text", placeholder: "Regarding your project...", maxLength: 200 },
];

export type ContactPopupHandle = { open: () => void };

export function ContactPopup({
    ref,
    emailWrapRef,
    copyBtnRef,
    defaultOpen = false,
    onOpenChange,
}: {
    ref: Ref<ContactPopupHandle>;
    emailWrapRef: RefObject<HTMLDivElement | null>;
    copyBtnRef: RefObject<HTMLButtonElement | null>;
    defaultOpen?: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const previousFocusRef = useRef<HTMLElement | null>(null);
    const sentRef = useRef<HTMLParagraphElement>(null);
    const closeTimer = useRef(0);
    const [open, setOpen] = useState(defaultOpen);
    const [leaving, setLeaving] = useState(false);
    const [below, setBelow] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [status, setStatus] = useState("");
    const [statusError, setStatusError] = useState(false);
    const [sending, setSending] = useState(false);

    const isSent = Boolean(status) && !statusError;

    useEffect(() => {
        if (isSent && open) sentRef.current?.focus();
    }, [isSent, open]);

    useEffect(() => {
        if (!defaultOpen) return;
        const rect = emailWrapRef.current?.getBoundingClientRect();
        setBelow(Boolean(rect && rect.top - 120 < 320));
        onOpenChange(true);
        // Run once on lazy mount when opened from initial user intent
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        return () => {
            window.clearTimeout(closeTimer.current);
        };
    }, []);

    const resetForm = useCallback(() => {
        setStatus("");
        setStatusError(false);
        setForm(EMPTY_FORM);
    }, []);

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const key = event.currentTarget.name as FormKey;
        const { value } = event.currentTarget;
        setForm((current) => ({ ...current, [key]: value }));
    };

    const openPopup = useCallback(() => {
        window.clearTimeout(closeTimer.current);
        if (
            document.activeElement instanceof HTMLElement &&
            !emailWrapRef.current?.contains(document.activeElement)
        ) {
            previousFocusRef.current = document.activeElement;
        }
        if (isSent) resetForm();
        const rect = emailWrapRef.current?.getBoundingClientRect();
        setBelow(Boolean(rect && rect.top - 120 < 320));
        setLeaving(false);
        setOpen(true);
        onOpenChange(true);
    }, [emailWrapRef, isSent, onOpenChange, resetForm]);

    useImperativeHandle(ref, () => ({ open: openPopup }), [openPopup]);

    const hidePopup = useCallback(
        (options?: { reset?: boolean; restoreFocus?: boolean }) => {
            const shouldReset = options?.reset ?? isSent;
            const restoreFocus = options?.restoreFocus ?? false;
            setLeaving(true);
            window.clearTimeout(closeTimer.current);
            closeTimer.current = window.setTimeout(() => {
                setOpen(false);
                setLeaving(false);
                onOpenChange(false);
                if (shouldReset) resetForm();
                if (restoreFocus) {
                    const target = previousFocusRef.current?.isConnected
                        ? previousFocusRef.current
                        : copyBtnRef.current;
                    target?.focus();
                }
            }, 150);
        },
        [copyBtnRef, isSent, onOpenChange, resetForm],
    );

    const submitContact = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSending(true);
        setStatus("");
        setStatusError(false);
        const payload = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [key, value.trim()]),
        ) as FormState;
        try {
            const response = await fetch("/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
                message?: string;
            } | null;
            if (!response.ok) {
                if (data?.error === "Server configuration error") {
                    throw new Error("The form isn’t configured on this environment yet.");
                }
                throw new Error(data?.error || "Could not send the message.");
            }
            setForm(EMPTY_FORM);
            setStatus(data?.message ? "Message sent. I’ll get back to you soon." : "Message sent.");
            setStatusError(false);
        } catch (error) {
            setStatusError(true);
            setStatus(error instanceof Error ? error.message : "Could not send the message.");
        } finally {
            setSending(false);
        }
    };

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (event: PointerEvent) => {
            const wrap = emailWrapRef.current;
            if (!wrap || wrap.contains(event.target as Node) || sending) return;
            if (isSent) {
                hidePopup();
                return;
            }
            const hasDraft = [form.name, form.email, form.subject, form.message].some((v) => v.trim().length > 0);
            if (!hasDraft) hidePopup();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || sending) return;
            event.preventDefault();
            hidePopup({ restoreFocus: true });
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open, sending, isSent, form, emailWrapRef, hidePopup]);

    return (
        <div
            id="contact-popup"
            className={`hover-card contact-popup${below ? " is-below" : ""}${leaving ? " is-leaving" : ""}`}
            hidden={!open}
        >
            <div className="contact-inner">
                <div className="contact-top">
                    {isSent ? (
                        <span className="contact-top-spacer" aria-hidden="true" />
                    ) : (
                        <div className="contact-head">
                            <strong>Send a message</strong>
                        </div>
                    )}
                    <button
                        type="button"
                        className="contact-close"
                        aria-label="Close"
                        onClick={() => hidePopup({ restoreFocus: true })}
                    >
                        <CloseIcon />
                    </button>
                </div>
                {isSent ? (
                    <p ref={sentRef} className="contact-sent" tabIndex={-1} role="status" aria-live="polite">
                        {status}
                    </p>
                ) : (
                    <form id="contact-form" onSubmit={(event) => void submitContact(event)}>
                        {TEXT_FIELDS.map((field) => (
                            <label key={field.name}>
                                {field.label}
                                <input
                                    name={field.name}
                                    type={field.type}
                                    autoComplete={field.autoComplete}
                                    placeholder={field.placeholder}
                                    maxLength={field.maxLength}
                                    required
                                    value={form[field.name]}
                                    onChange={handleChange}
                                />
                            </label>
                        ))}
                        <label>
                            Message
                            <textarea
                                name="message"
                                rows={2}
                                placeholder="Write your message here..."
                                maxLength={5000}
                                required
                                value={form.message}
                                onChange={handleChange}
                            />
                        </label>
                        <input
                            className="contact-hp"
                            name="website"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            value={form.website}
                            onChange={handleChange}
                        />
                        <button className="send-btn" type="submit" disabled={sending}>
                            {sending ? "Sending..." : "Send message"}
                        </button>
                        {status && statusError ? (
                            <p className="contact-status is-error" role="status" aria-live="polite">
                                {status}
                            </p>
                        ) : null}
                    </form>
                )}
            </div>
        </div>
    );
}
