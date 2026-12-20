import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { Popover, Badge } from "antd";
import api from "@/core/config/api";
import { TOKEN_STORAGE_KEY } from "@/core/config/constant";

interface Notice {
  _id: string;
  link: string;
  text: string;
  createdAt: string;
}
export default function Notifications({ id }: { id: string }) {
  const key = "cw-seen-" + id;
  const [rows, setRows] = useState<Notice[]>([]);
  const [seen, setSeen] = useState(() => localStorage.getItem(key) || "");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    let active: AbortController | undefined;
    let timer: number | undefined;

    function stop() {
      window.clearTimeout(timer);
      active?.abort();
      active = undefined;
    }

    function sync() {
      if (document.hidden || !token || token !== localStorage.getItem(TOKEN_STORAGE_KEY)) {
        stop();
      } else if (!active) {
        // Skip short-lived pages during rapid back/forward navigation.
        const controller = new AbortController();
        active = controller;
        timer = window.setTimeout(() => listen(controller.signal), 350);
      }
    }

    async function listen(signal: AbortSignal) {
      try {
        const res = await fetch(api.defaults.baseURL + "/store/notifications?stream=1", {
          signal,
          headers: { Authorization: "Bearer " + token },
        });
        if (!res.ok || !res.body) throw Error();
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (signal.aborted) return;
          if (done) break;
          const frames = (buffer + value).split("\n\n");
          buffer = frames.pop() || "";
          for (const frame of frames)
            if (frame.startsWith("data: ")) {
              const data = JSON.parse(frame.slice(6));
              setRows((prev) => (Array.isArray(data) ? data : [data, ...prev].slice(0, 30)));
            }
        }
      } catch {
        /* Retry after reconnecting. */
      }
      if (!signal.aborted) timer = window.setTimeout(() => listen(signal), 5000);
    }
    // Cached pages must release their HTTP connection until restored.
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
      stop();
    };
  }, [id]);
  useEffect(() => {
    if (open && rows.length) {
      setSeen(rows[0]._id);
      localStorage.setItem(key, rows[0]._id);
    }
  }, [open, rows, key]);
  return (
    <Popover
      placement="bottomRight"
      title="Thông báo"
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      content={
        <div style={{ width: "min(290px,75vw)", maxHeight: "55vh", overflowY: "auto" }}>
          {!rows.length && "Chưa có thông báo"}
          {rows.map((r) => (
            <Link
              className="tw-block tw-border-b tw-py-3 tw-text-black"
              key={r._id}
              to={r.link}
              onClick={() => setOpen(false)}
            >
              {r.text}
              <small className="tw-block tw-text-muted-foreground">
                {new Date(r.createdAt).toLocaleString("vi-VN")}
              </small>
            </Link>
          ))}
        </div>
      }
    >
      <button type="button" className="store-icon" aria-label="Thông báo">
        <Badge dot={rows.some((r) => r._id > seen)}>
          <Bell />
        </Badge>
      </button>
    </Popover>
  );
}
