"use client";

import { useEffect, useState } from "react";
import MotionCarousel from "@/components/MotionCarousel";

type VideoData = {
  id: number;
  title: string;
  video: string;
  show: boolean;
};

type CarouselVideo = {
  id: string;
  src: string;
  title: string;
  ratio: string;
};

// Manage all videos here.
// Array order = carousel order.
// show: false = hide video.

const videoData: VideoData[] = [
  {
    id: 5,
    title: "Music Video",
    video: "/portfolio/videos/VIDEO5.mp4",
    show: true,
  },
  {
    id: 1,
    title: "Ad Film Production",
    video: "/portfolio/videos/VIDEO3.mp4",
    show: true,
  },
  {
    id: 3,
    title: "Music Video",
    video: "/portfolio/videos/VIDEO15.mp4",
    show: true,
  },
  {
    id: 2,
    title: "daS",
    video: "/portfolio/videos/VIDEO2.mp4",
    show: true,
  },
  {
    id: 4,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO4.mp4",
    show: true,
  },
  {
    id: 6,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO6.mp4",
    show: true,
  },
  {
    id: 13,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO13.mp4",
    show: true,
  },

  {
    id: 7,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO7.mp4",
    show: true,
  },
  {
    id: 8,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO8.mp4",
    show: true,
  },
  {
    id: 9,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO9.mp4",
    show: true,
  },
  {
    id: 10,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO10.mp4",
    show: true,
  },
  {
    id: 14,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO14.mp4",
    show: true,
  },
  {
    id: 11,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO11.mp4",
    show: true,
  },
  {
    id: 12,
    title: "Event Highlights",
    video: "/portfolio/videos/VIDEO12.mp4",
    show: true,
  },
];

export default function VideosSection() {
  const [videos, setVideos] = useState<CarouselVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadVideos() {
      const visibleVideos = videoData.filter((item) => item.show);

      const loadedVideos = await Promise.all(
        visibleVideos.map(
          (item) =>
            new Promise<CarouselVideo>((resolve) => {
              const video = document.createElement("video");

              video.preload = "metadata";

              video.onloadedmetadata = () => {
                const width = video.videoWidth || 9;
                const height = video.videoHeight || 16;

                resolve({
                  id: String(item.id),
                  src: item.video,
                  title: item.title,
                  ratio: `${width}/${height}`,
                });

                video.removeAttribute("src");
                video.load();
              };

              video.onerror = () => {
                console.error("Video not found:", item.video);

                resolve({
                  id: String(item.id),
                  src: item.video,
                  title: item.title,
                  ratio: "9/16",
                });

                video.removeAttribute("src");
                video.load();
              };

              video.src = item.video;
            }),
        ),
      );

      if (!cancelled) {
        setVideos(loadedVideos);
        setLoading(false);
      }
    }

    loadVideos();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div style={{ height: "650px", background: "#050505" }}>
        <p>Loading videos...</p>
      </div>
    );
  }

  if (!videos.length) return null;

  return (
    <div style={{ height: "650px", background: "#050505" }}>
      <MotionCarousel videos={videos} />
    </div>
  );
}
