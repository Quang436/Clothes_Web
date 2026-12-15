import React from "react";
import { ConfigProvider } from "antd";

interface AdminThemeProviderProps {
  children: React.ReactNode;
}

// Đồng bộ Ant Design theo phong cách tối giản FASCO (monochrome, Playfair Display + Be Vietnam Pro)
const AdminThemeProvider: React.FC<AdminThemeProviderProps> = ({ children }) => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#111111",
          colorInfo: "#111111",
          colorText: "#262626",
          colorTextSecondary: "#666666",
          colorBorder: "#e5e5e5",
          colorBorderSecondary: "#efefef",
          colorBgContainer: "#ffffff",
          colorBgLayout: "#fafafa",
          borderRadius: 6,
          fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
          controlHeight: 38,
        },
        components: {
          Button: {
            primaryShadow: "0 10px 20px -10px rgba(0, 0, 0, 0.35)",
            defaultBorderColor: "#e5e5e5",
            defaultColor: "#262626",
            defaultHoverBorderColor: "#111111",
            defaultHoverColor: "#000000",
            fontWeight: 500,
          },
          Table: {
            headerBg: "#fafafa",
            headerColor: "#525252",
            headerSplitColor: "transparent",
            rowHoverBg: "#fafafa",
            borderColor: "#efefef",
            cellPaddingBlock: 14,
          },
          Input: {
            activeBorderColor: "#111111",
            hoverBorderColor: "#737373",
            activeShadow: "0 0 0 2px rgba(0, 0, 0, 0.06)",
          },
          Select: {
            activeBorderColor: "#111111",
            hoverBorderColor: "#737373",
            optionSelectedBg: "#f5f5f5",
            optionSelectedColor: "#000000",
          },
          Modal: {
            titleFontSize: 18,
            headerBg: "#ffffff",
            contentBg: "#ffffff",
          },
          Card: {
            borderRadiusLG: 6,
            colorBorderSecondary: "#e5e5e5",
          },
          Pagination: {
            itemActiveBg: "#111111",
            colorPrimary: "#ffffff",
            colorPrimaryHover: "#ffffff",
          },
        },
      }}
    >
      <div className="tw-font-sans tw-text-foreground">{children}</div>
    </ConfigProvider>
  );
};

export default AdminThemeProvider;

