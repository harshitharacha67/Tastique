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
- **Coupons and happy hour:** six codes, one of them live from 4 pm to 7 pm (change it in `src/offer.js`). Discounts, tax and delivery fees are calculated on the server
- **Payments:** cash on delivery, UPI by QR code, and optional Razorpay support
- **Reviews:** star ratings, comments, photo uploads and a report option
- **Loyalty points:** earned on every confirmed order
- **Responsive design:** works on phones and desktops, and supports reduced-motion settings

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Redux Toolkit, Bootstrap, JavaScript, HTML, CSS |
| 3D and animation | Three.js, GSAP ScrollTrigger, Lenis |
| Backend | Node.js, Express |
| Storage | MongoDB, or a JSON file on your own computer |
| Payments | UPI QR code, Razorpay (optional) |
| Email and texts | EmailJS, Twilio |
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
| `MONGODB_URI` | The database. Required on Vercel, optional on your own computer |
| `UPI_ID` | UPI payments |
| `ADMIN_KEY` | The staff page at `/#staff` |
| `EMAILJS_SERVICE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | EmailJS, needed for every email |
| `EMAILJS_ORDER_TEMPLATE` | Order confirmation emails |
| `EMAILJS_MESSAGE_TEMPLATE` | Sign-up codes and contact emails |
| `CONTACT_EMAIL` | The inbox for contact messages |
| `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` | Order texts |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Card and online payments |

### On Vercel

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) with a database user, and allow access from anywhere (`0.0.0.0/0`), because Vercel's addresses change.
2. In Vercel, open the project, then Settings, then Environment Variables. Add `MONGODB_URI` and any other settings from the table.
3. Redeploy. `/api/health` shows `"database":true` once the setting is there.

Never commit `.env` or real keys to GitHub.

## Project Structure

```
Tastique/
├── api/index.js           # Runs the API on Vercel
├── server/
│   ├── index.js           # Runs the API on your own computer
│   ├── app.js             # Accounts, orders, reviews and staff
│   ├── db.js              # MongoDB or JSON file storage
│   └── orderEmail.js      # Emails and texts
├── src/
│   ├── App.jsx            # Header, footer and pages
│   ├── home.jsx           # 3D home page
│   ├── DishPage.jsx       # 3D dish page
│   ├── menu.js            # Every dish
│   ├── MenuPage.jsx       # Search, filters and dish cards
│   ├── Veg, Nonveg, Desserts, Drinks (.jsx)
│   ├── AuthContext.jsx    # Who is logged in
│   ├── AuthPage.jsx       # Log in, sign up and email code
│   ├── Cart.jsx           # Cart panel and checkout
│   ├── CartSlice.js, store.js      # Cart data (Redux)
│   ├── pricing.js, offer.js        # Prices, coupons and happy hour
│   ├── payment.js, UpiPayment.jsx  # Payment methods
│   ├── location.jsx, LocationService.js
│   ├── OrderPlaced.jsx, celebrate.js
│   ├── Orders.jsx, Track.jsx, orders.js
│   ├── Staff.jsx          # Staff page
│   └── ...                # Contact, about, reviews, pop-ups
├── scripts/               # Dish photo checker
└── public/                # Static files
```

## Known Limitations

- UPI payments are not checked automatically. Staff compare the reference number with their UPI app before confirming the order.
- Some dish photos load from Wikimedia at runtime and may occasionally be slow or unavailable.

## Future Improvements

- Check UPI payments automatically

## Credits

Dish and ingredient photos come from [Wikipedia](https://www.wikipedia.org) and [Wikimedia Commons](https://commons.wikimedia.org). Each photo belongs to its creator and is used under its own licence.

## Author

**Harshitha Racha**
GitHub: [@harshitharacha67](https://github.com/harshitharacha67)
