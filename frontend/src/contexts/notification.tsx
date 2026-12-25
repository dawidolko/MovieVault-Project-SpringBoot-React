/*
 * notification.tsx: the short messages in the corner after something was done, some with a way back ("Undo"). They
 * leave after a while, but not while the pointer or the focus is on them. Errors stay until they are closed.
 */
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Icon from "../components/Icon";

type NotificationType = "success" | "error" | "warning" | "info";
type Action = { label: string; run: () => void };
type Notification = { id: number; type: NotificationType; message: string; action?: Action };

interface NotificationContextType {
  showNotification: (type: NotificationType, message: string, action?: Action) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
const STAY = 6000;

const Notice = ({ notice, close }: { notice: Notification; close: (id: number) => void }) => {
  const [held, setHeld] = useState(false);
  const stays = notice.type === "error" || held;

  useEffect(() => {
    if (stays) return;
    const timer = setTimeout(() => close(notice.id), STAY);
    return () => clearTimeout(timer);
  }, [stays, notice.id, close]);

  return (
    <li
      className={`notice notice-${notice.type}`}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <Icon
        name={
          notice.type === "success"
            ? "check"
            : notice.type === "info"
              ? "info-circle"
              : "alert-triangle"
        }
      />
      <span>{notice.message}</span>
      {notice.action && (
        <button
          type="button"
          className="link-button"
          onClick={() => {
            notice.action!.run();
            close(notice.id);
          }}
        >
          {notice.action.label}
        </button>
      )}
      <button
        type="button"
        className="icon-button"
        aria-label="Close the message"
        onClick={() => close(notice.id)}
      >
        <Icon name="x" size={18} />
      </button>
    </li>
  );
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notices, setNotices] = useState<Notification[]>([]);
  const nextId = useRef(0);

  const showNotification = useCallback(
    (type: NotificationType, message: string, action?: Action) => {
      setNotices((now) => [...now.slice(-2), { id: nextId.current++, type, message, action }]);
    },
    [],
  );
  const close = useCallback(
    (id: number) => setNotices((now) => now.filter((notice) => notice.id !== id)),
    [],
  );
  const value = useMemo(() => ({ showNotification }), [showNotification]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <ul className="notices" role="status" aria-live="polite">
        {notices.map((notice) => (
          <Notice key={notice.id} notice={notice} close={close} />
        ))}
      </ul>
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotification must be used within a NotificationProvider");
  return context;
};
