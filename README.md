# Tastique
React + Three.js + GSAP ScrollTrigger + Lenis frontend, Express backend.

## Run
    npm install
    npm run dev

## Deploy (one Node web service, e.g. Render)
Build command: `npm install && npm run build`. Start command: `npm start`.
For UPI/card payments set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (use test keys first).

Data is saved in server/db.json. Hosts with temporary disks erase it on restart, so use a database for real customers.
Photos come from Wikipedia and Wikimedia Commons; credit them if you publish.
