# StreamArtist - Modern Dark Theme Branding

## Brand Identity

**Platform Name:** StreamArtist ✨

**Tagline:** The modern platform where artists host exclusive live performances and fans discover incredible talent.

**Vision:** Empowering artists to monetize their talent and connecting them with passionate fans worldwide through real-time streaming.

---

## Color Palette

### Primary Colors
- **Dark Background:** `#030712` (bg-gray-950) - Deep dark navy
- **Card Background:** `#111827` (bg-gray-900) - Slightly lighter dark
- **Input Background:** `#1F2937` (bg-gray-800) - Medium dark

### Accent Colors
- **Primary Cyan:** `#06B6D4` (cyan-500) - Vibrant neon blue for CTAs
- **Cyan Hover:** `#22D3EE` (cyan-400) - Lighter cyan on hover
- **Cyan Dark:** `#164E63` (cyan-900) - Darkened cyan for backgrounds

### Text Colors
- **Primary Text:** `#FFFFFF` (text-white) - Pure white for main headings
- **Secondary Text:** `#D1D5DB` (text-gray-300) - Light gray for body text
- **Tertiary Text:** `#9CA3AF` (text-gray-400) - Medium gray for muted text
- **Accent Text:** `#06B6D4` (text-cyan-400) - Cyan for interactive elements

### Borders & Dividers
- **Cyan Border:** `border-cyan-500` - Primary accent border
- **Gray Border:** `border-gray-700` - Subtle dividers

### Status Colors
- **Live Events:** `bg-red-600` - Red badge
- **Upcoming Events:** `bg-cyan-600` - Cyan badge
- **Past Events:** `bg-gray-600` - Gray badge

---

## Typography

- **Headings:** Bold, white text on dark backgrounds
  - Page Titles: `text-4xl font-bold text-cyan-400`
  - Section Headers: `text-2xl font-bold text-cyan-400`
  - Card Titles: `text-xl font-bold text-white`

- **Body Text:** Light gray on dark backgrounds
  - Primary: `text-gray-300`
  - Secondary: `text-gray-400`

- **Labels:** Medium gray, semibold
  - `text-gray-300 font-semibold`

---

## Component Styles

### Buttons
- **Primary CTA Button:**
  - Background: `bg-cyan-500`
  - Text: `text-gray-900`
  - Hover: `hover:bg-cyan-400`
  - Example: "Create Event", "Purchase Ticket", "Sign Up"

- **Secondary Button:**
  - Background: `bg-gray-800`
  - Text: `text-gray-300`
  - Border: `border border-gray-700`
  - Hover: `hover:bg-gray-700`
  - Example: "Cancel", "Go Back"

- **Danger Button:**
  - Background: `bg-red-600`
  - Text: `text-white`
  - Hover: `hover:bg-red-700`
  - Example: "Delete Event", "Log Out"

### Input Fields
```
border border-cyan-500
rounded-lg
bg-gray-800
text-white
focus:outline-none
focus:ring-2
focus:ring-cyan-400
placeholder-gray-500
```

### Cards
- Background: `bg-gray-900`
- Border: `border border-cyan-500` or `border border-gray-800`
- Shadow: `shadow-lg`
- Hover: `hover:border-cyan-500 hover:shadow-xl transition`

### Navigation Bar
- Background: `bg-gray-900`
- Border: `border-b border-cyan-500`
- Links: `text-gray-300 hover:text-cyan-400`
- Active: `text-cyan-400`

### Badges & Status
- **Live:** `px-4 py-2 rounded-full text-white font-semibold bg-red-600`
- **Upcoming:** `px-4 py-2 rounded-full text-white font-semibold bg-cyan-600`
- **Ended:** `px-4 py-2 rounded-full text-white font-semibold bg-gray-600`

### Alerts
- **Error:**
  - Background: `bg-red-900`
  - Border: `border border-red-500`
  - Text: `text-red-200`

- **Success:**
  - Background: `bg-cyan-900`
  - Border: `border border-cyan-500`
  - Text: `text-cyan-200`

---

## Pages Updated

✅ **Home.jsx** - Landing page with feature showcase
✅ **Login.jsx** - Authentication page
✅ **Signup.jsx** - User registration
✅ **Events.jsx** - Event discovery and browsing
✅ **EventDetail.jsx** - Individual event details
✅ **CreateEvent.jsx** - Event creation form
✅ **ArtistProfile.jsx** - Artist profile page
✅ **MyTickets.jsx** - User's ticket collection
✅ **index.html** - Metadata and title

---

## Pages Still Using Legacy Colors

The following pages may still contain light themes and should be updated:
- EditProfile.jsx
- ArtistDirectory.jsx
- Streaming.jsx
- StartStream.jsx
- ArtistDashboard.jsx
- CheckoutSuccess.jsx

---

## Brand Voice

- **Modern & Professional:** Clean, tech-forward aesthetic
- **Energetic & Exciting:** Neon cyan accents convey energy
- **Inclusive & Accessible:** High contrast for readability
- **Trustworthy & Secure:** Dark theme conveys sophistication

---

## Usage Guidelines

### Do's ✓
- Use cyan-500 for all primary CTAs (buttons, links)
- Maintain high contrast between text and backgrounds
- Use consistent spacing and padding
- Keep the dark theme throughout the entire app
- Use proper color states (active, hover, disabled)

### Don'ts ✗
- Don't use old blue colors (blue-500, blue-600)
- Don't use light backgrounds (white, gray-100)
- Don't mix old and new color schemes
- Don't reduce contrast on important elements
- Don't use default gray for primary actions

---

## Responsive Design

All dark theme components maintain:
- ✓ Responsive grid layouts
- ✓ Mobile-friendly button sizes
- ✓ Readable text sizes on all devices
- ✓ Proper touch targets (min 44x44px)
- ✓ Stack vertically on small screens

---

## Deployment Checklist

Before deploying, ensure:
- [ ] All pages use dark backgrounds (bg-gray-950)
- [ ] All CTAs use cyan-500 buttons
- [ ] No legacy blue colors remain
- [ ] Links use cyan-400 with hover effects
- [ ] Cards have proper borders
- [ ] Text colors follow the palette
- [ ] Status badges use correct colors
- [ ] Input fields styled consistently
- [ ] Navigation is dark-themed
- [ ] All pages tested for contrast

---

## Brand Assets

| Asset | Value |
|-------|-------|
| Logo | ✨ Sparkle emoji (Unicode) |
| Primary Color | Cyan (#06B6D4) |
| Dark Color | Gray-950 (#030712) |
| Font | System default (Tailwind) |
| Theme | Modern Dark Mode |

---

## Future Enhancements

Possible additions to the branding:
- [ ] Custom logo design (replace ✨ emoji)
- [ ] Custom favicon
- [ ] Dark mode toggle (if light mode added)
- [ ] Brand animation/transitions
- [ ] Micro-interactions (button ripple effects)
- [ ] Custom fonts (Montserrat, Poppins, etc.)

---

**Last Updated:** 2025-11-22
**Status:** ✅ Active
**Maintained By:** StreamArtist Team
