import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "TranSafer",
        short_name: "TranSafer",
        description: "A simple digital wallet",
        start_url: "/dashboard",
        display: "standalone",
        background_color: "#f8fafc",
        theme_color: "#6a51a6",
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
            { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        shortcuts: [
            { name: "Send money", url: "/p2p" },
            { name: "Add money", url: "/transfer" },
        ],
    }
}
