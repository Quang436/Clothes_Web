import { useEffect, useRef, useState } from "react";
import { Button, Input, Modal, message } from "antd";
import { isAxiosError } from "axios";
import api from "@/core/config/api";
import { useAuth } from "@/core/hooks/useAuth";

type GoogleIdentity = {
  initialize: (settings: {
    client_id: string;
    callback: (data: { credential: string }) => void;
  }) => void;
  renderButton: (node: HTMLElement, settings: Record<string, string>) => void;
};
const googleId = () =>
  (window as Window & { google?: { accounts: { id: GoogleIdentity } } }).google?.accounts.id;
export default function Access() {
  const [methods, setMethods] = useState<{ google: string; email: boolean }>();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const target = useRef<HTMLDivElement>(null);
  const { login } = useAuth();
  useEffect(() => {
    api
      .get("/access/methods")
      .then((r) => setMethods(r.data))
      .catch(() => {});
  }, []);
  function fail(err: unknown) {
    message.error((isAxiosError(err) && err.response?.data?.error) || "Không thể hoàn tất yêu cầu.");
  }
  useEffect(() => {
    if (!methods?.google) return;
    function render() {
      if (!methods?.google || !target.current) return;
      const g = googleId();
      g?.initialize({
        client_id: methods.google,
        callback: async ({ credential }) => {
          try {
            const { data } = await api.post("/access/google", { credential });
            login(data.token, data.user);
          } catch (e) {
            fail(e);
          }
        },
      });
      g?.renderButton(target.current, { theme: "outline", size: "large" });
    }
    if (googleId()) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [methods, login]);
  async function submit() {
    setBusy(true);
    try {
      if (sent) {
        await api.post("/access/reset", { email, code, password });
        setOpen(false);
        setCode("");
        setPassword("");
        setSent(false);
        message.success("Đã đặt lại mật khẩu. Bạn có thể đăng nhập.");
      } else {
        const { data } = await api.post("/access/forgot", { email });
        message.info(data.message);
        setSent(true);
      }
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="tw-mt-4 tw-grid tw-justify-items-center tw-gap-2">
      <Button type="link" onClick={() => setOpen(true)}>
        Quên mật khẩu?
      </Button>
      <div ref={target} />
      <Modal
        title="Đặt lại mật khẩu"
        open={open}
        onCancel={() => {
          setOpen(false);
          setPassword("");
          setCode("");
          setSent(false);
        }}
        confirmLoading={busy}
        onOk={submit}
        okButtonProps={{ disabled: !methods?.email }}
        okText={sent ? "Đặt lại mật khẩu" : "Gửi mã"}
        cancelText="Đóng"
      >
        {!methods?.email ? (
          <p>Chức năng gửi mã chưa được cấu hình. Vui lòng liên hệ quản trị viên.</p>
        ) : (
          <div className="tw-grid tw-gap-3">
            <Input
              placeholder="Email"
              type="email"
              disabled={sent}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {sent && (
              <>
                <Input
                  placeholder="Mã 6 chữ số trong email"
                  value={code}
                  maxLength={6}
                  onChange={(e) => setCode(e.target.value)}
                />
                <Input.Password
                  placeholder="Mật khẩu mới"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button type="link" onClick={() => setSent(false)}>
                  Nhập lại email
                </Button>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
