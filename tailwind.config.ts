import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./services/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./types/**/*.{js,ts,jsx,tsx,mdx}",
    "./constant/**/*.{js,ts,jsx,tsx,json}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    // Pre-v4 components that no route imports any more (kept in the repo until the owner
    // decides to delete them). Excluded from the scan so their utilities are not shipped.
    // If one of these files is used again, remove it from this list.
    "!./app/experience/experience-client.tsx",
    "!./app/experience/experience-hero.tsx",
    "!./components/GitHubStarsWrapper.tsx",
    "!./components/Layout/Footer.tsx",
    "!./components/Layout/Header.tsx",
    "!./components/Layout/ThemeToggle.tsx",
    "!./components/accessible-icon.tsx",
    "!./components/blog-category-nav.tsx",
    "!./components/cached-inline-svg.tsx",
    "!./components/home-sections.tsx",
    "!./components/providers/TanstackProvider.tsx",
    "!./components/seo/SEOHead.tsx",
    "!./components/simple-contact-form.tsx",
    "!./components/ui/back-to-top-button.tsx",
    "!./components/ui/badge.tsx",
    "!./components/ui/blog-card-lite.tsx",
    "!./components/ui/empty-state.tsx",
    "!./components/ui/form-select.tsx",
    "!./components/ui/input.tsx",
    "!./components/ui/loading-state.tsx",
    "!./components/ui/markdown.tsx",
    "!./components/ui/pagination.tsx",
    "!./components/ui/popover.tsx",
    "!./components/ui/project-card.tsx",
    "!./components/ui/search-input.tsx",
    "!./components/ui/select.tsx",
    "!./components/ui/simple-tooltip.tsx",
    "!./components/ui/social-media-share-button.tsx",
    "!./components/ui/starfall-portfolio-demo.tsx",
    "!./components/ui/starfall-portfolio-landing.tsx",
    "!./components/ui/tooltip.tsx",
    "!./features/blog/author.tsx",
    "!./features/blog/blog-card-item.tsx",
    "!./features/blog/blog-header.tsx",
    "!./features/blog/blog-list.tsx",
    "!./features/blog/blog-page-client.tsx",
    "!./features/blog/related-articles.tsx",
    "!./features/blog/skeleton.tsx",
    "!./features/blog/static-container.tsx",
    "!./features/home/about.tsx",
    "!./features/home/blog.tsx",
    "!./features/home/contact.tsx",
    "!./features/home/experience.tsx",
    "!./features/home/hero-animations.tsx",
    "!./features/home/hero.tsx",
    "!./features/home/projects-animations.tsx",
    "!./features/home/projects.tsx",
    "!./features/home/skills.tsx",
    "!./features/projects/projects-list.tsx",
    "!./features/projects/projects-static-list.tsx",
    "!./hooks/useDebounce.ts",
    "!./hooks/useIsMobile.ts",
    "!./lib/contrast-checker.ts",
    "!./lib/icon-mapping.tsx",
    "!./services/blog.ts",
    "!./services/home.ts",
    "!./services/projects.ts",
    "!./services/seo.ts",
    "!./types/blog.ts",
    "!./types/index.ts",
  ],
  safelist: [],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "2rem",
        lg: "4rem",
        xl: "5rem",
        "2xl": "6rem",
      },
      screens: {
        "2xl": "1400px",
      },
    },
    scrollBehavior: "smooth",
    extend: {
      fontFamily: {
        body: ["var(--font-geist)", "system-ui", "sans-serif"],
        title: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        display: ["var(--font-bricolage)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-geist)", "system-ui", "-apple-system"],
      },
      fontSize: {
        "3xl": "32px",
        "5xl": "42px",
      },
      backgroundImage: {
        "custom-gradient":
          "linear-gradient(to left bottom, #a8d8ea, #d8b4fe, #fecaca)",
      },
      colors: {
        paper: { DEFAULT: "#E9E7E1", 2: "#F4F3EF" },
        ink: { DEFAULT: "#111111", 2: "#2A2A2A" },
        mute: "#62625D",
        hot: "#FF4A1C",
        ok: "#178A45",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in-down": {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        spin: {
          "0%": {
            transform: "rotate(0deg)",
          },
          "100%": {
            transform: "rotate(360deg)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-down": "fade-in-down 0.7s ease-out",
        "spin-slow": "spin 5s linear infinite",
      },
      boxShadow: {
        card: "8px 8px 0px 0px hsl(var(--foreground))",
        brutal: "4px 4px 0px 0px hsl(var(--foreground))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
