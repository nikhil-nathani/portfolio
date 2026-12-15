import type { Metadata } from "next";
import { RemoteApp } from "@/components/tv/RemoteApp";

export const metadata: Metadata = {
  title: "NN-TV remote",
  description: "Your phone is the remote for Nikhil Nathani's portfolio TV.",
  robots: { index: false, follow: false },
};

export default function RemotePage() {
  return <RemoteApp />;
}
