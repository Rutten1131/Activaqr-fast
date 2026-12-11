"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

interface WhatsAppLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  url: string;
  defaultLabel: string;
  location: string;
  softwareSlug?: string;
  children?: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  showIcon?: boolean;
}

export default function WhatsAppLink({
  url,
  defaultLabel,
  location,
  softwareSlug,
  children,
  variant = "primary",
  showIcon = true,
  className = "",
  onClick,
  ...props
}: WhatsAppLinkProps) {
  const label = children ?? defaultLabel;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
    };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: "whatsapp_click",
      software: softwareSlug ?? "all",
      location,
      label: defaultLabel,
    });
    window.dispatchEvent(
      new CustomEvent("pdr:whatsapp-click", { detail: { location } }),
    );
    onClick?.(event);
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`pdr-button pdr-button--${variant} ${className}`.trim()}
      onClick={handleClick}
      data-whatsapp-location={location}
      {...props}
    >
      {showIcon && (
        <svg
          className="pdr-button__icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.45L3 20.5l1.5-4.75A8.5 8.5 0 1 1 20.5 11.6Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M8.25 7.75c.35 3.15 2.15 5.2 5.3 6.45l1.1-1.35 2.1.95c-.3 2.05-1.75 2.75-3.55 2.25-3.75-1-6.75-3.8-7.35-7.15-.25-1.45.65-2.45 2.4-1.1Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      )}
      <span>{label}</span>
      <span className="pdr-button__arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
