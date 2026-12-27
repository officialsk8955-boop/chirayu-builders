# Chirayu Builders & Developers (चिरायु बिल्डर्स एंड डेवलपर्स)

A bilingual (English & हिंदी) luxury residential real estate website built with zero-dependency HTML5, CSS3, and Vanilla JavaScript.

## Features
- **Instant Bilingual Switcher (`EN` / `हिंदी`)**: Translates navigation, hero metrics, residential project listings, floor plans, engineering pillars, clubhouse amenities, EMI calculator, FAQs, and site-visit booking form.
- **Interactive Project Portfolio & Filters**: Filter flagship developments by possession status (`Ready to Move`, `Under Construction`, `New Launch`) and configuration (`2 & 3 BHK`, `3 & 4 BHK`, `Luxury Villas`).
- **Floor Plan & Specification Modal**: Inspect carpet/super built-up area, Vaastu orientation, architectural layout schematics, and interior specifications per unit variant.
- **Home Loan & EMI Planner**: Real-time calculation in Indian currency notation (Lakhs / Crores) with a live visual principal-vs-interest breakdown chart.
- **Site Visit Booking Form**: Client-side validated enquiry form generating instant reference IDs.

## Quick Start
Open `index.html` directly in any modern browser (Chrome, Edge, Safari, Firefox), or run a lightweight local preview via PowerShell if needed.

## Customizing Your Real Business Details
Edit `js/data.js` to replace the sample placeholders with your real business details:
- **City, Office Address, Phone & Email**: `translations.en.contact.details` and `translations.hi.contact.details`
- **Projects, RERA Numbers, Carpet Areas & Pricing**: `projects` array in `js/data.js`
- **Testimonials & FAQs**: `testimonials` and `faqs` arrays in `js/data.js`
