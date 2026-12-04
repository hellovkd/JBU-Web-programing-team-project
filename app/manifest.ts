import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "탄단지 · 곰 코치의 운동 공간",
    short_name: "탄단지",
    description:
      "성별, 나이, 키, 체중과 활동량으로 나에게 맞는 하루 칼로리와 탄단지를 계산하고 식단·수분·체중을 기록하세요.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f5ee",
    theme_color: "#174630",
    lang: "ko",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
