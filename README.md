# Tastique

Tastique is a full-stack food ordering web app with an interactive 3D menu. You can explore dishes from different cuisines, see their ingredients in animated 3D scenes, and place an order.

**Live site:** https://tastique.vercel.app

## Features

- **3D dish pages:** scroll-based animations show each dish and its ingredients
- **Menu search and filters:** search by dish, or filter by diet, cuisine and course
- **User accounts:** sign up, confirm your email with a code, log in and log out, with salted and hashed passwords
- **Cart and checkout:** delivery details, saved addresses, "Use my location", clear cart and downloadable receipts
- **My orders and tracking:** order history and a five-step tracker that updates by itself
- **Order messages:** confirmation by email and text
- **Contact form:** messages are saved and emailed to the restaurant
- **Staff page:** see orders and messages at `/#staff`, and move each order to its next step
- **Coupons and pricing:** discounts, tax and delivery fees are calculated on the server
- **Payments:** cash on delivery, UPI by QR code, and optional Razorpay support
- **Reviews:** star ratings, comments, photo uploads and a report option
- **Loyalty points:** earned on every confirmed order
- **Responsive design:** works on phones and desktops, and supports reduced-motion settings

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| 3D and animation | Three.js, GSAP ScrollTrigger, Lenis |
| Backend | Node.js, Express |
| Storage | JSON file |
| Payments | UPI QR code, Razorpay (optional) |
| Email and texts | Nodemailer (SMTP), Twilio |
| Location | Browser location, OpenStreetMap Nominatim |
| Build tool | Vite |

## Try It Online

https://tastique.vercel.app

## Run It Yourself

```
npm install
npm run dev
```

## Settings

Everything except these works without setup. Copy `.env.example` to `.env`, fill in what you need, and restart the server.

| Setting | Turns on |
|---|---|
| `UPI_ID` | UPI payments |
| `ADMIN_KEY` | The staff page at `/#staff` |
| `SMTP_USER`, `SMTP_PASS` | Sign-up codes, order emails and contact emails (for Gmail, use an app password) |
| `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | Order texts |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Card and online payments |

Never commit `.env` or real keys to GitHub.

## Project Structure

```
Tastique/
├── server/
│   ├── index.js       # Express API
│   └── notify.js      # Emails and texts
├── src/
│   ├── App.jsx        # Main app, dish pages and reviews
│   ├── Account.jsx    # Sign up, log in, email code and contact form
│   ├── Checkout.jsx   # Delivery details, coupons and payment
│   ├── Orders.jsx     # My orders, tracking and staff page
│   ├── api.jsx        # API requests and pop-up messages
│   ├── home.jsx       # 3D home page
│   ├── Veg.jsx        # Vegetarian dishes
│   ├── Nonveg.jsx     # Non-vegetarian dishes
│   └── Aboutus.jsx    # About page
├── scripts/           # Dish photo checker
└── public/            # Static files
```

## Known Limitations

- Data is stored in a JSON file, so it is suitable for a demo but not for production.
- UPI payments are not checked automatically. Staff compare the reference number with their UPI app before confirming the order.
- The API needs a Node server that stays on and can write files.
- Some dish photos load from Wikimedia at runtime and may occasionally be slow or unavailable.

## Future Improvements

- Move data storage to MongoDB
- Check UPI payments automatically

## Credits

Dish and ingredient photos come from [Wikipedia](https://www.wikipedia.org) and [Wikimedia Commons](https://commons.wikimedia.org). Each photo belongs to its creator and is used under its own licence.

## Author

**Harshitha Racha**
GitHub: [@harshitharacha67](https://github.com/harshitharacha67)
