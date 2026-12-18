import { useLayoutEffect, useRef } from "react";
import { Outlet } from "react-router-dom";
import campaign from "@/assets/autumn-edit.webp";

export default function AuthLayout() {
  const panel = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frame = panel.current!;
    const form = content.current!;
    // Keep the outer frame in place while the next form takes its natural height.
    const resize = () => {
      frame.style.height = form.getBoundingClientRect().height + "px";
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="tw-grid tw-items-center md:tw-grid-cols-2 md:tw-gap-10 lg:tw-gap-16">
      <div className="tw-relative tw-hidden tw-min-h-[clamp(34rem,68vh,45rem)] tw-self-stretch md:tw-block">
        <img
          src={campaign}
          alt=""
          className="tw-absolute tw-inset-0 tw-size-full tw-rounded-lg tw-object-cover tw-object-[79%_top] lg:tw-object-[83%_top] xl:tw-object-[86%_top]"
        />
      </div>
      <div ref={panel} className="auth-panel tw-mx-auto tw-w-full tw-max-w-[26rem]">
        <div ref={content}>
          <Outlet />
        </div>
      </div>
    </section>
  );
}
