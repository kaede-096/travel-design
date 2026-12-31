Journey PH

A small travel website for browsing places in the Philippines, viewing their photos, finding them on a map and saving the ones you want to visit.

Try it: ADD_YOUR_VERCEL_LINK

The brief

This is my final project for brief C, "a rebuild of one feature you use". The feature is destination discovery: search, filter, inspect and save.

The product I compared it with: ADD_PRODUCT_NAME

What you can do
Search by name, region or travel style
Filter by Quiet, Coast, Mountain or Saved
Open a place to see its photo gallery and details
Locate places on an interactive map
Sign up, sign in and save places
Getting started

You need Node.js 20.19+ or 22.12+.

bash
git clone https://github.com/kaede-096/travel-design.git
cd travel-design
npm install
npm run dev

Then open the address shown in the terminal, usually http://localhost:5173.

Using the keyboard
/ jumps to search
Tab and Shift+Tab move around the page
Enter opens the focused item
Esc closes a popup
Left and right arrows change photos
When something goes wrong
Situation	What you see
Nothing matches	A message and a Reset filters button
Saved list is damaged	A warning; saving starts a new list
Browser cannot store a save	A warning that the list will not persist
Sign-in problem	A message saying what to fix
How it differs from the original

Left out

Booking and payments, because this project covers discovery only
Reviews and ratings, because I have no real data for them
Accounts across devices, because there is no server

Improved: ADD_ONE_IMPROVEMENT

Limitations
Accounts and saved places stay in one browser. Do not use a real password.
Popups do not keep keyboard focus inside them.
Failed photos or map tiles show no error message.
Built with

React, Vite, Tailwind CSS, GSAP and Leaflet, with map tiles from Esri.
Live demo note: Add your Vercel URL here once published.
Comparison: Tripadvisor / Google Maps destination discovery.
